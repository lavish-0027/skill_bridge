import mongoose from 'mongoose';

const opportunitySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide an opportunity title'],
      trim: true,
    },
    company: {
      type: String,
      required: [true, 'Please provide a company name'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide a role description'],
    },
    type: {
      type: String,
      enum: ['Internship', 'Full Time Job'],
      default: 'Internship',
      required: true,
    },
    career: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Career',
      required: true,
      index: true,
    },
    skills: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Skill',
      },
    ],
    location: {
      type: String,
      default: 'Remote',
      trim: true,
    },
    mode: {
      type: String,
      enum: ['Remote', 'Hybrid', 'Onsite'],
      default: 'Remote',
      required: true,
    },
    eligibility: {
      type: String,
      default: 'B.Tech / BCA / MCA / B.Sc graduating 2025, 2026, or 2027',
      trim: true,
    },
    stipend: {
      type: String,
      default: '',
      trim: true,
    },
    salary: {
      type: String,
      default: '',
      trim: true,
    },
    applicationUrl: {
      type: String,
      default: 'https://careers.example.com/apply',
      trim: true,
    },
    deadline: {
      type: Date,
      default: null,
    },
    source: {
      type: String,
      default: 'SkillBridge Placement Drive (Sample)',
      trim: true,
    },
    technologies: [
      {
        type: String,
        trim: true,
      },
    ],
    experienceLevel: {
      type: String,
      enum: ['Intern', 'Fresher', 'Entry Level', '0-1 Years'],
      default: 'Fresher',
    },
    status: {
      type: String,
      enum: ['Active', 'Closed'],
      default: 'Active',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for rapid multi-factor filtering
opportunitySchema.index({ career: 1, type: 1, mode: 1, status: 1 });
opportunitySchema.index({ skills: 1 });
opportunitySchema.index({ title: 'text', company: 'text', description: 'text' });

const Opportunity = mongoose.model('Opportunity', opportunitySchema);

export default Opportunity;
