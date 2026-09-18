import mongoose from 'mongoose';

const careerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a career role title'],
      unique: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Please provide a technical category (e.g., Web Engineering, Data & BI)'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide a career description'],
      trim: true,
    },
    demand: {
      type: String,
      default: 'High Demand',
      trim: true,
    },
    avgSalary: {
      type: String,
      default: '₹5 - 10 LPA',
      trim: true,
    },
    experienceLevel: {
      type: String,
      default: 'Entry / Fresher',
      trim: true,
    },
    requiredSkills: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Skill',
      },
    ],
    coreResponsibilities: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Career = mongoose.model('Career', careerSchema);

export default Career;
