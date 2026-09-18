import User from '../models/User.js';
import AssessmentResult from '../models/AssessmentResult.js';
import LearningTopic from '../models/LearningTopic.js';
import LearningRoadmap from '../models/LearningRoadmap.js';
import { getSkillLevel, getGapPriority } from '../controllers/skillGapController.js';

/**
 * Pedagogical prerequisite order weights for common technical skills.
 * Lower numbers represent fundamental/foundational concepts that should be learned
 * before downstream frameworks or tools.
 */
const PREREQUISITE_RANK = {
  // Web Foundations
  html: 10,
  css: 20,
  javascript: 30,
  'react.js': 40,
  'tailwind css': 45,
  git: 50,
  github: 55,
  'rest api': 60,

  // Core CS / Backend
  'problem solving': 10,
  python: 20,
  java: 20,
  'c++': 20,
  'data structures': 30,
  sql: 40,
  mysql: 45,
  mongodb: 50,
  'node.js': 60,
  'express.js': 65,

  // AI / ML
  numpy: 70,
  pandas: 75,
  'scikit-learn': 80,
  'machine learning': 85,
};

/**
 * Compares two skills combining prerequisite hierarchy and gap priority.
 * If there is a direct foundational dependency (e.g. JavaScript before React),
 * the prerequisite is prioritized to avoid learning frustration.
 * Otherwise, the higher gap deficit (High > Medium > Low) takes precedence.
 */
const compareSkills = (a, b) => {
  const rankA = PREREQUISITE_RANK[a.skillName.toLowerCase()] || 100;
  const rankB = PREREQUISITE_RANK[b.skillName.toLowerCase()] || 100;

  // If one is an immediate prerequisite of the other in the same track
  if (Math.abs(rankA - rankB) >= 10 && (rankA < 50 && rankB < 50)) {
    return rankA - rankB;
  }

  // Priority weighting (High > Medium > Low)
  const priorityWeight = { High: 3, Medium: 2, Low: 1, None: 0 };
  const pDiff = (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0);

  if (pDiff !== 0) return pDiff;

  // Fallback to prerequisite rank
  return rankA - rankB;
};

/**
 * Generates or regenerates a personalized learning roadmap for a student.
 * @param {string} userId - Mongoose ObjectId string of the student
 * @returns {Promise<LearningRoadmap>}
 */
export const generateRoadmapForStudent = async (userId) => {
  // 1. Fetch student with target career and self-reported skills
  const user = await User.findById(userId)
    .populate({
      path: 'targetCareer',
      populate: {
        path: 'requiredSkills',
        select: 'name category description',
      },
    })
    .populate('skills.skill', 'name category');

  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  if (!user.targetCareer) {
    const error = new Error('Please select a target career track in your profile first.');
    error.statusCode = 400;
    throw error;
  }

  const career = user.targetCareer;
  const requiredSkills = career.requiredSkills || [];

  if (requiredSkills.length === 0) {
    const error = new Error('Selected career has no required skills configured.');
    error.statusCode = 400;
    throw error;
  }

  // 2. Fetch student's latest assessment for this career
  const latestAssessment = await AssessmentResult.findOne({
    user: userId,
    career: career._id,
  })
    .sort({ completedAt: -1 })
    .populate('skillResults.skill', 'name category');

  if (!latestAssessment) {
    const error = new Error('Complete your diagnostic skill assessment first to generate a personalized roadmap.');
    error.statusCode = 400;
    throw error;
  }

  // 3. Build assessment lookup map
  const assessedMap = new Map();
  (latestAssessment.skillResults || []).forEach((sr) => {
    if (sr.skill?._id) {
      assessedMap.set(sr.skill._id.toString(), sr);
    }
    if (sr.skillName) {
      assessedMap.set(sr.skillName.toLowerCase(), sr);
    }
  });

  // Self-reported lookup map
  const selfMap = new Map();
  (user.skills || []).forEach((s) => {
    if (s.skill?._id) {
      selfMap.set(s.skill._id.toString(), s.level);
    }
    if (s.skill?.name) {
      selfMap.set(s.skill.name.toLowerCase(), s.level);
    }
  });

  // 4. Analyze each required skill for gaps
  const analyzedSkills = [];

  for (const reqSkill of requiredSkills) {
    const skillIdStr = reqSkill._id.toString();
    const skillNameLower = reqSkill.name.toLowerCase();

    const assessmentMatch = assessedMap.get(skillIdStr) || assessedMap.get(skillNameLower);
    const selfReportedLevel = selfMap.get(skillIdStr) || selfMap.get(skillNameLower);

    let percentage = null;
    let currentLevel = 'Beginner';
    let priority = 'Medium';
    let isGap = true;

    if (assessmentMatch) {
      percentage = assessmentMatch.percentage;
      currentLevel = getSkillLevel(percentage);
      priority = getGapPriority(percentage);
      isGap = percentage < 80;
    } else {
      currentLevel = selfReportedLevel || 'Beginner';
      priority = currentLevel === 'Advanced' ? 'Low' : 'Medium';
      isGap = currentLevel !== 'Advanced';
    }

    analyzedSkills.push({
      skill: reqSkill._id,
      skillName: reqSkill.name,
      priority,
      currentLevel,
      targetLevel: 'Advanced',
      percentage,
      isGap,
    });
  }

  // Filter skills that require learning (Gaps or unassessed skills)
  const gapSkills = analyzedSkills.filter((s) => s.isGap);
  const hasGaps = gapSkills.length > 0;

  // If no major gaps exist (e.g. student scored >= 80% on all skills)
  // we still create a roadmap featuring advanced reinforcement topics.
  const targetSkillList = hasGaps ? gapSkills : analyzedSkills;

  // Sort skills using prerequisite + priority logic
  targetSkillList.sort(compareSkills);

  // 5. Check if student already has a roadmap to preserve completed topic progress
  const existingRoadmap = await LearningRoadmap.findOne({ user: userId });
  const completedTopicTitleMap = new Map();

  if (existingRoadmap && existingRoadmap.skills) {
    existingRoadmap.skills.forEach((s) => {
      s.topics.forEach((t) => {
        if (t.status === 'Completed' || t.status === 'In Progress') {
          completedTopicTitleMap.set(t.title, {
            status: t.status,
            completedAt: t.completedAt,
          });
        }
      });
    });
  }

  // 6. Fetch LearningTopic documents for all target skills
  const roadmapSkills = [];

  for (const skillItem of targetSkillList) {
    const topics = await LearningTopic.find({ skill: skillItem.skill }).sort({ order: 1 });

    const topicProgressList = topics.map((top) => {
      const savedProgress = completedTopicTitleMap.get(top.title);
      return {
        topic: top._id,
        title: top.title,
        description: top.description,
        level: top.level,
        order: top.order,
        estimatedHours: top.estimatedHours,
        resources: top.resources || [],
        status: savedProgress?.status || 'Not Started',
        completedAt: savedProgress?.completedAt || null,
      };
    });

    roadmapSkills.push({
      skill: skillItem.skill,
      skillName: skillItem.skillName,
      priority: skillItem.priority,
      currentLevel: skillItem.currentLevel,
      targetLevel: skillItem.targetLevel,
      percentage: skillItem.percentage,
      status: 'Not Started',
      topics: topicProgressList,
    });
  }

  const message = hasGaps
    ? `Personalized roadmap generated focusing on ${gapSkills.length} priority skill gaps.`
    : 'Your current assessment shows no major skill gaps. Keep practicing with advanced topics to prepare for placements.';

  // 7. Upsert student's active roadmap
  let roadmap = await LearningRoadmap.findOne({ user: userId });

  if (!roadmap) {
    roadmap = new LearningRoadmap({
      user: userId,
      career: career._id,
      generatedFromAssessment: latestAssessment._id,
      skills: roadmapSkills,
      hasGaps,
      message,
    });
  } else {
    roadmap.career = career._id;
    roadmap.generatedFromAssessment = latestAssessment._id;
    roadmap.skills = roadmapSkills;
    roadmap.hasGaps = hasGaps;
    roadmap.message = message;
  }

  // Calculate overall metrics
  roadmap.recalculateProgress();
  await roadmap.save();

  return roadmap;
};
