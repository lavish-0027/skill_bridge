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
    applicationDetails: {
      fullName: { type: String, trim: true },
      email: { type: String, trim: true },
      phone: { type: String, trim: true },
      github: { type: String, trim: true },
      linkedin: { type: String, trim: true },
      portfolio: { type: String, trim: true },
      resumeName: { type: String, trim: true },
      coverNote: { type: String, trim: true },
      applicationRef: { type: String, trim: true },
      mode: { type: String, enum: ['direct', 'external'], default: 'direct' },
      submittedAt: { type: Date, default: Date.now },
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
