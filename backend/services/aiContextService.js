import User from '../models/User.js';
import Career from '../models/Career.js';
import Skill from '../models/Skill.js';
import AssessmentResult from '../models/AssessmentResult.js';
import LearningRoadmap from '../models/LearningRoadmap.js';
import StudentProject from '../models/StudentProject.js';
import Project from '../models/Project.js';
import StudentOpportunity from '../models/StudentOpportunity.js';
import Opportunity from '../models/Opportunity.js';
import ResumeAnalysis from '../models/ResumeAnalysis.js';

/**
 * AI Context Service
 * Aggregates sanitized student learning telemetry across all SkillBridge modules
 * into a structured context payload for the AI Career Advisor.
 */
export const buildStudentContext = async (userId) => {
  // 1. Fetch User Profile
  const user = await User.findById(userId)
    .populate('targetCareer')
    .populate('skills.skill')
    .lean();

  if (!user) {
    throw new Error('Student profile not found');
  }

  // 2. Fetch Latest Assessment Result
  const latestAssessment = await AssessmentResult.findOne({ user: userId })
    .populate('skillResults.skill', 'name')
    .sort({ completedAt: -1, createdAt: -1 })
    .lean();

  // 3. Fetch Learning Roadmap
  const roadmap = await LearningRoadmap.findOne({ user: userId })
    .populate('skills.skill', 'name')
    .lean();

  // 4. Fetch Tracked Projects
  const trackedProjects = await StudentProject.find({ user: userId })
    .populate('project', 'title difficulty projectType')
    .lean();

  // 5. Fetch Tracked Opportunities
  const trackedOpportunities = await StudentOpportunity.find({ user: userId })
    .populate('opportunity', 'title company type mode')
    .lean();

  // 6. Fetch Latest Resume Analysis
  const latestResume = await ResumeAnalysis.findOne({ user: userId })
    .sort({ createdAt: -1 })
    .lean();

  // --- Context Formatting ---

  // Target Career
  const targetCareer = user.targetCareer
    ? {
        id: user.targetCareer._id,
        title: user.targetCareer.title,
        category: user.targetCareer.category,
        demand: user.targetCareer.demand,
      }
    : null;

  // Profile Skills
  const profileSkills = Array.isArray(user.skills)
    ? user.skills
        .filter(item => item && item.skill)
        .map(item => ({
          name: item.skill.name || item.skill,
          level: item.level || 'Beginner',
        }))
    : [];

  // Assessment & Skill Gaps
  let assessmentSummary = null;
  const skillGaps = {
    highPriority: [],
    mediumPriority: [],
    lowPriority: [],
    high: [],
    medium: [],
    low: [],
  };

  if (latestAssessment) {
    assessmentSummary = {
      score: latestAssessment.percentage,
      overallScore: latestAssessment.percentage,
      performance: latestAssessment.performance,
      passed: (latestAssessment.percentage || 0) >= 60,
      totalQuestions: latestAssessment.totalQuestions,
      correctAnswers: latestAssessment.correctAnswers,
      date: latestAssessment.completedAt || latestAssessment.createdAt,
    };

    if (Array.isArray(latestAssessment.skillResults)) {
      for (const item of latestAssessment.skillResults) {
        const skillName =
          item.skillName || (item.skill && item.skill.name) || 'Unknown Skill';
        const score = item.percentage ?? 0;

        if (score < 50) {
          skillGaps.highPriority.push({ skill: skillName, name: skillName, score });
          skillGaps.high.push({ skill: skillName, name: skillName, score });
        } else if (score < 70) {
          skillGaps.mediumPriority.push({ skill: skillName, name: skillName, score });
          skillGaps.medium.push({ skill: skillName, name: skillName, score });
        } else if (score < 80) {
          skillGaps.lowPriority.push({ skill: skillName, name: skillName, score });
          skillGaps.low.push({ skill: skillName, name: skillName, score });
        }
      }
    }
  }

  // Roadmap Progress
  let roadmapSummary = null;
  if (roadmap) {
    let currentFocus = null;
    if (Array.isArray(roadmap.skills)) {
      for (const group of roadmap.skills) {
        if (Array.isArray(group.topics)) {
          for (const topic of group.topics) {
            if (topic.status === 'In Progress') {
              currentFocus = topic.title;
              break;
            }
            if (!currentFocus && topic.status === 'Not Started') {
              currentFocus = topic.title;
            }
          }
        }
        if (currentFocus) break;
      }
    }

    roadmapSummary = {
      totalTopics: roadmap.totalTopics || 0,
      completedTopics: roadmap.completedTopics || 0,
      progressPercentage: roadmap.progress || 0,
      status: roadmap.status || 'In Progress',
      currentFocus: currentFocus || 'All planned topics completed',
    };
  }

  // Projects Summary
  const projectsSummary = trackedProjects
    .filter(tp => tp && tp.project)
    .map(tp => ({
      title: tp.project.title,
      difficulty: tp.project.difficulty,
      status: tp.status,
      hasGithub: Boolean(tp.githubRepoUrl),
    }));

  // Opportunities Summary
  const savedOpps = trackedOpportunities.filter(to => to.status === 'Saved').length;
  const appliedOpps = trackedOpportunities.filter(to => to.status === 'Applied').length;
  const opportunitiesSummary = {
    savedCount: savedOpps,
    appliedCount: appliedOpps,
    recentApplied: trackedOpportunities
      .filter(to => to.status === 'Applied' && to.opportunity)
      .slice(0, 3)
      .map(to => `${to.opportunity.title} at ${to.opportunity.company}`),
  };

  // Resume Analysis Summary
  let resumeSummary = null;
  if (latestResume) {
    resumeSummary = {
      fileName: latestResume.fileName,
      atsScore: latestResume.atsScore,
      targetCareerTitle: latestResume.targetCareerTitle,
      detectedSkillsCount: latestResume.detectedSkills?.length || 0,
      detectedSkills:
        latestResume.detectedSkills?.slice(0, 8).map(s => s.name || s) || [],
      missingKeywords: latestResume.missingKeywords || [],
      topSuggestions: latestResume.suggestions?.slice(0, 3) || [],
    };
  }

  // Construct Clean Textual Prompt String for LLM ingestion
  const textContext = [
    `=== STUDENT PROFILE & TELEMETRY ===`,
    `Student Name: ${user.name}`,
    `Target Career: ${targetCareer ? targetCareer.title : 'Not Selected Yet'}`,
    `Profile Skills: ${
      profileSkills.length > 0
        ? profileSkills.map(s => `${s.name} (${s.level})`).join(', ')
        : 'None added yet'
    }`,
    assessmentSummary
      ? `Diagnostic Assessment Score: ${assessmentSummary.score}% (${
          assessmentSummary.passed ? 'Benchmark Met' : 'Needs Improvement'
        })`
      : `Diagnostic Assessment: Not completed yet`,
    `Skill Gaps: High Priority: [${
      skillGaps.highPriority.map(s => `${s.name} ${s.score}%`).join(', ') || 'None'
    }], Medium Priority: [${
      skillGaps.mediumPriority.map(s => `${s.name} ${s.score}%`).join(', ') || 'None'
    }], Low Priority: [${
      skillGaps.lowPriority.map(s => `${s.name} ${s.score}%`).join(', ') || 'None'
    }]`,
    roadmapSummary
      ? `Learning Roadmap: ${roadmapSummary.progressPercentage}% complete (${
          roadmapSummary.completedTopics
        }/${roadmapSummary.totalTopics} modules). Current Focus: "${
          roadmapSummary.currentFocus
        }"`
      : `Learning Roadmap: Not generated yet`,
    `Projects: ${
      projectsSummary.length > 0
        ? projectsSummary.map(p => `${p.title} (${p.status})`).join(', ')
        : 'No capstone projects started yet'
    }`,
    `Placement Opportunities: ${savedOpps} saved, ${appliedOpps} applied`,
    resumeSummary
      ? `Resume ATS Score: ${resumeSummary.atsScore}/100 for ${
          resumeSummary.targetCareerTitle
        }. Missing Keywords: [${
          resumeSummary.missingKeywords.slice(0, 4).join(', ') || 'None'
        }]. Top Suggestion: ${resumeSummary.topSuggestions[0] || 'None'}`
      : `Resume: No resume uploaded/analyzed yet`,
    `===================================`,
  ].join('\n');

  const structuredData = {
    targetCareer,
    profileSkills,
    assessmentSummary,
    diagnosticAssessment: assessmentSummary,
    skillGaps,
    roadmapSummary,
    projectsSummary,
    opportunitiesSummary,
    resumeSummary,
  };

  return {
    contextString: textContext,
    rawContextString: textContext,
    structured: structuredData,
    structuredContext: structuredData,
  };
};

export default {
  buildStudentContext,
};
