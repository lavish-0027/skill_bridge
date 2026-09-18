import express from 'express';
import { getCareers, getCareerById } from '../controllers/careerController.js';

const router = express.Router();

// Map route paths to controller functions
router.route('/').get(getCareers);
router.route('/:id').get(getCareerById);

export default router;
