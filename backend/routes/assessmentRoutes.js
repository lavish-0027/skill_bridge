import express from 'express';
import {
  getAssessmentQuestions,
  submitAssessment,
  getLatestAssessmentResult,
  getAssessmentHistory,
} from '../controllers/assessmentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All assessment endpoints are protected and require a valid student JWT Bearer token
router.route('/questions').get(protect, getAssessmentQuestions);
router.route('/submit').post(protect, submitAssessment);
router.route('/results/latest').get(protect, getLatestAssessmentResult);
router.route('/results').get(protect, getAssessmentHistory);

export default router;
