import mongoose from 'mongoose';

/**
 * Embedded Topic Progress Schema
 * Represents an individual learning topic instance within a student's active roadmap.
 */
const roadmapTopicProgressSchema = new mongoose.Schema({
  topic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LearningTopic',
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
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
      title: String,
      url: String,
    },
  ],
  status: {
    type: String,
    enum: ['Not Started', 'In Progress', 'Completed'],
    default: 'Not Started',
  },
  completedAt: {
    type: Date,
  },
});

/**
 * Roadmap Skill Group Schema
 * Organizes topics under their parent technical skill and records priority from skill gap analysis.
 */
const roadmapSkillSchema = new mongoose.Schema({
  skill: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Skill',
    required: true,
  },
  skillName: {
    type: String,
    required: true,
  },
  priority: {
    type: String,
    enum: ['High', 'Medium', 'Low', 'None'],
    default: 'Medium',
  },
  currentLevel: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner',
  },
  targetLevel: {
    type: String,
    default: 'Advanced',
  },
  percentage: {
    type: Number,
    default: null,
  },
  status: {
    type: String,
    enum: ['Not Started', 'In Progress', 'Completed'],
    default: 'Not Started',
  },
  topics: [roadmapTopicProgressSchema],
});

/**
 * LearningRoadmap Schema
 * Main student roadmap document generated from diagnostic skill gaps.
 */
const learningRoadmapSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    career: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Career',
      required: true,
    },
    generatedFromAssessment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AssessmentResult',
      default: null,
    },
    skills: [roadmapSkillSchema],
    totalTopics: {
      type: Number,
      default: 0,
    },
    completedTopics: {
      type: Number,
      default: 0,
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    status: {
      type: String,
      enum: ['Not Started', 'In Progress', 'Completed'],
      default: 'Not Started',
    },
    hasGaps: {
      type: Boolean,
      default: true,
    },
    message: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Method to re-calculate overall completion percentage from topic states
learningRoadmapSchema.methods.recalculateProgress = function () {
  let total = 0;
  let completed = 0;
  let inProgress = 0;

  this.skills.forEach((skillGroup) => {
    let skillCompleted = 0;
    let skillInProgress = 0;
    const skillTotal = skillGroup.topics.length;

    skillGroup.topics.forEach((t) => {
      total += 1;
      if (t.status === 'Completed') {
        completed += 1;
        skillCompleted += 1;
      } else if (t.status === 'In Progress') {
        inProgress += 1;
        skillInProgress += 1;
      }
    });

    // Update skill-level status
    if (skillTotal > 0) {
      if (skillCompleted === skillTotal) {
        skillGroup.status = 'Completed';
      } else if (skillCompleted > 0 || skillInProgress > 0) {
        skillGroup.status = 'In Progress';
      } else {
        skillGroup.status = 'Not Started';
      }
    }
  });

  this.totalTopics = total;
  this.completedTopics = completed;
  this.progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  if (total > 0 && completed === total) {
    this.status = 'Completed';
  } else if (completed > 0 || inProgress > 0 || this.skills.some((s) => s.status === 'In Progress')) {
    this.status = 'In Progress';
  } else {
    this.status = 'Not Started';
  }

  return this.progress;
};

const LearningRoadmap = mongoose.model('LearningRoadmap', learningRoadmapSchema);

export default LearningRoadmap;
