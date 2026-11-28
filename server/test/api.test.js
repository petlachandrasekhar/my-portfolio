import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import request from 'supertest'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { app, Contact, PROJECTS } from '../index.js'
import { Project } from '../models/Project.js'
import { seedProjects } from '../scripts/seed-projects.js'
import { createGithubMetadataService } from '../services/github.js'

const validContact = {
  name: 'Chandra Petla',
  email: 'chandra@example.com',
  message: 'Please get in touch.',
}

let mongoServer
const adminConfig = {
  ADMIN_EMAIL: process.env.ADMIN_EMAIL,
  ADMIN_PASSWORD_HASH: process.env.ADMIN_PASSWORD_HASH,
  ADMIN_JWT_SECRET: process.env.ADMIN_JWT_SECRET,
}
let adminCookie

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create()
  await mongoose.connect(mongoServer.getUri())
  process.env.ADMIN_EMAIL = 'admin@example.com'
  process.env.ADMIN_PASSWORD_HASH = await bcrypt.hash('test-password', 4)
  process.env.ADMIN_JWT_SECRET = 'test-secret-with-more-than-thirty-two-characters'
}, 120000)

afterEach(async () => {
  if (mongoose.connection.readyState === 1) await Contact.deleteMany({})
  if (mongoose.connection.readyState === 1) await Project.deleteMany({})
  adminCookie = undefined
})

afterAll(async () => {
  await mongoose.disconnect()
  await mongoServer?.stop()
  for (const [key, value] of Object.entries(adminConfig)) {
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }
})

describe('Portfolio API', () => {
  it('(T-06) returns the health contract', async () => {
    await request(app)
      .get('/api/health')
      .expect(200, { status: 'ok', service: 'Chandrasekhar portfolio API' })
  })

  it('returns the six configured projects', async () => {
    const response = await request(app).get('/api/projects').expect(200)

    expect(response.body).toHaveLength(6)
    expect(response.body).toEqual(PROJECTS)
  })

  it('allows the local development client through CORS but rejects unknown origins', async () => {
    await request(app)
      .get('/api/projects')
      .set('Origin', 'http://localhost:5173')
      .expect('Access-Control-Allow-Origin', 'http://localhost:5173')
      .expect(200)

    await request(app)
      .get('/api/projects')
      .set('Origin', 'https://untrusted.example')
      .expect((response) => {
        expect(response.headers['access-control-allow-origin']).toBeUndefined()
      })
      .expect(200)
  })

  it('seeds the default project records idempotently', async () => {
    expect(await seedProjects()).toBe(6)
    expect(await seedProjects()).toBe(6)
    expect(await Project.countDocuments()).toBe(6)
  })

  it('creates, updates, lists, and deletes projects through protected admin routes', async () => {
    await request(app).get('/api/admin/projects').expect(401)
    const login = await request(app)
      .post('/api/admin/login')
      .send({ email: 'admin@example.com', password: 'test-password' })
      .expect(200)
    adminCookie = login.headers['set-cookie'][0].split(';')[0]
    expect(login.headers['set-cookie'][0]).toContain('HttpOnly')

    const projectInput = {
      id: 'test-project',
      number: '07',
      title: 'Test Project',
      category: 'Testing',
      description: 'A project used to verify protected project management.',
      stack: ['React', 'Express'],
      repo: 'test-project',
    }
    const created = await request(app)
      .post('/api/admin/projects')
      .set('Cookie', adminCookie)
      .send(projectInput)
      .expect(201)
    expect(created.body).toMatchObject(projectInput)

    await request(app)
      .get('/api/projects')
      .expect(200)
      .then(({ body }) => expect(body).toContainEqual(projectInput))

    await request(app)
      .put('/api/admin/projects/test-project')
      .set('Cookie', adminCookie)
      .send({ ...projectInput, title: 'Updated Test Project' })
      .expect(200)
      .then(({ body }) => expect(body.title).toBe('Updated Test Project'))

    await request(app)
      .delete('/api/admin/projects/test-project')
      .set('Cookie', adminCookie)
      .expect(204)
  })

  it('allows authenticated admins to read and delete contact messages', async () => {
    const contact = await Contact.create(validContact)
    const login = await request(app)
      .post('/api/admin/login')
      .send({ email: 'admin@example.com', password: 'test-password' })
      .expect(200)
    adminCookie = login.headers['set-cookie'][0].split(';')[0]

    const response = await request(app)
      .get('/api/admin/contacts')
      .set('Cookie', adminCookie)
      .expect(200)
    expect(response.body[0]).toMatchObject({
      id: String(contact._id),
      name: validContact.name,
      email: validContact.email,
      message: validContact.message,
    })

    await request(app)
      .delete(`/api/admin/contacts/${contact.id}`)
      .set('Cookie', adminCookie)
      .expect(204)
  })

  it('(T-08) rejects invalid contact submissions with 400', async () => {
    await request(app)
      .post('/api/contact')
      .send({ name: ' ', email: 'not-an-email', message: '' })
      .expect(400)
  })

  it('(T-09) saves a valid contact and returns 201', async () => {
    const response = await request(app)
      .post('/api/contact')
      .send({ ...validContact, name: '  Chandra Petla  ', website: '' })
      .expect(201)

    expect(response.body).toMatchObject({ message: 'Contact message saved.' })
    const savedContact = await Contact.findById(response.body.id).lean()
    expect(savedContact).toMatchObject({
      name: validContact.name,
      email: validContact.email,
      message: validContact.message,
    })
  })

  it('does not wait for Resend before accepting a saved contact', async () => {
    const previousEnv = {
      RESEND_API_KEY: process.env.RESEND_API_KEY,
      CONTACT_NOTIFICATION_TO: process.env.CONTACT_NOTIFICATION_TO,
      RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL,
    }
    process.env.RESEND_API_KEY = 'test-key'
    process.env.CONTACT_NOTIFICATION_TO = 'owner@example.com'
    process.env.RESEND_FROM_EMAIL = 'Portfolio <onboarding@example.com>'
    const fetchMock = vi.fn(() => new Promise(() => {}))
    vi.stubGlobal('fetch', fetchMock)

    try {
      await request(app)
        .post('/api/contact')
        .send(validContact)
        .timeout({ response: 500 })
        .expect(201)
      expect(fetchMock).toHaveBeenCalledOnce()
    } finally {
      vi.unstubAllGlobals()
      for (const [key, value] of Object.entries(previousEnv)) {
        if (value === undefined) delete process.env[key]
        else process.env[key] = value
      }
    }
  })

  describe('GitHub metadata service', () => {
    it('caches repository metadata and attaches an optional server-side token', async () => {
      const fetchImpl = vi.fn(async (url, options) => {
        expect(options.headers.Authorization).toBe('Bearer server-token')
        return {
          ok: true,
          headers: { get: () => null },
          json: async () => url.endsWith('/languages')
            ? { JavaScript: 100, CSS: 40 }
            : { stargazers_count: 7, updated_at: '2025-01-02T00:00:00Z' },
        }
      })
      const service = createGithubMetadataService({
        fetchImpl,
        getToken: () => 'server-token',
        now: () => 1000,
      })
      const projects = [{ id: 'sample', repo: 'sample-repo' }]

      const first = await service.getProjects(projects)
      const second = await service.getProjects(projects)
      expect(first).toEqual([{
        id: 'sample',
        repo: 'sample-repo',
        stars: 7,
        languages: ['JavaScript', 'CSS'],
        updatedAt: '2025-01-02T00:00:00Z',
      }])
      expect(second).toEqual(first)
      expect(fetchImpl).toHaveBeenCalledTimes(2)
    })

    it('reports GitHub rate limiting with a retry interval', async () => {
      const service = createGithubMetadataService({
        fetchImpl: async () => ({
          ok: false,
          status: 403,
          headers: { get: (name) => name === 'retry-after' ? '30' : null },
        }),
      })

      await expect(service.getProjects([{ id: 'sample', repo: 'sample-repo' }]))
        .rejects.toMatchObject({ status: 429, retryAfter: 30 })
    })
  })

  it('(T-10) returns 503 when MongoDB is disconnected', async () => {
    const mongoUri = mongoServer.getUri()
    await mongoose.disconnect()

    try {
      await request(app)
        .post('/api/contact')
        .send(validContact)
        .expect(503)
    } finally {
      await mongoose.connect(mongoUri)
    }
  })
})
