import express from 'express';
import {
  getDashboardStats,
  // Users
  getUsers,
  getUserById,
  updateUserRole,
  // Careers
  getCareers,
  createCareer,
  updateCareer,
  deleteCareer,
  // Skills
  getSkills,
  createSkill,
  updateSkill,
  deleteSkill,
  // Assessment Questions
  getQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  // Projects
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  // Opportunities
  getOpportunities,
  createOpportunity,
  updateOpportunity,
  deleteOpportunity,
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Enforce both JWT authentication and Administrator role authorization on all routes
router.use(protect, admin);

// 1. Dashboard Overview
router.get('/dashboard', getDashboardStats);

// 2. User Management
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id/role', updateUserRole);

// 3. Career Management
router.get('/careers', getCareers);
router.post('/careers', createCareer);
router.put('/careers/:id', updateCareer);
router.delete('/careers/:id', deleteCareer);

// 4. Skill Management
router.get('/skills', getSkills);
router.post('/skills', createSkill);
router.put('/skills/:id', updateSkill);
router.delete('/skills/:id', deleteSkill);

// 5. Assessment Questions Management
router.get('/assessment-questions', getQuestions);
router.post('/assessment-questions', createQuestion);
router.put('/assessment-questions/:id', updateQuestion);
router.delete('/assessment-questions/:id', deleteQuestion);

// 6. Project Management
router.get('/projects', getProjects);
router.post('/projects', createProject);
router.put('/projects/:id', updateProject);
router.delete('/projects/:id', deleteProject);

// 7. Opportunity Management
router.get('/opportunities', getOpportunities);
router.post('/opportunities', createOpportunity);
router.put('/opportunities/:id', updateOpportunity);
router.delete('/opportunities/:id', deleteOpportunity);

export default router;
