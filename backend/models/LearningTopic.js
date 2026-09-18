import mongoose from 'mongoose';

/**
 * LearningTopic Schema
 * Represents a discrete, reusable learning module associated with a technical skill.
 */
const learningTopicSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a topic title'],
      trim: true,
    },
    skill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: [true, 'Learning topic must belong to a technical skill'],
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide a brief topic description'],
      trim: true,
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    order: {
      type: Number,
      default: 1,
    },
    estimatedHours: {
      type: Number,
      default: 4,
    },
    resources: [
      {
        title: {
          type: String,
          required: true,
          trim: true,
        },
        url: {
          type: String,
          required: true,
          trim: true,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Compound index for querying topics of a skill in pedagogical sequence
learningTopicSchema.index({ skill: 1, order: 1 });

const LearningTopic = mongoose.model('LearningTopic', learningTopicSchema);

export default LearningTopic;
