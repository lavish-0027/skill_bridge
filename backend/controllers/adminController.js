import User from '../models/User.js';
import Career from '../models/Career.js';
import Skill from '../models/Skill.js';
import AssessmentQuestion from '../models/AssessmentQuestion.js';
import Project from '../models/Project.js';
import Opportunity from '../models/Opportunity.js';
import StudentProject from '../models/StudentProject.js';
import StudentOpportunity from '../models/StudentOpportunity.js';

// ==========================================
// 1. DASHBOARD OVERVIEW & ANALYTICS
// ==========================================

/**
 * @desc    Get platform-wide statistics and recent activity
 * @route   GET /api/admin/dashboard
 * @access  Private (Admin)
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalStudents,
      totalAdmins,
      totalCareers,
      totalSkills,
      totalQuestions,
      totalProjects,
      totalOpportunities,
      recentUsers,
      recentOpportunities,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'admin' }),
      Career.countDocuments(),
      Skill.countDocuments(),
      AssessmentQuestion.countDocuments(),
      Project.countDocuments(),
      Opportunity.countDocuments(),
      User.find()
        .select('-password')
        .populate('targetCareer', 'title')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Opportunity.find()
        .populate('career', 'title')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalStudents,
        totalAdmins,
        totalCareers,
        totalSkills,
        totalAssessmentQuestions: totalQuestions,
        totalProjects,
        totalOpportunities,
        recentUsers,
        recentOpportunities,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 2. USER MANAGEMENT
// ==========================================

/**
 * @desc    Get all users with search, filtering, and pagination
 * @route   GET /api/admin/users
 * @access  Private (Admin)
 */
export const getUsers = async (req, res, next) => {
  try {
    const { search, role, career, page = 1, limit = 10 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { college: { $regex: search, $options: 'i' } },
      ];
    }

    if (role && (role === 'student' || role === 'admin')) {
      query.role = role;
    }

    if (career) {
      query.targetCareer = career;
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const [totalUsers, users] = await Promise.all([
      User.countDocuments(query),
      User.find(query)
        .select('-password')
        .populate('targetCareer', 'title category')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
    ]);

    res.status(200).json({
      success: true,
      count: users.length,
      totalUsers,
      totalPages: Math.ceil(totalUsers / limitNum),
      currentPage: pageNum,
      users,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get detailed user profile by ID
 * @route   GET /api/admin/users/:id
 * @access  Private (Admin)
 */
export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('targetCareer')
      .populate('skills.skill')
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.',
      });
    }

    // Also fetch user's tracked projects and opportunities count
    const [projectCount, opportunityCount] = await Promise.all([
      StudentProject.countDocuments({ user: user._id }),
      StudentOpportunity.countDocuments({ user: user._id }),
    ]);

    res.status(200).json({
      success: true,
      user: {
        ...user,
        stats: {
          trackedProjects: projectCount,
          trackedOpportunities: opportunityCount,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Change a user's role (student <-> admin)
 * @route   PUT /api/admin/users/:id/role
 * @access  Private (Admin)
 */
export const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!role || !['student', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role specified. Role must be either 'student' or 'admin'.",
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    // Safety: Prevent removing the last admin account
    if (user.role === 'admin' && role === 'student') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: 'Operation denied: Cannot demote the final administrator account on SkillBridge.',
        });
      }
    }

    user.role = role;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User role updated to '${role}' successfully.`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 3. CAREER MANAGEMENT
// ==========================================

/**
 * @desc    Get all careers with populated required skills
 * @route   GET /api/admin/careers
 * @access  Private (Admin)
 */
export const getCareers = async (req, res, next) => {
  try {
    const careers = await Career.find()
      .populate('requiredSkills', 'name category')
      .sort({ title: 1 })
      .lean();

    res.status(200).json({
      success: true,
      count: careers.length,
      careers,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new career track
 * @route   POST /api/admin/careers
 * @access  Private (Admin)
 */
export const createCareer = async (req, res, next) => {
  try {
    const {
      title,
      category,
      description,
      demand,
      avgSalary,
      experienceLevel,
      requiredSkills,
      coreResponsibilities,
    } = req.body;

    if (!title || !category || !description) {
      return res.status(400).json({
        success: false,
        message: 'Career title, category, and description are required.',
      });
    }

    const existing = await Career.findOne({ title: { $regex: `^${title.trim()}$`, $options: 'i' } });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Career track '${title}' already exists.`,
      });
    }

    const career = await Career.create({
      title: title.trim(),
      category: category.trim(),
      description: description.trim(),
      demand: demand || 'High Demand',
      avgSalary: avgSalary || '₹5 - 10 LPA',
      experienceLevel: experienceLevel || 'Entry / Fresher',
      requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : [],
      coreResponsibilities: Array.isArray(coreResponsibilities)
        ? coreResponsibilities.filter(Boolean)
        : [],
    });

    const populatedCareer = await Career.findById(career._id).populate('requiredSkills', 'name category');

    res.status(201).json({
      success: true,
      message: 'Career track created successfully.',
      career: populatedCareer,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing career track
 * @route   PUT /api/admin/careers/:id
 * @access  Private (Admin)
 */
export const updateCareer = async (req, res, next) => {
  try {
    const career = await Career.findById(req.params.id);
    if (!career) {
      return res.status(404).json({
        success: false,
        message: 'Career track not found.',
      });
    }

    if (req.body.title && req.body.title.trim().toLowerCase() !== career.title.toLowerCase()) {
      const existing = await Career.findOne({
        title: { $regex: `^${req.body.title.trim()}$`, $options: 'i' },
        _id: { $ne: career._id },
      });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: `Another career track named '${req.body.title}' already exists.`,
        });
      }
    }

    const {
      title,
      category,
      description,
      demand,
      avgSalary,
      experienceLevel,
      requiredSkills,
      coreResponsibilities,
    } = req.body;

    if (title) career.title = title.trim();
    if (category) career.category = category.trim();
    if (description) career.description = description.trim();
    if (demand) career.demand = demand;
    if (avgSalary) career.avgSalary = avgSalary;
    if (experienceLevel) career.experienceLevel = experienceLevel;
    if (Array.isArray(requiredSkills)) career.requiredSkills = requiredSkills;
    if (Array.isArray(coreResponsibilities)) {
      career.coreResponsibilities = coreResponsibilities.filter(Boolean);
    }

    await career.save();
    const updated = await Career.findById(career._id).populate('requiredSkills', 'name category');

    res.status(200).json({
      success: true,
      message: 'Career track updated successfully.',
      career: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a career track with dependency checking
 * @route   DELETE /api/admin/careers/:id
 * @access  Private (Admin)
 */
export const deleteCareer = async (req, res, next) => {
  try {
    const career = await Career.findById(req.params.id);
    if (!career) {
      return res.status(404).json({
        success: false,
        message: 'Career track not found.',
      });
    }

    // Check if students have selected this career
    const userCount = await User.countDocuments({ targetCareer: career._id });
    if (userCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete career: Currently selected as the target career by ${userCount} student(s). Reassign students before deleting.`,
      });
    }

    // Check if projects reference this career
    const projectCount = await Project.countDocuments({ career: career._id });
    if (projectCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete career: Referenced by ${projectCount} project blueprint(s).`,
      });
    }

    await Career.findByIdAndDelete(career._id);

    res.status(200).json({
      success: true,
      message: `Career track '${career.title}' deleted successfully.`,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 4. SKILL MANAGEMENT
// ==========================================

/**
 * @desc    Get all technical skills with optional category filtering
 * @route   GET /api/admin/skills
 * @access  Private (Admin)
 */
export const getSkills = async (req, res, next) => {
  try {
    const { category } = req.query;
    const filter = category ? { category } : {};
    const skills = await Skill.find(filter).sort({ name: 1 }).lean();

    res.status(200).json({
      success: true,
      count: skills.length,
      skills,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new technical skill
 * @route   POST /api/admin/skills
 * @access  Private (Admin)
 */
export const createSkill = async (req, res, next) => {
  try {
    const { name, category, description, demand } = req.body;

    if (!name || !category) {
      return res.status(400).json({
        success: false,
        message: 'Skill name and category are required.',
      });
    }

    const existing = await Skill.findOne({ name: { $regex: `^${name.trim()}$`, $options: 'i' } });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Skill '${name}' already exists.`,
      });
    }

    const skill = await Skill.create({
      name: name.trim(),
      category: category.trim(),
      description: (description || '').trim(),
      demand: demand || 'High',
    });

    res.status(201).json({
      success: true,
      message: 'Skill created successfully.',
      skill,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing skill
 * @route   PUT /api/admin/skills/:id
 * @access  Private (Admin)
 */
export const updateSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id);
    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found.',
      });
    }

    if (req.body.name && req.body.name.trim().toLowerCase() !== skill.name.toLowerCase()) {
      const existing = await Skill.findOne({
        name: { $regex: `^${req.body.name.trim()}$`, $options: 'i' },
        _id: { $ne: skill._id },
      });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: `Another skill named '${req.body.name}' already exists.`,
        });
      }
    }

    const { name, category, description, demand } = req.body;
    if (name) skill.name = name.trim();
    if (category) skill.category = category.trim();
    if (description !== undefined) skill.description = description.trim();
    if (demand) skill.demand = demand;

    await skill.save();

    res.status(200).json({
      success: true,
      message: 'Skill updated successfully.',
      skill,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a skill with comprehensive dependency checks
 * @route   DELETE /api/admin/skills/:id
 * @access  Private (Admin)
 */
export const deleteSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id);
    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found.',
      });
    }

    // Cross-collection dependency checks
    const [careerRefs, userRefs, questionRefs, projectRefs] = await Promise.all([
      Career.countDocuments({ requiredSkills: skill._id }),
      User.countDocuments({ 'skills.skill': skill._id }),
      AssessmentQuestion.countDocuments({ skill: skill._id }),
      Project.countDocuments({ skills: skill._id }),
    ]);

    if (careerRefs > 0 || userRefs > 0 || questionRefs > 0 || projectRefs > 0) {
      const details = [];
      if (careerRefs > 0) details.push(`${careerRefs} career track(s)`);
      if (userRefs > 0) details.push(`${userRefs} student profile(s)`);
      if (questionRefs > 0) details.push(`${questionRefs} assessment question(s)`);
      if (projectRefs > 0) details.push(`${projectRefs} project blueprint(s)`);

      return res.status(400).json({
        success: false,
        message: `Unable to delete skill '${skill.name}': It is currently referenced by ${details.join(', ')}.`,
      });
    }

    await Skill.findByIdAndDelete(skill._id);

    res.status(200).json({
      success: true,
      message: `Skill '${skill.name}' deleted successfully.`,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 5. ASSESSMENT QUESTIONS MANAGEMENT
// ==========================================

/**
 * @desc    Get all assessment questions with filters and populated references
 * @route   GET /api/admin/assessment-questions
 * @access  Private (Admin)
 */
export const getQuestions = async (req, res, next) => {
  try {
    const { career, skill, difficulty, search } = req.query;
    const filter = {};

    if (career) filter.career = career;
    if (skill) filter.skill = skill;
    if (difficulty) filter.difficulty = difficulty;
    if (search) filter.question = { $regex: search, $options: 'i' };

    const questions = await AssessmentQuestion.find(filter)
      .populate('career', 'title category')
      .populate('skill', 'name category')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: questions.length,
      questions,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create an assessment question
 * @route   POST /api/admin/assessment-questions
 * @access  Private (Admin)
 */
export const createQuestion = async (req, res, next) => {
  try {
    const { question, career, skill, options, correctAnswer, difficulty, explanation } = req.body;

    if (!question || !career || !skill || !options || !correctAnswer) {
      return res.status(400).json({
        success: false,
        message: 'Question text, career, skill, options, and correctAnswer are required.',
      });
    }

    if (!Array.isArray(options) || options.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'A question must contain at least 2 distinct options.',
      });
    }

    const cleanOptions = options.map((opt) => String(opt).trim()).filter(Boolean);
    const cleanCorrect = String(correctAnswer).trim();

    if (!cleanOptions.includes(cleanCorrect)) {
      return res.status(400).json({
        success: false,
        message: 'The designated correctAnswer must exactly match one of the provided options.',
      });
    }

    const [careerExists, skillExists] = await Promise.all([
      Career.findById(career),
      Skill.findById(skill),
    ]);

    if (!careerExists) {
      return res.status(404).json({ success: false, message: 'Referenced career track does not exist.' });
    }
    if (!skillExists) {
      return res.status(404).json({ success: false, message: 'Referenced skill does not exist.' });
    }

    const newQuestion = await AssessmentQuestion.create({
      question: question.trim(),
      career,
      skill,
      options: cleanOptions,
      correctAnswer: cleanCorrect,
      difficulty: difficulty || 'Medium',
      explanation: (explanation || '').trim(),
    });

    const populated = await AssessmentQuestion.findById(newQuestion._id)
      .populate('career', 'title')
      .populate('skill', 'name');

    res.status(201).json({
      success: true,
      message: 'Assessment question created successfully.',
      question: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an assessment question
 * @route   PUT /api/admin/assessment-questions/:id
 * @access  Private (Admin)
 */
export const updateQuestion = async (req, res, next) => {
  try {
    const q = await AssessmentQuestion.findById(req.params.id);
    if (!q) {
      return res.status(404).json({
        success: false,
        message: 'Assessment question not found.',
      });
    }

    const { question, career, skill, options, correctAnswer, difficulty, explanation } = req.body;

    if (question) q.question = question.trim();
    if (career) q.career = career;
    if (skill) q.skill = skill;
    if (difficulty) q.difficulty = difficulty;
    if (explanation !== undefined) q.explanation = explanation.trim();

    if (Array.isArray(options)) {
      const cleanOptions = options.map((opt) => String(opt).trim()).filter(Boolean);
      if (cleanOptions.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'A question must contain at least 2 options.',
        });
      }
      q.options = cleanOptions;
    }

    if (correctAnswer !== undefined) {
      const cleanCorrect = String(correctAnswer).trim();
      if (!q.options.includes(cleanCorrect)) {
        return res.status(400).json({
          success: false,
          message: 'The designated correctAnswer must match one of the question options.',
        });
      }
      q.correctAnswer = cleanCorrect;
    }

    await q.save();
    const updated = await AssessmentQuestion.findById(q._id)
      .populate('career', 'title')
      .populate('skill', 'name');

    res.status(200).json({
      success: true,
      message: 'Assessment question updated successfully.',
      question: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an assessment question
 * @route   DELETE /api/admin/assessment-questions/:id
 * @access  Private (Admin)
 */
export const deleteQuestion = async (req, res, next) => {
  try {
    const question = await AssessmentQuestion.findByIdAndDelete(req.params.id);
    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Assessment question not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Assessment question deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 6. PROJECT BLUEPRINT MANAGEMENT
// ==========================================

/**
 * @desc    Get all project blueprints
 * @route   GET /api/admin/projects
 * @access  Private (Admin)
 */
export const getProjects = async (req, res, next) => {
  try {
    const { career, difficulty, projectType } = req.query;
    const filter = {};
    if (career) filter.career = career;
    if (difficulty) filter.difficulty = difficulty;
    if (projectType) filter.projectType = projectType;

    const projects = await Project.find(filter)
      .populate('career', 'title category')
      .populate('skills', 'name category')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new project blueprint
 * @route   POST /api/admin/projects
 * @access  Private (Admin)
 */
export const createProject = async (req, res, next) => {
  try {
    const {
      title,
      description,
      career,
      skills,
      difficulty,
      estimatedHours,
      projectType,
      features,
      technologies,
      githubRequired,
    } = req.body;

    if (!title || !description || !career || !skills || skills.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Project title, description, target career, and at least one skill are required.',
      });
    }

    const project = await Project.create({
      title: title.trim(),
      description: description.trim(),
      career,
      skills: Array.isArray(skills) ? skills : [],
      difficulty: difficulty || 'Intermediate',
      estimatedHours: estimatedHours || 20,
      projectType: projectType || 'Full Stack',
      features: Array.isArray(features) ? features.filter(Boolean) : [],
      technologies: Array.isArray(technologies) ? technologies.filter(Boolean) : [],
      githubRequired: githubRequired !== undefined ? githubRequired : true,
    });

    const populated = await Project.findById(project._id)
      .populate('career', 'title')
      .populate('skills', 'name');

    res.status(201).json({
      success: true,
      message: 'Project blueprint created successfully.',
      project: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a project blueprint
 * @route   PUT /api/admin/projects/:id
 * @access  Private (Admin)
 */
export const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project blueprint not found.',
      });
    }

    const {
      title,
      description,
      career,
      skills,
      difficulty,
      estimatedHours,
      projectType,
      features,
      technologies,
      githubRequired,
    } = req.body;

    if (title) project.title = title.trim();
    if (description) project.description = description.trim();
    if (career) project.career = career;
    if (Array.isArray(skills)) project.skills = skills;
    if (difficulty) project.difficulty = difficulty;
    if (estimatedHours) project.estimatedHours = estimatedHours;
    if (projectType) project.projectType = projectType;
    if (Array.isArray(features)) project.features = features.filter(Boolean);
    if (Array.isArray(technologies)) project.technologies = technologies.filter(Boolean);
    if (githubRequired !== undefined) project.githubRequired = githubRequired;

    await project.save();
    const updated = await Project.findById(project._id)
      .populate('career', 'title')
      .populate('skills', 'name');

    res.status(200).json({
      success: true,
      message: 'Project blueprint updated successfully.',
      project: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a project blueprint
 * @route   DELETE /api/admin/projects/:id
 * @access  Private (Admin)
 */
export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project blueprint not found.',
      });
    }

    // Clean up student tracking records referencing this project
    await StudentProject.deleteMany({ project: project._id });
    await Project.findByIdAndDelete(project._id);

    res.status(200).json({
      success: true,
      message: `Project blueprint '${project.title}' deleted successfully.`,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 7. OPPORTUNITY MANAGEMENT
// ==========================================

/**
 * @desc    Get all opportunities
 * @route   GET /api/admin/opportunities
 * @access  Private (Admin)
 */
export const getOpportunities = async (req, res, next) => {
  try {
    const { career, type, mode, status, search } = req.query;
    const filter = {};
    if (career) filter.career = career;
    if (type) filter.type = type;
    if (mode) filter.mode = mode;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
      ];
    }

    const opportunities = await Opportunity.find(filter)
      .populate('career', 'title category')
      .populate('skills', 'name category')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: opportunities.length,
      opportunities,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new internship/job opportunity
 * @route   POST /api/admin/opportunities
 * @access  Private (Admin)
 */
export const createOpportunity = async (req, res, next) => {
  try {
    const {
      title,
      company,
      description,
      type,
      career,
      skills,
      location,
      mode,
      eligibility,
      stipend,
      salary,
      applicationUrl,
      deadline,
      source,
      technologies,
      experienceLevel,
      status,
    } = req.body;

    if (!title || !company || !description || !career || !applicationUrl) {
      return res.status(400).json({
        success: false,
        message: 'Title, company, description, target career, and application URL are required.',
      });
    }

    const opportunity = await Opportunity.create({
      title: title.trim(),
      company: company.trim(),
      description: description.trim(),
      type: type || 'Internship',
      career,
      skills: Array.isArray(skills) ? skills : [],
      location: (location || 'Remote').trim(),
      mode: mode || 'Remote',
      eligibility: (eligibility || 'B.Tech / BCA / MCA / B.Sc').trim(),
      stipend: (stipend || '').trim(),
      salary: (salary || '').trim(),
      applicationUrl: applicationUrl.trim(),
      deadline: deadline || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      source: source || 'Campus Placement Drive',
      technologies: Array.isArray(technologies) ? technologies.filter(Boolean) : [],
      experienceLevel: experienceLevel || 'Entry Level',
      status: status || 'Active',
    });

    const populated = await Opportunity.findById(opportunity._id)
      .populate('career', 'title')
      .populate('skills', 'name');

    res.status(201).json({
      success: true,
      message: 'Placement opportunity created successfully.',
      opportunity: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an opportunity
 * @route   PUT /api/admin/opportunities/:id
 * @access  Private (Admin)
 */
export const updateOpportunity = async (req, res, next) => {
  try {
    const opp = await Opportunity.findById(req.params.id);
    if (!opp) {
      return res.status(404).json({
        success: false,
        message: 'Opportunity not found.',
      });
    }

    const {
      title,
      company,
      description,
      type,
      career,
      skills,
      location,
      mode,
      eligibility,
      stipend,
      salary,
      applicationUrl,
      deadline,
      source,
      technologies,
      experienceLevel,
      status,
    } = req.body;

    if (title) opp.title = title.trim();
    if (company) opp.company = company.trim();
    if (description) opp.description = description.trim();
    if (type) opp.type = type;
    if (career) opp.career = career;
    if (Array.isArray(skills)) opp.skills = skills;
    if (location) opp.location = location.trim();
    if (mode) opp.mode = mode;
    if (eligibility) opp.eligibility = eligibility.trim();
    if (stipend !== undefined) opp.stipend = stipend.trim();
    if (salary !== undefined) opp.salary = salary.trim();
    if (applicationUrl) opp.applicationUrl = applicationUrl.trim();
    if (deadline) opp.deadline = deadline;
    if (source) opp.source = source;
    if (Array.isArray(technologies)) opp.technologies = technologies.filter(Boolean);
    if (experienceLevel) opp.experienceLevel = experienceLevel;
    if (status) opp.status = status;

    await opp.save();
    const updated = await Opportunity.findById(opp._id)
      .populate('career', 'title')
      .populate('skills', 'name');

    res.status(200).json({
      success: true,
      message: 'Placement opportunity updated successfully.',
      opportunity: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an opportunity
 * @route   DELETE /api/admin/opportunities/:id
 * @access  Private (Admin)
 */
export const deleteOpportunity = async (req, res, next) => {
  try {
    const opp = await Opportunity.findById(req.params.id);
    if (!opp) {
      return res.status(404).json({
        success: false,
        message: 'Opportunity not found.',
      });
    }

    // Cascade delete student tracking records
    await StudentOpportunity.deleteMany({ opportunity: opp._id });
    await Opportunity.findByIdAndDelete(opp._id);

    res.status(200).json({
      success: true,
      message: `Opportunity '${opp.title}' deleted successfully.`,
    });
  } catch (error) {
    next(error);
  }
};
