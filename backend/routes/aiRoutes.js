import express from 'express';
import {
  chat,
  getConversations,
  getConversationById,
  createConversation,
  deleteConversation,
  getContext,
} from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All AI assistant routes are protected for authenticated students
router.post('/chat', protect, chat);
router.get('/conversations', protect, getConversations);
router.post('/conversations', protect, createConversation);
router.get('/conversations/:id', protect, getConversationById);
router.delete('/conversations/:id', protect, deleteConversation);
router.get('/context', protect, getContext);

export default router;
