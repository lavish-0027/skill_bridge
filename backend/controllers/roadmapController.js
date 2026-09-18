import LearningRoadmap from '../models/LearningRoadmap.js';
import { generateRoadmapForStudent } from '../services/roadmapService.js';

/**
 * @desc    Get authenticated student's active learning roadmap
 * @route   GET /api/roadmap
 * @access  Private (Student)
 */
export const getRoadmap = async (req, res, next) => {
  try {
    const roadmap = await LearningRoadmap.findOne({ user: req.user._id })
      .populate('career', 'title category description avgSalary')
      .populate('skills.skill', 'name category');

    if (!roadmap) {
      return res.status(200).json({
        success: true,
        data: {
          roadmapExists: false,
          message: 'No learning roadmap generated yet.',
        },
      });
    }

    // Always recalculate progress to ensure consistency
    roadmap.recalculateProgress();
    await roadmap.save();

    res.status(200).json({
      success: true,
      data: {
        roadmapExists: true,
        roadmap,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate or regenerate personalized roadmap from latest assessment and skill gaps
 * @route   POST /api/roadmap/generate
 * @access  Private (Student)
 */
export const generateRoadmap = async (req, res, next) => {
  try {
    const roadmap = await generateRoadmapForStudent(req.user._id);

    // Populate references before sending back
    const populated = await LearningRoadmap.findById(roadmap._id)
      .populate('career', 'title category description avgSalary')
      .populate('skills.skill', 'name category');

    res.status(200).json({
      success: true,
      message: 'Your personalized roadmap is ready.',
      data: {
        roadmapExists: true,
        roadmap: populated,
      },
    });
  } catch (error) {
    if (error.statusCode) {
      res.status(error.statusCode);
    }
    next(error);
  }
};

/**
 * @desc    Update status of an individual topic in student's active roadmap
 * @route   PUT /api/roadmap/topic/:topicId
 * @access  Private (Student)
 */
export const updateTopicStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const { topicId } = req.params;

    const validStatuses = ['Not Started', 'In Progress', 'Completed'];
    if (!status || !validStatuses.includes(status)) {
      res.status(400);
      throw new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }

    // 1. Locate student's active roadmap
    const roadmap = await LearningRoadmap.findOne({ user: req.user._id });

    if (!roadmap) {
      res.status(404);
      throw new Error('Active learning roadmap not found.');
    }

    // 2. Search for the topic across skill groups
    let targetTopic = null;
    let parentSkill = null;

    for (const skillGroup of roadmap.skills) {
      const found = skillGroup.topics.id(topicId);
      if (found) {
        targetTopic = found;
        parentSkill = skillGroup;
        break;
      }
    }

    if (!targetTopic) {
      // Security: If topic doesn't exist in this student's roadmap, return 404/unauthorized
      res.status(404);
      throw new Error('Topic not found in your learning roadmap.');
    }

    // 3. Update status & timestamp
    targetTopic.status = status;
    if (status === 'Completed') {
      targetTopic.completedAt = new Date();
    } else {
      targetTopic.completedAt = null;
    }

    // 4. Recalculate roadmap progress server-side
    roadmap.recalculateProgress();
    await roadmap.save();

    res.status(200).json({
      success: true,
      message: `Topic status updated to ${status}`,
      data: {
        topicId: targetTopic._id,
        status: targetTopic.status,
        completedAt: targetTopic.completedAt,
        progress: roadmap.progress,
        completedTopics: roadmap.completedTopics,
        totalTopics: roadmap.totalTopics,
        roadmapStatus: roadmap.status,
        skillStatus: parentSkill.status,
      },
    });
  } catch (error) {
    next(error);
  }
};
