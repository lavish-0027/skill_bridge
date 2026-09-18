import User from '../models/User.js';
import AssessmentResult from '../models/AssessmentResult.js';

/**
 * Normalizes a percentage score into a standard proficiency tier.
 * @param {number} percentage - Assessment score percentage (0-100)
 * @returns {'Advanced' | 'Intermediate' | 'Beginner'}
 */
export const getSkillLevel = (percentage) => {
  if (percentage >= 80) return 'Advanced';
  if (percentage >= 60) return 'Intermediate';
  return 'Beginner';
};

/**
 * Determines skill gap priority based on evaluated deficit.
 * Benchmark threshold for career readiness is 80%.
 * @param {number} percentage - Assessment score percentage (0-100)
 * @returns {'High' | 'Medium' | 'Low' | 'None'}
 */
export const getGapPriority = (percentage) => {
  if (percentage < 50) return 'High';
  if (percentage < 70) return 'Medium';
  if (percentage < 80) return 'Low';
  return 'None';
};

/**
 * Generates an actionable study tip based on priority.
 * @param {string} priority 
 * @param {string} skillName 
 * @returns {string}
 */
const getRecommendation = (priority, skillName) => {
  switch (priority) {
    case 'High':
      return `Critical placement deficit in ${skillName}. Start with core syntax and fundamental coding exercises before project work.`;
    case 'Medium':
      return `Moderate competency in ${skillName}. Deepen understanding of intermediate concepts, asynchronous patterns, and common interview questions.`;
    case 'Low':
      return `Near benchmark in ${skillName}. Practice 2-3 interview coding problems or building a mini-feature to reach the Advanced tier.`;
    case 'None':
      return `Benchmark ready in ${skillName}! Maintain competence through periodic revision and system design exercises.`;
    default:
      return `Complete assessment questions to benchmark your ${skillName} capabilities.`;
  }
};

/**
 * @desc    Compute diagnostic skill gap analysis for authenticated student
 * @route   GET /api/skill-gap
 * @access  Private (Student)
 */
export const getSkillGapAnalysis = async (req, res, next) => {
  try {
    // 1. Fetch user and populate targetCareer and its requiredSkills
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate({
        path: 'targetCareer',
        populate: {
          path: 'requiredSkills',
          select: 'name category description demand',
        },
      })
      .populate('skills.skill', 'name category');

    if (!user) {
      res.status(404);
      throw new Error('User account not found');
    }

    // Edge Case 1: Student has no selected target career
    if (!user.targetCareer) {
      return res.status(200).json({
        success: true,
        data: {
          careerSelected: false,
          assessmentCompleted: false,
          message: 'Please select a target career track in your profile to generate your skill gap analysis.',
        },
      });
    }

    const career = user.targetCareer;
    const requiredSkills = career.requiredSkills || [];

    // 2. Fetch student's latest assessment attempt for this career
    const latestAssessment = await AssessmentResult.findOne({
      user: req.user._id,
      career: career._id,
    })
      .sort({ completedAt: -1 })
      .populate('skillResults.skill', 'name category');

    // Edge Case 2: Student has a career selected, but hasn't taken any assessment yet
    if (!latestAssessment) {
      return res.status(200).json({
        success: true,
        data: {
          careerSelected: true,
          assessmentCompleted: false,
          career: {
            id: career._id,
            title: career.title,
            category: career.category,
            totalRequiredSkills: requiredSkills.length,
          },
          message: 'You have not completed a skill assessment for this career yet. Take the diagnostic assessment to benchmark your skill gaps.',
        },
      });
    }

    // 3. Build lookup maps for fast O(1) matching by Skill ObjectId (with name fallback)
    const assessmentSkillMap = new Map();
    if (latestAssessment.skillResults && latestAssessment.skillResults.length > 0) {
      latestAssessment.skillResults.forEach((sr) => {
        const data = {
          percentage: sr.percentage,
          totalQuestions: sr.totalQuestions,
          correctAnswers: sr.correctAnswers,
        };
        if (sr.skill) {
          const skillId = sr.skill._id ? sr.skill._id.toString() : sr.skill.toString();
          assessmentSkillMap.set(skillId, data);
        }
        if (sr.skillName) {
          assessmentSkillMap.set(sr.skillName.toLowerCase(), data);
        }
      });
    }

    const profileSkillMap = new Map();
    if (user.skills && user.skills.length > 0) {
      user.skills.forEach((s) => {
        if (!s.skill) return;
        const skillId = s.skill._id ? s.skill._id.toString() : s.skill.toString();
        profileSkillMap.set(skillId, s.level || 'Beginner');
        if (s.skill.name) {
          profileSkillMap.set(s.skill.name.toLowerCase(), s.level || 'Beginner');
        }
      });
    }

    // 4. Algorithmically evaluate each required skill
    let highPriorityCount = 0;
    let mediumPriorityCount = 0;
    let lowPriorityCount = 0;
    let noGapCount = 0;
    let pendingAssessmentCount = 0;
    let assessedTotalPercentage = 0;
    let assessedSkillsCount = 0;

    const validRequiredSkills = requiredSkills.filter((s) => s && s._id);

    const skillsAnalysis = validRequiredSkills.map((reqSkill) => {
      const skillId = reqSkill._id.toString();
      const assessedData =
        assessmentSkillMap.get(skillId) ||
        (reqSkill.name ? assessmentSkillMap.get(reqSkill.name.toLowerCase()) : null);
      const profileLevel =
        profileSkillMap.get(skillId) ||
        (reqSkill.name ? profileSkillMap.get(reqSkill.name.toLowerCase()) : null) ||
        'Not Reported';

      if (assessedData) {
        const percentage = assessedData.percentage;
        const currentLevel = getSkillLevel(percentage);
        const priority = getGapPriority(percentage);
        const gap = percentage < 80;

        if (priority === 'High') highPriorityCount++;
        else if (priority === 'Medium') mediumPriorityCount++;
        else if (priority === 'Low') lowPriorityCount++;
        else noGapCount++;

        assessedTotalPercentage += percentage;
        assessedSkillsCount++;

        return {
          skill: {
            id: reqSkill._id,
            name: reqSkill.name,
            category: reqSkill.category || 'Technical',
            demand: reqSkill.demand || 'High',
          },
          requiredLevel: 'Advanced', // Fresher placement benchmark standard
          currentLevel,
          selfReportedLevel: profileLevel,
          assessmentPercentage: percentage,
          questionsCount: assessedData.totalQuestions,
          correctCount: assessedData.correctAnswers,
          gap,
          priority,
          assessmentAvailable: true,
          recommendation: getRecommendation(priority, reqSkill.name),
        };
      } else {
        // Skill required by career, but not tested in this assessment
        pendingAssessmentCount++;

        return {
          skill: {
            id: reqSkill._id,
            name: reqSkill.name,
            category: reqSkill.category || 'Technical',
            demand: reqSkill.demand || 'High',
          },
          requiredLevel: 'Advanced',
          currentLevel: profileLevel !== 'Not Reported' ? profileLevel : 'Unverified',
          selfReportedLevel: profileLevel,
          assessmentPercentage: null,
          questionsCount: 0,
          correctCount: 0,
          gap: true,
          priority: 'Pending Assessment',
          assessmentAvailable: false,
          recommendation: `Diagnostic questions for ${reqSkill.name} were not included in your recent assessment. Practice fundamentals to prepare for future rounds.`,
        };
      }
    });

    const skillsNeedingImprovement = highPriorityCount + mediumPriorityCount + lowPriorityCount;
    const overallAssessmentScore = latestAssessment.percentage;
    const readinessScore = assessedSkillsCount > 0
      ? Math.round(assessedTotalPercentage / assessedSkillsCount)
      : 0;

    res.status(200).json({
      success: true,
      data: {
        careerSelected: true,
        assessmentCompleted: true,
        career: {
          id: career._id,
          title: career.title,
          category: career.category,
        },
        assessmentDate: latestAssessment.completedAt,
        overallAssessmentScore,
        readinessScore,
        summary: {
          totalRequiredSkills: requiredSkills.length,
          skillsNeedingImprovement,
          highPriority: highPriorityCount,
          mediumPriority: mediumPriorityCount,
          lowPriority: lowPriorityCount,
          noGap: noGapCount,
          pendingAssessment: pendingAssessmentCount,
        },
        skills: skillsAnalysis,
      },
    });
  } catch (error) {
    console.error('Error generating skill gap analysis:', error);
    next(error);
  }
};
