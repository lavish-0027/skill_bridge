import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a skill name'],
      unique: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Please specify a category (e.g. Frontend, Backend, AI/ML, DevOps)'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    demand: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'High',
    },
  },
  {
    timestamps: true,
  }
);

const Skill = mongoose.model('Skill', skillSchema);

export default Skill;
