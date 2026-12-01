import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import User from '../models/User.js';
import AssessmentResult from '../models/AssessmentResult.js';
import StudentProject from '../models/StudentProject.js';
import ResumeAnalysis from '../models/ResumeAnalysis.js';
import LearningRoadmap from '../models/LearningRoadmap.js';
import {
  predictPlacementProbability,
  matchResumeSemantic,
  classifyCareerTrack,
  checkMLServiceHealth
} from '../services/mlService.js';

const router = express.Router();

/**
 * @route   GET /api/ml/status
 * @desc    Check ML microservice health & active models
 * @access  Public
 */
router.get('/status', async (req, res, next) => {
  try {
    const health = await checkMLServiceHealth();
    res.status(200).json({ success: true, data: health });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/ml/placement-prediction
 * @desc    Get ML Placement Probability from student profile or manual simulator inputs
 * @access  Private
 */
router.post('/placement-prediction', protect, async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Check if custom override values were passed (e.g. from What-If Simulator)
    const { cgpa, assessment_score, projects_completed, skills_count, resume_ats_score, roadmap_progress } = req.body;

    let finalCgpa = cgpa !== undefined ? Number(cgpa) : 7.8;
    let finalAssessment = assessment_score !== undefined ? Number(assessment_score) : null;
    let finalProjects = projects_completed !== undefined ? Number(projects_completed) : null;
    let finalSkills = skills_count !== undefined ? Number(skills_count) : null;
    let finalAts = resume_ats_score !== undefined ? Number(resume_ats_score) : null;
    let finalRoadmap = roadmap_progress !== undefined ? Number(roadmap_progress) : null;

    // If values not manually provided, pull live from student telemetry in MongoDB
    if (finalAssessment === null || finalProjects === null || finalSkills === null || finalAts === null || finalRoadmap === null) {
      const [user, latestAssessment, completedProjectsCount, latestResume, activeRoadmap] = await Promise.all([
        User.findById(userId).populate('skills.skill'),
        AssessmentResult.findOne({ user: userId }).sort({ completedAt: -1 }),
        StudentProject.countDocuments({ user: userId, status: 'Completed' }),
        ResumeAnalysis.findOne({ user: userId }).sort({ createdAt: -1 }),
        LearningRoadmap.findOne({ user: userId }),
      ]);

      if (finalAssessment === null) {
        finalAssessment = latestAssessment ? latestAssessment.percentage : 60.0;
      }
      if (finalProjects === null) {
        finalProjects = completedProjectsCount || 0;
      }
      if (finalSkills === null) {
        finalSkills = (user?.skills?.length) || 4;
      }
      if (finalAts === null) {
        finalAts = latestResume ? latestResume.atsScore : 65.0;
      }
      if (finalRoadmap === null) {
        finalRoadmap = activeRoadmap ? activeRoadmap.progress : 25.0;
      }
    }

    const metrics = {
      cgpa: finalCgpa,
      assessment_score: finalAssessment,
      projects_completed: finalProjects,
      skills_count: finalSkills,
      resume_ats_score: finalAts,
      roadmap_progress: finalRoadmap,
    };

    const prediction = await predictPlacementProbability(metrics);

    res.status(200).json({
      success: true,
      data: prediction,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/ml/resume-semantic-match
 * @desc    Compare resume text against job description using TF-IDF & Cosine Similarity
 * @access  Private
 */
router.post('/resume-semantic-match', protect, async (req, res, next) => {
  try {
    const { resume_text, job_description } = req.body;

    let resumeText = resume_text;
    if (!resumeText) {
      // Pull student's latest analyzed resume from DB if not passed directly
      const latestResume = await ResumeAnalysis.findOne({ user: req.user._id }).sort({ createdAt: -1 });
      resumeText = latestResume?.rawText || '';
    }

    if (!resumeText) {
      return res.status(400).json({
        success: false,
        message: 'No resume text provided and no previously analyzed resume found on file.',
      });
    }

    const jobDesc = job_description || 'Frontend Web Developer proficient in React.js, modern JavaScript, HTML5, CSS3, REST APIs, and UI performance optimization.';

    const matchResult = await matchResumeSemantic(resumeText, jobDesc);

    res.status(200).json({
      success: true,
      data: matchResult,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/ml/career-classification
 * @desc    Classify student skill profile into optimal career tracks using KNN & Naive Bayes
 * @access  Private
 */
router.post('/career-classification', protect, async (req, res, next) => {
  try {
    const userId = req.user._id;
    let { skills, skill_scores, target_career } = req.body;

    const user = await User.findById(userId).populate('targetCareer skills.skill');

    // If target_career was not provided in request body, resolve from user profile
    if (!target_career) {
      target_career = user?.targetCareer?.title || '';
    }

    // If not passed in body, derive from user's verified skills & assessment results
    if (!skills || skills.length === 0) {
      skills = (user?.skills || []).map(s => s.skill?.name || '').filter(Boolean);

      const latestAssessment = await AssessmentResult.findOne({ user: userId }).sort({ completedAt: -1 });
      skill_scores = {};
      if (latestAssessment && latestAssessment.skillResults) {
        latestAssessment.skillResults.forEach(sr => {
          if (sr.skillName) skill_scores[sr.skillName] = sr.percentage;
        });
      }
    }

    const classification = await classifyCareerTrack(skills, skill_scores, target_career);

    res.status(200).json({
      success: true,
      data: classification,
    });
  } catch (error) {
    next(error);
  }
});

export default router;

