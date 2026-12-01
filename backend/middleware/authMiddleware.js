import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Protect middleware: Verifies bearer token and attaches authenticated user to request
export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Extract token from "Bearer <token>"
      token = req.headers.authorization.split(' ')[1];

      // Verify token signature against JWT_SECRET
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Fetch user from MongoDB (excluding password) and attach to req
      req.user = await User.findById(decoded.id)
        .select('-password')
        .populate('targetCareer', 'title category');

      if (!req.user) {
        res.status(401);
        throw new Error('Not authorized: User profile not found');
      }

      return next();
    } catch (error) {
      res.status(401);
      throw new Error('Not authorized: Invalid or expired token');
    }
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized: No Bearer token provided');
  }
};

// Optional Protect middleware: Attaches user if valid token present, otherwise proceeds as guest
export const optionalProtect = async (req, res, next) => {
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id)
        .select('-password')
        .populate('targetCareer', 'title category');
    } catch (error) {
      // Ignore token failure for optional auth
    }
  }
  next();
};

// Admin middleware: Verifies whether the authenticated user has administrative privileges
export const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  } else {
    res.status(403);
    throw new Error('Access denied: Administrator privileges required');
  }
};
