import mongoose from 'mongoose';

/**
 * StudentProject Schema
 * Tracks an individual student's progress, state, and submission for a specific project blueprint.
 */
const studentProjectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student project must belong to a user'],
      index: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Student project must reference a Project blueprint'],
      index: true,
    },
    status: {
      type: String,
      enum: ['Not Started', 'In Progress', 'Completed'],
      default: 'Not Started',
    },
    startedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    githubRepoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Enforce that each student can have at most one progress tracking entry per project blueprint
studentProjectSchema.index({ user: 1, project: 1 }, { unique: true });

const StudentProject = mongoose.model('StudentProject', studentProjectSchema);

export default StudentProject;
