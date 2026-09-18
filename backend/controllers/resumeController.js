import ResumeAnalysis from '../models/ResumeAnalysis.js';
import { extractTextFromPdf, analyzeResumeText } from '../services/resumeAnalysisService.js';

/**
 * @desc    Upload and analyze PDF resume for logged-in student
 * @route   POST /api/resumes/analyze
 * @access  Private (Student)
 */
export const analyzeResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No resume file provided. Please upload a valid PDF document.',
      });
    }

    // 1. Extract raw text from the uploaded PDF buffer
    const rawText = await extractTextFromPdf(req.file.buffer);

    // 2. Perform rule-based ATS analysis against student's target career & skills
    const analysis = await analyzeResumeText({
      rawText,
      user: req.user,
      fileName: req.file.originalname,
      fileSize: req.file.size,
    });

    res.status(200).json({
      success: true,
      message: 'Resume analyzed successfully against ATS recruitment benchmarks',
      data: analysis,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get most recent resume analysis for logged-in student
 * @route   GET /api/resumes/latest
 * @access  Private (Student)
 */
export const getLatestResumeAnalysis = async (req, res, next) => {
  try {
    const latestAnalysis = await ResumeAnalysis.findOne({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      data: latestAnalysis || null,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get resume analysis history for logged-in student
 * @route   GET /api/resumes/history
 * @access  Private (Student)
 */
export const getResumeHistory = async (req, res, next) => {
  try {
    const history = await ResumeAnalysis.find({ user: req.user._id })
      .select('fileName fileSize atsScore targetCareerTitle createdAt')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};
