import 'dotenv/config'
import mongoose from 'mongoose'
import { pathToFileURL } from 'node:url'
import { PROJECTS } from '../data/projects.js'
import { Project } from '../models/Project.js'

export async function seedProjects() {
  if (mongoose.connection.readyState !== 1 && !process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI must be set before seeding projects.')
  }

  if (mongoose.connection.readyState !== 1) await mongoose.connect(process.env.MONGODB_URI)
  await Project.bulkWrite(PROJECTS.map(({ id, ...project }) => ({
    updateOne: {
      filter: { slug: id },
      update: { $set: { ...project, slug: id } },
      upsert: true,
    },
  })))
  return PROJECTS.length
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seedProjects()
    .then((count) => console.info(`Seeded ${count} portfolio projects.`))
    .catch((error) => {
      console.error('Project seed failed.', { name: error.name, code: error.code })
      process.exitCode = 1
    })
    .finally(async () => {
      await mongoose.disconnect()
    })
}
