import mongoose from 'mongoose';

/**
 * AssessmentQuestion Schema
 * Defines multiple-choice diagnostic questions linked to specific careers and skills.
 * 
 * NOTE: `correctAnswer` and `explanation` are withheld from students during the active quiz
 * and are only revealed post-submission for security and evaluation integrity.
 */
const assessmentQuestionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
    },
    career: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Career',
      required: [true, 'Career track association is required'],
    },
    skill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: [true, 'Skill reference is required'],
    },
    options: {
      type: [String],
      validate: [
        (val) => val.length >= 2,
        'A question must have at least 2 options',
      ],
      required: true,
    },
    correctAnswer: {
      type: String,
      required: [true, 'Correct answer must be specified'],
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    explanation: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index career and skill for fast query lookups during assessment initialization
assessmentQuestionSchema.index({ career: 1, skill: 1 });

const AssessmentQuestion = mongoose.model('AssessmentQuestion', assessmentQuestionSchema);

export default AssessmentQuestion;
