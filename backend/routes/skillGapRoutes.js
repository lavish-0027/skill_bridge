import express from 'express';
import { getSkillGapAnalysis } from '../controllers/skillGapController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All skill gap endpoints require authentication
router.route('/').get(protect, getSkillGapAnalysis);

export default router;
