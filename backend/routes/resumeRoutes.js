import express from 'express';
import {
  analyzeResume,
  getLatestResumeAnalysis,
  getResumeHistory,
} from '../controllers/resumeController.js';
import { protect } from '../middleware/authMiddleware.js';
import { handleResumeUpload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// All resume routes are private for authenticated students
router.post('/analyze', protect, handleResumeUpload, analyzeResume);
router.get('/latest', protect, getLatestResumeAnalysis);
router.get('/history', protect, getResumeHistory);

export default router;
