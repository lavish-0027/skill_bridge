import express from 'express';
import {
  getUsers,
  getUserById,
  getUserProfile,
  updateUserProfile,
} from '../controllers/userController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Profile endpoints must precede /:id to prevent routing collisions
router
  .route('/profile')
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);

// User directory endpoints require Administrator authorization
router.route('/').get(protect, admin, getUsers);
router.route('/:id').get(protect, admin, getUserById);

export default router;
