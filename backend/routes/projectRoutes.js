import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getProjects,
  getRecommendedProjects,
  getProjectById,
  updateProjectStatus,
} from '../controllers/projectController.js';

const router = express.Router();

// Public route to list projects
router.get('/', getProjects);

// Authenticated route for personalized recommendations
router.get('/recommended', protect, getRecommendedProjects);

// Detailed project view
router.get('/:id', getProjectById);

// Update student project status
router.put('/:projectId/status', protect, updateProjectStatus);

export default router;
