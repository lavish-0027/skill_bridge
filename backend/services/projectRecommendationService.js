import User from '../models/User.js';
import AssessmentResult from '../models/AssessmentResult.js';
import Project from '../models/Project.js';
import StudentProject from '../models/StudentProject.js';
import { getGapPriority, getSkillLevel } from '../controllers/skillGapController.js';

/**
 * Generates personalized, rule-based project recommendations for a student
 * by evaluating target career requirements and verified diagnostic skill gaps.
 *
 * @param {string} userId - Authenticated student ObjectId
 * @returns {Promise<Object>} Recommendation payload with projects, relevance scores, and reasons
 */
export const getRecommendedProjectsForStudent = async (userId) => {
  // 1. Fetch user profile with target career and self-reported skills
  const user = await User.findById(userId)
    .populate({
      path: 'targetCareer',
      populate: {
        path: 'requiredSkills',
        select: 'name category',
      },
    })
    .populate('skills.skill', 'name category');

  if (!user) {
    const error = new Error('User account not found');
    error.statusCode = 404;
    throw error;
  }

  // Edge Case 1: No target career selected
  if (!user.targetCareer) {
    return {
      careerSelected: false,
      personalized: false,
      message: 'Select a target career in your profile to receive personalized project recommendations.',
      career: null,
      recommendations: [],
    };
  }

  const career = user.targetCareer;
  const careerIdStr = career._id.toString();

  // 2. Fetch student's latest assessment attempt for this career
  const latestAssessment = await AssessmentResult.findOne({
    user: userId,
    career: career._id,
  })
    .sort({ completedAt: -1 })
    .populate('skillResults.skill', 'name category');

  // Build gap lookup maps
  const gapPriorityMap = new Map(); // skillId / nameLower -> 'High' | 'Medium' | 'Low' | 'None'
  const selfSkillSet = new Set();

  (user.skills || []).forEach((s) => {
    if (s.skill?._id) selfSkillSet.add(s.skill._id.toString());
    if (s.skill?.name) selfSkillSet.add(s.skill.name.toLowerCase());
  });

  const isPersonalized = Boolean(latestAssessment);

  if (latestAssessment && latestAssessment.skillResults) {
    latestAssessment.skillResults.forEach((sr) => {
      const priority = getGapPriority(sr.percentage);
      if (sr.skill?._id) {
        gapPriorityMap.set(sr.skill._id.toString(), priority);
      }
      if (sr.skillName) {
        gapPriorityMap.set(sr.skillName.toLowerCase(), priority);
      }
    });
  }

  // 3. Fetch all active projects populated with career and skills
  const allProjects = await Project.find({ status: 'Active' })
    .populate('career', 'title category')
    .populate('skills', 'name category');

  // 4. Fetch student's individual project progress records
  const studentProjects = await StudentProject.find({ user: userId });
  const studentProjectMap = new Map();
  studentProjects.forEach((sp) => {
    studentProjectMap.set(sp.project.toString(), sp);
  });

  // 5. Score and annotate each project
  const scoredRecommendations = allProjects.map((project) => {
    let relevanceScore = 0;
    const matchedSkills = [];
    const matchedGapSkillNames = [];

    // +5 points: Project matches student's selected target career
    const isCareerMatch = project.career?._id?.toString() === careerIdStr;
    if (isCareerMatch) {
      relevanceScore += 5;
    }

    // Evaluate each project skill against student's gap priorities
    (project.skills || []).forEach((skill) => {
      const skillIdStr = skill._id.toString();
      const skillNameLower = skill.name.toLowerCase();

      const priority = gapPriorityMap.get(skillIdStr) || gapPriorityMap.get(skillNameLower);

      if (priority === 'High') {
        relevanceScore += 4;
        matchedSkills.push({ name: skill.name, priority: 'High', points: 4 });
        matchedGapSkillNames.push(`${skill.name} (High Priority)`);
      } else if (priority === 'Medium') {
        relevanceScore += 3;
        matchedSkills.push({ name: skill.name, priority: 'Medium', points: 3 });
        matchedGapSkillNames.push(`${skill.name} (Medium Priority)`);
      } else if (priority === 'Low') {
        relevanceScore += 2;
        matchedSkills.push({ name: skill.name, priority: 'Low', points: 2 });
        matchedGapSkillNames.push(`${skill.name}`);
      } else if (selfSkillSet.has(skillIdStr) || selfSkillSet.has(skillNameLower)) {
        relevanceScore += 1;
        matchedSkills.push({ name: skill.name, priority: 'Profile Skill', points: 1 });
      }
    });

    // Formulate human-readable recommendation reason
    let reason = '';
    if (matchedGapSkillNames.length > 0) {
      reason = `Directly helps you practice and close your ${matchedGapSkillNames.slice(0, 2).join(' and ')} skill gap${matchedGapSkillNames.length > 1 ? 's' : ''}.`;
    } else if (isCareerMatch) {
      reason = `Matches your target ${career.title} path and reinforces core industry deliverables.`;
    } else if (matchedSkills.length > 0) {
      reason = `Reinforces key technical competencies (${matchedSkills.map((m) => m.name).slice(0, 2).join(', ')}) in your profile.`;
    } else {
      reason = 'Broadens your development experience and strengthens your technical portfolio.';
    }

    // Attach student progress
    const sp = studentProjectMap.get(project._id.toString());
    const studentProgress = {
      status: sp ? sp.status : 'Not Started',
      startedAt: sp ? sp.startedAt : null,
      completedAt: sp ? sp.completedAt : null,
      githubRepoUrl: sp ? sp.githubRepoUrl : '',
      studentProjectId: sp ? sp._id : null,
    };

    return {
      project,
      relevanceScore,
      matchedSkills,
      reason,
      studentProgress,
      isCareerMatch,
    };
  });

  // 6. Sort recommendations:
  // Primary: relevanceScore descending
  // Secondary: Career match first
  // Tertiary: difficulty (Beginner before Advanced for early learners)
  scoredRecommendations.sort((a, b) => {
    if (b.relevanceScore !== a.relevanceScore) {
      return b.relevanceScore - a.relevanceScore;
    }
    if (a.isCareerMatch && !b.isCareerMatch) return -1;
    if (!a.isCareerMatch && b.isCareerMatch) return 1;
    return a.project.estimatedHours - b.project.estimatedHours;
  });

  const message = isPersonalized
    ? `Personalized recommendations calculated based on your ${career.title} role and verified assessment gaps.`
    : `Showing recommendations for ${career.title}. Complete your diagnostic assessment to prioritize projects by your exact skill gaps.`;

  return {
    careerSelected: true,
    personalized: isPersonalized,
    message,
    career: {
      _id: career._id,
      title: career.title,
      category: career.category,
    },
    totalProjects: scoredRecommendations.length,
    recommendations: scoredRecommendations,
  };
};
