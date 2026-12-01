import express from 'express';
import {
  getOpportunities,
  getRecommendedOpportunities,
  getOpportunityById,
  saveOpportunity,
  updateOpportunityStatus,
  applyForOpportunity,
  getMyOpportunities,
  removeSavedOpportunity,
} from '../controllers/opportunityController.js';
import { protect, optionalProtect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public & Catalog routes
router.get('/', optionalProtect, getOpportunities);

// Protected routes for authenticated students
router.get('/recommended', protect, getRecommendedOpportunities);
router.get('/my', protect, getMyOpportunities);

// Specific opportunity details & actions
router.get('/:id', optionalProtect, getOpportunityById);
router.post('/:id/save', protect, saveOpportunity);
router.post('/:id/apply', protect, applyForOpportunity);
router.put('/:id/status', protect, updateOpportunityStatus);
router.delete('/:id/save', protect, removeSavedOpportunity);

export default router;
