import express from 'express';
import {
  registerUser,
  loginUser,
  getMe,
  sendOtp,
  verifyOtpLogin,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/send-otp', sendOtp);
router.post('/verify-otp-login', verifyOtpLogin);
router.get('/me', protect, getMe);

export default router;
