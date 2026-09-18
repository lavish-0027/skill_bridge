import Career from '../models/Career.js';

// @desc    Get all career tracks with populated required skills
// @route   GET /api/careers
// @access  Public
export const getCareers = async (req, res, next) => {
  try {
    const careers = await Career.find()
      .populate('requiredSkills', 'name category description demand')
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: careers.length,
      data: careers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single career track by ID with populated required skills
// @route   GET /api/careers/:id
// @access  Public
export const getCareerById = async (req, res, next) => {
  try {
    const career = await Career.findById(req.params.id)
      .populate('requiredSkills', 'name category description demand');

    if (!career) {
      res.status(404);
      throw new Error(`Career track not found with id of ${req.params.id}`);
    }

    res.status(200).json({
      success: true,
      data: career,
    });
  } catch (error) {
    next(error);
  }
};
