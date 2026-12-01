import AssessmentQuestion from '../models/AssessmentQuestion.js';
import AssessmentResult from '../models/AssessmentResult.js';
import User from '../models/User.js';

/**
 * @desc    Fetch career-specific diagnostic questions for authenticated student
 * @route   GET /api/assessment/questions
 * @access  Private (Student)
 * 
 * CRITICAL SECURITY:
 * Correct answers and explanations are strictly stripped (`.select('-correctAnswer -explanation')`)
 * to prevent client-side inspection via browser DevTools.
 */
export const getAssessmentQuestions = async (req, res) => {
  try {
    // 1. Fetch user to verify active target career
    const user = await User.findById(req.user._id).select('targetCareer');

    if (!user || !user.targetCareer) {
      return res.status(400).json({
        success: false,
        message: 'Please select a target career track in your profile before starting the assessment.',
      });
    }

    // 2. Fetch questions mapped to this career
    let questions = await AssessmentQuestion.find({ career: user.targetCareer })
      .select('-correctAnswer -explanation')
      .populate('skill', 'name category')
      .populate('career', 'title category');

    // If career has fewer than 10 direct questions, augment with questions matching required skills
    if (!questions || questions.length < 10) {
      const Career = (await import('../models/Career.js')).default;
      const careerDoc = await Career.findById(user.targetCareer);
      if (careerDoc && careerDoc.requiredSkills && careerDoc.requiredSkills.length > 0) {
        const existingIds = (questions || []).map((q) => q._id);
        const needed = 10 - (questions ? questions.length : 0);
        const skillQuestions = await AssessmentQuestion.find({
          _id: { $nin: existingIds },
          skill: { $in: careerDoc.requiredSkills },
        })
          .limit(needed)
          .select('-correctAnswer -explanation')
          .populate('skill', 'name category')
          .populate('career', 'title category');

        questions = [...(questions || []), ...skillQuestions];
      }
    }

    if (!questions || questions.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No assessment questions currently available. Please check back soon.',
      });
    }

    res.status(200).json({
      success: true,
      count: questions.length,
      questions,
    });
  } catch (error) {
    console.error('Error fetching assessment questions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch assessment questions',
      error: error.message,
    });
  }
};

/**
 * @desc    Submit student answers, evaluate score on server, and persist result
 * @route   POST /api/assessment/submit
 * @access  Private (Student)
 * 
 * CRITICAL SECURITY & LOGIC:
 * All scoring calculations (overall %, performance badge, skill-wise breakdown)
 * are computed strictly on the backend. Client-submitted scores are never accepted.
 */
export const submitAssessment = async (req, res) => {
  try {
    const { answers } = req.body;

    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Submission must contain an array of answered questions.',
      });
    }

    // 1. Fetch authenticated user's profile to link career
    const user = await User.findById(req.user._id);
    if (!user || !user.targetCareer) {
      return res.status(400).json({
        success: false,
        message: 'No target career identified for this user. Please select a career track.',
      });
    }

    // 2. Extract question IDs and fetch official questions from MongoDB
    const questionIds = answers.map((a) => a.questionId);
    const officialQuestions = await AssessmentQuestion.find({
      _id: { $in: questionIds },
    }).populate('skill', 'name category');

    if (officialQuestions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid questions found for the submitted IDs.',
      });
    }

    // Build question lookup map by ID
    const questionMap = new Map();
    officialQuestions.forEach((q) => questionMap.set(q._id.toString(), q));

    // 3. Evaluate answers securely
    let correctAnswersCount = 0;
    const totalQuestions = officialQuestions.length;
    const skillScoreMap = {}; // skillId -> { skillId, skillName, total, correct }
    const evaluatedReview = [];

    answers.forEach((userAnswer) => {
      const qDoc = questionMap.get(userAnswer.questionId);
      if (!qDoc) return;

      const userSelection = (userAnswer.selectedAnswer || '').trim();
      const isCorrect = userSelection === qDoc.correctAnswer.trim();

      if (isCorrect) {
        correctAnswersCount += 1;
      }

      // Track per-skill statistics
      const skillId = qDoc.skill._id.toString();
      const skillName = qDoc.skill.name;

      if (!skillScoreMap[skillId]) {
        skillScoreMap[skillId] = {
          skill: qDoc.skill._id,
          skillName,
          totalQuestions: 0,
          correctAnswers: 0,
        };
      }
      skillScoreMap[skillId].totalQuestions += 1;
      if (isCorrect) {
        skillScoreMap[skillId].correctAnswers += 1;
      }

      // Detailed question review with explanations for post-submission feedback
      evaluatedReview.push({
        questionId: qDoc._id,
        question: qDoc.question,
        options: qDoc.options,
        difficulty: qDoc.difficulty,
        skill: {
          _id: qDoc.skill._id,
          name: qDoc.skill.name,
          category: qDoc.skill.category,
        },
        selectedAnswer: userSelection,
        correctAnswer: qDoc.correctAnswer,
        explanation: qDoc.explanation,
        isCorrect,
      });
    });

    // 4. Calculate aggregate percentage: (Correct / Total) * 100
    const percentage = totalQuestions > 0 ? Math.round((correctAnswersCount / totalQuestions) * 100) : 0;

    // 5. Determine performance tier
    let performance = 'Beginner';
    if (percentage >= 80) {
      performance = 'Strong';
    } else if (percentage >= 60) {
      performance = 'Good';
    } else if (percentage >= 40) {
      performance = 'Needs Improvement';
    }

    // 6. Build skill-wise results array
    const skillResults = Object.values(skillScoreMap).map((s) => ({
      skill: s.skill,
      skillName: s.skillName,
      totalQuestions: s.totalQuestions,
      correctAnswers: s.correctAnswers,
      percentage: s.totalQuestions > 0 ? Math.round((s.correctAnswers / s.totalQuestions) * 100) : 0,
    }));

    // 7. Save immutable AssessmentResult in MongoDB
    const newResult = await AssessmentResult.create({
      user: req.user._id,
      career: user.targetCareer,
      totalQuestions,
      correctAnswers: correctAnswersCount,
      percentage,
      performance,
      skillResults,
      answers: evaluatedReview.map((item) => ({
        question: item.questionId,
        selectedAnswer: item.selectedAnswer,
        isCorrect: item.isCorrect,
      })),
    });

    const populatedResult = await AssessmentResult.findById(newResult._id)
      .populate('career', 'title category')
      .populate('skillResults.skill', 'name category');

    res.status(201).json({
      success: true,
      message: 'Assessment evaluated and saved successfully',
      result: populatedResult,
      review: evaluatedReview, // Detailed answers with explanations for immediate review
    });
  } catch (error) {
    console.error('Error submitting assessment:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to evaluate assessment submission',
      error: error.message,
    });
  }
};

/**
 * @desc    Fetch authenticated student's latest assessment result
 * @route   GET /api/assessment/results/latest
 * @access  Private (Student)
 */
export const getLatestAssessmentResult = async (req, res) => {
  try {
    const latestResult = await AssessmentResult.findOne({ user: req.user._id })
      .sort({ completedAt: -1 })
      .populate('career', 'title category')
      .populate('skillResults.skill', 'name category')
      .populate('answers.question', 'question options correctAnswer explanation difficulty');

    res.status(200).json({
      success: true,
      result: latestResult || null,
    });
  } catch (error) {
    console.error('Error fetching latest assessment result:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch latest assessment result',
      error: error.message,
    });
  }
};

/**
 * @desc    Fetch historical assessment attempts for authenticated student
 * @route   GET /api/assessment/results
 * @access  Private (Student)
 */
export const getAssessmentHistory = async (req, res) => {
  try {
    const history = await AssessmentResult.find({ user: req.user._id })
      .sort({ completedAt: -1 })
      .populate('career', 'title category')
      .populate('skillResults.skill', 'name category');

    res.status(200).json({
      success: true,
      count: history.length,
      history,
    });
  } catch (error) {
    console.error('Error fetching assessment history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch assessment history',
      error: error.message,
    });
  }
};
