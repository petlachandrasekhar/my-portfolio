import mongoose from 'mongoose'

const projectSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
  number: { type: String, required: true, trim: true, maxlength: 10 },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  category: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  stack: {
    type: [{ type: String, trim: true, maxlength: 50 }],
    required: true,
    validate: {
      validator: (stack) => stack.length > 0 && stack.length <= 20,
      message: 'Stack must contain between 1 and 20 items.',
    },
  },
  repo: { type: String, required: true, trim: true, maxlength: 100 },
}, { timestamps: true })

export const Project = mongoose.models.Project || mongoose.model('Project', projectSchema)

export function projectToApi(project) {
  return {
    id: project.slug,
    number: project.number,
    title: project.title,
    category: project.category,
    description: project.description,
    stack: project.stack,
    repo: project.repo,
  }
}
