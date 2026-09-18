import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getRoadmap,
  generateRoadmap,
  updateTopicStatus,
} from '../controllers/roadmapController.js';

const router = express.Router();

// All roadmap endpoints require authentication
router.use(protect);

router.get('/', getRoadmap);
router.post('/generate', generateRoadmap);
router.put('/topic/:topicId', updateTopicStatus);

export default router;
