import bcrypt from 'bcryptjs'
import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import { Contact } from '../models/Contact.js'
import { Project, projectToApi } from '../models/Project.js'

const router = Router()
const cookieName = 'portfolio_admin'
const cookieLifetimeMs = 30 * 60 * 1000
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (_request, response) => {
    response.status(429).json({ error: 'Too many login attempts. Please try again later.' })
  },
})

function asyncRoute(handler) {
  return (request, response, next) => Promise.resolve(handler(request, response, next)).catch(next)
}

function adminConfiguration() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const passwordHash = process.env.ADMIN_PASSWORD_HASH
  const jwtSecret = process.env.ADMIN_JWT_SECRET
  return email && passwordHash && jwtSecret && jwtSecret.length >= 32
    ? { email, passwordHash, jwtSecret }
    : undefined
}

function setSessionCookie(response, token) {
  response.cookie(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api/admin',
    maxAge: cookieLifetimeMs,
  })
}

function authenticateAdmin(request, response, next) {
  const configuration = adminConfiguration()
  const token = request.cookies?.[cookieName]
  if (!configuration || !token) {
    return response.status(401).json({ error: 'Authentication required.' })
  }

  try {
    const claims = jwt.verify(token, configuration.jwtSecret)
    if (claims.sub !== 'admin') throw new Error('Invalid admin session.')
    return next()
  } catch {
    return response.status(401).json({ error: 'Authentication required.' })
  }
}

function text(value, maximum) {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed && trimmed.length <= maximum ? trimmed : undefined
}

function normalizeProject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return undefined
  const id = text(body.id, 80)
  const number = text(body.number, 10)
  const title = text(body.title, 100)
  const category = text(body.category, 80)
  const description = text(body.description, 1000)
  const repo = text(body.repo, 100)
  if (
    !id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) ||
    !number || !title || !category || !description ||
    !repo || !/^[A-Za-z0-9_.-]+$/.test(repo) ||
    !Array.isArray(body.stack) || body.stack.length < 1 || body.stack.length > 20
  ) return undefined

  const stack = body.stack.map((item) => text(item, 50))
  if (stack.some((item) => !item)) return undefined
  return { slug: id, number, title, category, description, stack, repo }
}

router.post('/login', loginLimiter, asyncRoute(async (request, response) => {
  const configuration = adminConfiguration()
  if (!configuration) {
    return response.status(503).json({ error: 'Admin authentication is not configured.' })
  }

  const { email, password } = request.body || {}
  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    email.length > 254 ||
    password.length > 200 ||
    !emailPattern.test(email.trim())
  ) {
    return response.status(400).json({ error: 'Enter a valid email and password.' })
  }

  const emailMatches = email.trim().toLowerCase() === configuration.email
  const passwordMatches = await bcrypt.compare(password, configuration.passwordHash)
  if (!emailMatches || !passwordMatches) {
    return response.status(401).json({ error: 'Email or password is incorrect.' })
  }

  const token = jwt.sign({ sub: 'admin' }, configuration.jwtSecret, { expiresIn: '30m' })
  setSessionCookie(response, token)
  return response.json({ authenticated: true })
}))

router.post('/logout', (_request, response) => {
  response.clearCookie(cookieName, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api/admin',
  })
  response.status(204).end()
})

router.use(authenticateAdmin)

router.get('/session', (_request, response) => {
  response.json({ authenticated: true })
})

router.use((_request, response, next) => {
  if (mongoose.connection.readyState !== 1) {
    return response.status(503).json({ error: 'Admin data is unavailable until the database connects.' })
  }
  return next()
})

router.get('/projects', asyncRoute(async (_request, response) => {
  const projects = await Project.find().sort({ number: 1 }).lean()
  response.json(projects.map(projectToApi))
}))

router.post('/projects', asyncRoute(async (request, response) => {
  const project = normalizeProject(request.body)
  if (!project) return response.status(400).json({ error: 'Project fields are invalid.' })
  try {
    const created = await Project.create(project)
    return response.status(201).json(projectToApi(created))
  } catch (error) {
    if (error.code === 11000) return response.status(409).json({ error: 'A project with this ID already exists.' })
    throw error
  }
}))

router.put('/projects/:id', asyncRoute(async (request, response) => {
  const project = normalizeProject(request.body)
  if (!project) return response.status(400).json({ error: 'Project fields are invalid.' })
  try {
    const updated = await Project.findOneAndUpdate(
      { slug: request.params.id },
      project,
      { new: true, runValidators: true },
    ).lean()
    if (!updated) return response.status(404).json({ error: 'Project not found.' })
    return response.json(projectToApi(updated))
  } catch (error) {
    if (error.code === 11000) return response.status(409).json({ error: 'A project with this ID already exists.' })
    throw error
  }
}))

router.delete('/projects/:id', asyncRoute(async (request, response) => {
  const deleted = await Project.findOneAndDelete({ slug: request.params.id })
  if (!deleted) return response.status(404).json({ error: 'Project not found.' })
  response.status(204).end()
}))

router.get('/contacts', asyncRoute(async (_request, response) => {
  const contacts = await Contact.find()
    .sort({ createdAt: -1 })
    .limit(200)
    .select('name email message createdAt')
    .lean()
  response.json(contacts.map(({ _id, name, email, message, createdAt }) => ({
    id: String(_id),
    name,
    email,
    message,
    createdAt,
  })))
}))

router.delete('/contacts/:id', asyncRoute(async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ error: 'Contact ID is invalid.' })
  }
  const deleted = await Contact.findByIdAndDelete(request.params.id)
  if (!deleted) return response.status(404).json({ error: 'Contact not found.' })
  response.status(204).end()
}))

export { router as adminRouter }
