import 'dotenv/config'
import { pathToFileURL } from 'node:url'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import express from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import mongoose from 'mongoose'
import { PROJECTS } from './data/projects.js'
import { adminRouter } from './routes/admin.js'
import { Contact } from './models/Contact.js'
import { Project, projectToApi } from './models/Project.js'
import { createGithubMetadataService } from './services/github.js'
import { sendContactNotification } from './services/resend.js'

const app = express()
const port = Number(process.env.PORT) || 5000
const clientUrl = process.env.CLIENT_URL
const allowedClientOrigins = new Set([
  clientUrl,
  ...(process.env.NODE_ENV === 'production' ? [] : ['http://localhost:5173', 'http://127.0.0.1:5173']),
].filter(Boolean))
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (_request, response) => {
    response.status(429).json({ error: 'Too many contact submissions. Please try again later.' })
  },
})
const githubMetadata = createGithubMetadataService()

app.use(helmet())
app.use(cors())
app.post('/api/contact', contactLimiter)
app.use(express.json({ limit: '10kb' }))
app.use(cookieParser())

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', service: 'Chandrasekhar portfolio API' })
})

app.get('/api/projects', async (_request, response, next) => {
  if (mongoose.connection.readyState !== 1) return response.json(PROJECTS)
  try {
    const storedProjects = await Project.find().sort({ number: 1 }).lean()
    return response.json(storedProjects.length ? storedProjects.map(projectToApi) : PROJECTS)
  } catch (error) {
    return next(error)
  }
})

app.get('/api/github/projects', async (_request, response, next) => {
  try {
    const storedProjects = mongoose.connection.readyState === 1
      ? await Project.find().sort({ number: 1 }).lean()
      : []
    const projects = storedProjects.length ? storedProjects.map(projectToApi) : PROJECTS
    const metadata = await githubMetadata.getProjects(projects)
    return response.json(metadata)
  } catch (error) {
    return next(error)
  }
})

app.post('/api/contact', async (request, response, next) => {
  const body = request.body
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return response.status(400).json({ error: 'Name, email, and message are required.' })
  }

  const { name, email, message, website = '' } = body
  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof message !== 'string' ||
    typeof website !== 'string'
  ) {
    return response.status(400).json({ error: 'Name, email, and message are required.' })
  }

  if (website.trim()) {
    return response.status(400).json({ error: 'Invalid contact submission.' })
  }

  const trimmedName = name.trim()
  const trimmedEmail = email.trim()
  const trimmedMessage = message.trim()
  if (
    !trimmedName ||
    trimmedName.length > 80 ||
    !trimmedEmail ||
    trimmedEmail.length > 120 ||
    !emailPattern.test(trimmedEmail) ||
    !trimmedMessage ||
    trimmedMessage.length > 2000
  ) {
    return response.status(400).json({ error: 'Please provide a valid name, email, and message within the allowed lengths.' })
  }

  if (mongoose.connection.readyState !== 1) {
    return response.status(503).json({ error: 'Contact service is unavailable until the database connects.' })
  }

  try {
    const contact = await Contact.create({
      name: trimmedName,
      email: trimmedEmail,
      message: trimmedMessage,
    })
    void sendContactNotification(contact).catch((error) => {
      console.error('Contact notification delivery failed.', { name: error.name, status: error.status })
    })
    return response.status(201).json({ message: 'Contact message saved.', id: contact.id })
  } catch (error) {
    console.error('Failed to save contact submission.', { name: error.name, code: error.code })
    error.publicMessage = 'Unable to save contact message.'
    return next(error)
  }
})

app.use('/api/admin', adminRouter)

app.use((_request, response) => {
  response.status(404).json({ error: 'Not found.' })
})

app.use((error, _request, response, next) => {
  if (response.headersSent) return next(error)

  if (error.type === 'entity.too.large') {
    return response.status(413).json({ error: 'Request body exceeds the 10kb limit.' })
  }

  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'Malformed JSON request body.' })
  }

  const status = Number(error.status) >= 400 && Number(error.status) < 600 ? Number(error.status) : 500
  if (error.retryAfter) response.set('Retry-After', String(error.retryAfter))
  if (status >= 500) {
    console.error('Request failed.', { status, name: error.name, code: error.code })
  }

  return response.status(status).json({
    error: error.publicMessage || (status === 404 ? 'Not found.' : 'Internal server error.'),
  })
})

function startServer() {
  if (process.env.MONGODB_URI) {
    mongoose.connect(process.env.MONGODB_URI)
      .then(() => console.info('Connected to MongoDB.'))
      .catch((error) => {
        console.error('MongoDB connection failed.', { name: error.name, code: error.code })
      })
  }

  app.listen(port, () => {
    console.info(`Portfolio API listening on port ${port}.`)
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) startServer()

export { app, Contact, PROJECTS }
