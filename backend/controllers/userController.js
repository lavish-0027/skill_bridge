import mongoose from 'mongoose';
import User from '../models/User.js';

// @desc    Get currently authenticated student profile
// @route   GET /api/users/profile
// @access  Private
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate({
        path: 'targetCareer',
        populate: { path: 'requiredSkills', select: 'name category description demand' }
      })
      .populate('skills.skill', 'name category description demand');

    if (!user) {
      res.status(404);
      throw new Error('User profile not found');
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update currently authenticated student profile (Target Career, Skills, Academic details)
// @route   PUT /api/users/profile
// @access  Private
export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404);
      throw new Error('User profile not found');
    }

    const {
      name,
      education,
      college,
      branch,
      semester,
      targetCareer,
      skills,
      projects,
      certificates,
    } = req.body;

    // Validate and update simple profile fields
    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim() === '') {
        res.status(400);
        throw new Error('Name cannot be empty');
      }
      user.name = name.trim();
    }

    if (education !== undefined) user.education = education.trim();
    if (college !== undefined) user.college = college.trim();
    if (branch !== undefined) user.branch = branch.trim();
    if (semester !== undefined) user.semester = semester.trim();

    // Validate and update targetCareer reference
    if (targetCareer !== undefined) {
      if (targetCareer === null || targetCareer === '') {
        user.targetCareer = null;
      } else {
        if (!mongoose.Types.ObjectId.isValid(targetCareer)) {
          res.status(400);
          throw new Error('Invalid Career ID format');
        }
        user.targetCareer = targetCareer;
      }
    }

    // Validate and update skills array
    if (skills !== undefined) {
      if (!Array.isArray(skills)) {
        res.status(400);
        throw new Error('Skills must be an array of skill objects');
      }

      const validLevels = ['Beginner', 'Intermediate', 'Advanced'];
      const seenSkills = new Set();
      const sanitizedSkills = [];

      for (const item of skills) {
        const skillId = item.skill?._id || item.skill;

        if (!skillId || !mongoose.Types.ObjectId.isValid(skillId)) {
          res.status(400);
          throw new Error('Each skill must reference a valid Skill ID');
        }

        const stringId = skillId.toString();
        if (seenSkills.has(stringId)) {
          res.status(400);
          throw new Error('Duplicate skills are not permitted in your profile');
        }
        seenSkills.add(stringId);

        const level = item.level || 'Beginner';
        if (!validLevels.includes(level)) {
          res.status(400);
          throw new Error(`Invalid proficiency level '${level}'. Must be Beginner, Intermediate, or Advanced.`);
        }

        sanitizedSkills.push({
          skill: skillId,
          level,
        });
      }

      user.skills = sanitizedSkills;
    }

    // Update projects & certificates if passed
    if (projects !== undefined && Array.isArray(projects)) {
      user.projects = projects;
    }
    if (certificates !== undefined && Array.isArray(certificates)) {
      user.certificates = certificates;
    }

    // Save updated user document
    const updatedUser = await user.save();

    // Re-populate relational career and skill documents
    const populatedUser = await User.findById(updatedUser._id)
      .select('-password')
      .populate({
        path: 'targetCareer',
        populate: { path: 'requiredSkills', select: 'name category description demand' }
      })
      .populate('skills.skill', 'name category description demand');

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: populatedUser,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (passwords excluded)
// @route   GET /api/users
// @access  Public / Admin
export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .select('-password')
      .populate('targetCareer', 'title category')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single user by ID
// @route   GET /api/users/:id
// @access  Public / Admin
export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('targetCareer')
      .populate('skills.skill');

    if (!user) {
      res.status(404);
      throw new Error(`User not found with id of ${req.params.id}`);
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};
