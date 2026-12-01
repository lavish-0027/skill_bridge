import Opportunity from '../models/Opportunity.js';
import StudentOpportunity from '../models/StudentOpportunity.js';
import { getRecommendedOpportunitiesForStudent } from '../services/opportunityRecommendationService.js';

/**
 * @desc    Get all active opportunities with optional filtering
 * @route   GET /api/opportunities
 * @access  Public
 */
export const getOpportunities = async (req, res, next) => {
  try {
    const { career, skill, type, mode, location, experienceLevel, search, status } = req.query;

    const query = {
      status: status || 'Active',
    };

    if (career) query.career = career;
    if (skill) query.skills = skill;
    if (type && type !== 'All') query.type = type;
    if (mode && mode !== 'All') query.mode = mode;
    if (experienceLevel && experienceLevel !== 'All') query.experienceLevel = experienceLevel;
    if (location) query.location = { $regex: location, $options: 'i' };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { technologies: { $regex: search, $options: 'i' } },
      ];
    }

    const opportunities = await Opportunity.find(query)
      .populate('career', 'title category')
      .populate('skills', 'name category')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: opportunities.length,
      data: opportunities,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get personalized, scored opportunity recommendations
 * @route   GET /api/opportunities/recommended
 * @access  Private (Student)
 */
export const getRecommendedOpportunities = async (req, res, next) => {
  try {
    const recommendations = await getRecommendedOpportunitiesForStudent(req.user._id);

    res.status(200).json({
      success: true,
      data: recommendations,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get opportunity details by ID
 * @route   GET /api/opportunities/:id
 * @access  Public (enriches with student status if authenticated)
 */
export const getOpportunityById = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id)
      .populate('career', 'title category requiredSkills')
      .populate('skills', 'name category');

    if (!opportunity) {
      return res.status(404).json({
        success: false,
        message: 'Opportunity not found',
      });
    }

    let studentTracking = null;
    if (req.user) {
      studentTracking = await StudentOpportunity.findOne({
        user: req.user._id,
        opportunity: opportunity._id,
      }).lean();
    }

    res.status(200).json({
      success: true,
      data: {
        ...opportunity.toObject(),
        studentStatus: studentTracking ? studentTracking.status : null,
        savedAt: studentTracking ? studentTracking.savedAt : null,
        appliedAt: studentTracking ? studentTracking.appliedAt : null,
        notes: studentTracking ? studentTracking.notes : null,
        applicationDetails: studentTracking ? studentTracking.applicationDetails : null,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Save an opportunity for the logged-in student
 * @route   POST /api/opportunities/:id/save
 * @access  Private (Student)
 */
export const saveOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);

    if (!opportunity) {
      return res.status(404).json({
        success: false,
        message: 'Opportunity not found',
      });
    }

    const studentOpp = await StudentOpportunity.findOneAndUpdate(
      { user: req.user._id, opportunity: req.params.id },
      {
        $setOnInsert: { savedAt: new Date() },
        $set: { status: 'Saved' },
      },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Opportunity saved successfully to your tracker',
      data: studentOpp,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update status of tracked opportunity (Saved -> Applied -> Closed)
 * @route   PUT /api/opportunities/:id/status
 * @access  Private (Student)
 */
export const updateOpportunityStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;

    const allowedStatuses = ['Saved', 'Applied', 'Closed'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${allowedStatuses.join(', ')}`,
      });
    }

    const opportunity = await Opportunity.findById(req.params.id);
    if (!opportunity) {
      return res.status(404).json({
        success: false,
        message: 'Opportunity not found',
      });
    }

    const updatePayload = { status };
    if (status === 'Applied') {
      updatePayload.appliedAt = new Date();
    }
    if (typeof notes === 'string') {
      updatePayload.notes = notes;
    }

    const studentOpp = await StudentOpportunity.findOneAndUpdate(
      { user: req.user._id, opportunity: req.params.id },
      { $set: updatePayload },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      message: `Opportunity status updated to "${status}"`,
      data: studentOpp,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit direct application for an opportunity
 * @route   POST /api/opportunities/:id/apply
 * @access  Private (Student)
 */
export const applyForOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);

    if (!opportunity) {
      return res.status(404).json({
        success: false,
        message: 'Opportunity not found',
      });
    }

    const {
      fullName,
      email,
      phone,
      github,
      linkedin,
      portfolio,
      resumeName,
      coverNote,
      mode = 'direct',
    } = req.body;

    const companyCode = (opportunity.company || 'JOB')
      .replace(/[^a-zA-Z0-9]/g, '')
      .slice(0, 8)
      .toUpperCase();
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const applicationRef = `APP-${companyCode}-${Date.now().toString().slice(-4)}${randomSuffix}`;

    const applicationDetails = {
      fullName: fullName || req.user.name,
      email: email || req.user.email,
      phone: phone || '',
      github: github || '',
      linkedin: linkedin || '',
      portfolio: portfolio || '',
      resumeName: resumeName || 'Candidate_Resume.pdf',
      coverNote: coverNote || '',
      applicationRef,
      mode,
      submittedAt: new Date(),
    };

    const studentOpp = await StudentOpportunity.findOneAndUpdate(
      { user: req.user._id, opportunity: req.params.id },
      {
        $set: {
          status: 'Applied',
          appliedAt: new Date(),
          notes: coverNote || 'Direct application submitted via SkillBridge Portal',
          applicationDetails,
        },
      },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      message: `Successfully applied to ${opportunity.title} at ${opportunity.company}!`,
      data: studentOpp,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all saved and applied opportunities for logged-in student
 * @route   GET /api/opportunities/my
 * @access  Private (Student)
 */
export const getMyOpportunities = async (req, res, next) => {
  try {
    const tracked = await StudentOpportunity.find({ user: req.user._id })
      .populate({
        path: 'opportunity',
        populate: [
          { path: 'career', select: 'title category' },
          { path: 'skills', select: 'name category' },
        ],
      })
      .sort({ updatedAt: -1 })
      .lean();

    // Group into summary counts
    const saved = [];
    const applied = [];
    const closed = [];

    for (const item of tracked) {
      if (!item.opportunity) continue;
      if (item.status === 'Saved') saved.push(item);
      else if (item.status === 'Applied') applied.push(item);
      else if (item.status === 'Closed') closed.push(item);
    }

    res.status(200).json({
      success: true,
      summary: {
        total: tracked.length,
        savedCount: saved.length,
        appliedCount: applied.length,
        closedCount: closed.length,
      },
      data: tracked,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove an opportunity from the student's saved list
 * @route   DELETE /api/opportunities/:id/save
 * @access  Private (Student)
 */
export const removeSavedOpportunity = async (req, res, next) => {
  try {
    const deleted = await StudentOpportunity.findOneAndDelete({
      user: req.user._id,
      opportunity: req.params.id,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Opportunity was not in your tracked list',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Opportunity removed from your tracker',
    });
  } catch (error) {
    next(error);
  }
};
