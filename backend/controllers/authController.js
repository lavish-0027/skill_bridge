import mongoose from 'mongoose';
import User from '../models/User.js';
import Career from '../models/Career.js';
import OtpToken from '../models/OtpToken.js';
import generateToken from '../utils/generateToken.js';
import { sendOtpEmail } from '../services/emailService.js';

// @desc    Register a new student or admin user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      college,
      branch,
      semester,
      targetCareer,
      education,
      role,
    } = req.body;

    // Validate mandatory fields
    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Please provide name, email, and a password');
    }

    // Check if user already exists with this email
    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      res.status(400);
      throw new Error('A user with this email address already exists');
    }

    // Safely resolve targetCareer reference (handles both ObjectId strings and career titles)
    let resolvedCareerId = null;
    if (targetCareer) {
      if (mongoose.Types.ObjectId.isValid(targetCareer) && String(targetCareer).length === 24) {
        resolvedCareerId = targetCareer;
      } else {
        // Find career by title (case-insensitive)
        const matchedCareer = await Career.findOne({
          title: { $regex: new RegExp(`^${String(targetCareer).trim()}$`, 'i') },
        });
        if (matchedCareer) {
          resolvedCareerId = matchedCareer._id;
        }
      }
    }

    // Create user in MongoDB (password will be hashed by pre-save hook)
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      college: college || '',
      branch: branch || '',
      semester: semester || '',
      targetCareer: resolvedCareerId,
      education: education || 'B.Tech',
      role: role || 'student',
    });

    const populatedUser = await User.findById(user._id)
      .select('-password')
      .populate('targetCareer', 'title category');

    res.status(201).json({
      success: true,
      token: generateToken(user._id, user.role),
      user: {
        _id: populatedUser._id,
        name: populatedUser.name,
        email: populatedUser.email,
        role: populatedUser.role,
        college: populatedUser.college,
        branch: populatedUser.branch,
        semester: populatedUser.semester,
        targetCareer: populatedUser.targetCareer,
        skills: populatedUser.skills,
        projects: populatedUser.projects,
        certificates: populatedUser.certificates,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get JWT token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate request inputs
    if (!email || !password) {
      res.status(400);
      throw new Error('Please provide both email and password');
    }

    // Check for user in MongoDB with populated target career
    const user = await User.findOne({ email: email.toLowerCase() }).populate('targetCareer', 'title category');

    // Compare plain-text password with stored hash
    if (user && (await user.matchPassword(password))) {
      res.status(200).json({
        success: true,
        token: generateToken(user._id, user.role),
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          college: user.college,
          branch: user.branch,
          semester: user.semester,
          targetCareer: user.targetCareer,
          skills: user.skills,
          projects: user.projects,
          certificates: user.certificates,
        },
      });
    } else {
      res.status(401);
      throw new Error('Invalid email or password');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get current authenticated user profile
// @route   GET /api/auth/me
// @access  Private (Protected by JWT)
export const getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send 6-digit verification OTP to user's registered email
// @route   POST /api/auth/send-otp
// @access  Public
export const sendOtp = async (req, res, next) => {
  try {
    const { email, purpose = 'login' } = req.body;
    if (!email || typeof email !== 'string') {
      res.status(400);
      throw new Error('Please enter a valid email address.');
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      res.status(404);
      throw new Error('No registered account found with this email. Please check the spelling or sign up first.');
    }

    // Generate secure 6-digit numeric OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Invalidate any older OTPs for this email and purpose
    await OtpToken.deleteMany({ email: normalizedEmail, purpose });

    // Store new OTP document with 10-minute TTL
    await OtpToken.create({
      email: normalizedEmail,
      otp,
      purpose,
    });

    // Send email (or log to dev console)
    const mailResult = await sendOtpEmail(normalizedEmail, user.name, otp, purpose);

    res.status(200).json({
      success: true,
      message: `A 6-digit verification code has been sent to ${normalizedEmail}.`,
      deliveredVia: mailResult.deliveredVia,
      demoOtp: otp,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify 6-digit OTP and authenticate user without password
// @route   POST /api/auth/verify-otp-login
// @access  Public
export const verifyOtpLogin = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      res.status(400);
      throw new Error('Please provide both your registered email and the 6-digit OTP code.');
    }

    const normalizedEmail = email.toLowerCase().trim();
    const trimmedOtp = String(otp).trim();

    // Look up matching unexpired OTP
    const otpDoc = await OtpToken.findOne({
      email: normalizedEmail,
      otp: trimmedOtp,
      purpose: 'login',
    });

    if (!otpDoc) {
      res.status(400);
      throw new Error('Invalid or expired verification code. Please request a new OTP.');
    }

    // Consume OTP so it cannot be reused
    await OtpToken.deleteOne({ _id: otpDoc._id });

    // Retrieve student profile with populated target career
    const user = await User.findOne({ email: normalizedEmail }).populate('targetCareer', 'title category');

    if (!user) {
      res.status(404);
      throw new Error('User profile not found.');
    }

    res.status(200).json({
      success: true,
      token: generateToken(user._id, user.role),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        college: user.college,
        branch: user.branch,
        semester: user.semester,
        targetCareer: user.targetCareer,
        skills: user.skills,
        projects: user.projects,
        certificates: user.certificates,
      },
    });
  } catch (error) {
    next(error);
  }
};
