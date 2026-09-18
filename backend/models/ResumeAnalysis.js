import mongoose from 'mongoose';

const resumeAnalysisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    targetCareer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Career',
      default: null,
    },
    targetCareerTitle: {
      type: String,
      default: 'Software Engineer',
      trim: true,
    },
    atsScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    scoreSummary: {
      type: String,
      default: '',
    },
    categoryScores: {
      skillsMatch: {
        score: { type: Number, default: 0 },
        max: { type: Number, default: 35 },
      },
      sections: {
        score: { type: Number, default: 0 },
        max: { type: Number, default: 20 },
      },
      projects: {
        score: { type: Number, default: 0 },
        max: { type: Number, default: 20 },
      },
      actionVerbs: {
        score: { type: Number, default: 0 },
        max: { type: Number, default: 15 },
      },
      formatting: {
        score: { type: Number, default: 0 },
        max: { type: Number, default: 10 },
      },
    },
    detectedSkills: [
      {
        name: { type: String, trim: true },
        isTargetCareerSkill: { type: Boolean, default: false },
      },
    ],
    detectedProjects: [
      {
        title: { type: String, trim: true },
        technologies: [{ type: String, trim: true }],
        summary: { type: String, trim: true },
      },
    ],
    detectedEducation: [
      {
        degree: { type: String, trim: true },
        institution: { type: String, trim: true },
        year: { type: String, trim: true },
        score: { type: String, trim: true },
      },
    ],
    actionVerbs: [{ type: String, trim: true }],
    matchedKeywords: [{ type: String, trim: true }],
    missingKeywords: [{ type: String, trim: true }],
    suggestions: [{ type: String, trim: true }],
    extractedTextSnippet: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index on user and createdAt for fast retrieval of latest student analysis
resumeAnalysisSchema.index({ user: 1, createdAt: -1 });

const ResumeAnalysis = mongoose.model('ResumeAnalysis', resumeAnalysisSchema);

export default ResumeAnalysis;
