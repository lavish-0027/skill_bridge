import mongoose from 'mongoose';

/**
 * Project Schema
 * Represents a practical capstone project blueprint aligned with technical careers and skills.
 */
const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a project title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide a project description'],
      trim: true,
    },
    career: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Career',
      required: [true, 'Project must belong to a target career track'],
      index: true,
    },
    skills: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Skill',
        required: true,
      },
    ],
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    estimatedHours: {
      type: Number,
      default: 20,
    },
    projectType: {
      type: String,
      enum: ['Frontend', 'Backend', 'Full Stack', 'Java', 'Python', 'AI/ML', 'Data'],
      default: 'Full Stack',
    },
    features: [
      {
        type: String,
        trim: true,
      },
    ],
    technologies: [
      {
        type: String,
        trim: true,
      },
    ],
    githubRequired: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Draft', 'Archived'],
      default: 'Active',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for career and difficulty queries
projectSchema.index({ career: 1, difficulty: 1 });
projectSchema.index({ skills: 1 });

const Project = mongoose.model('Project', projectSchema);

export default Project;
