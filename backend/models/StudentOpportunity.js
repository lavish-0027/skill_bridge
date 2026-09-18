import mongoose from 'mongoose';

const studentOpportunitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    opportunity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Opportunity',
      required: true,
    },
    status: {
      type: String,
      enum: ['Saved', 'Applied', 'Closed'],
      default: 'Saved',
      required: true,
    },
    savedAt: {
      type: Date,
      default: Date.now,
    },
    appliedAt: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index ensuring one tracking record per user per opportunity
studentOpportunitySchema.index({ user: 1, opportunity: 1 }, { unique: true });

const StudentOpportunity = mongoose.model('StudentOpportunity', studentOpportunitySchema);

export default StudentOpportunity;
