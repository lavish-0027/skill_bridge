import Project from '../models/Project.js';
import StudentProject from '../models/StudentProject.js';
import { getRecommendedProjectsForStudent } from '../services/projectRecommendationService.js';

/**
 * @desc    Get all active capstone projects with optional filtering
 * @route   GET /api/projects
 * @access  Public
 */
export const getProjects = async (req, res, next) => {
  try {
    const { career, difficulty, skill, projectType } = req.query;

    const query = { status: 'Active' };

    if (career) query.career = career;
    if (difficulty && difficulty !== 'All') query.difficulty = difficulty;
    if (skill) query.skills = skill;
    if (projectType) query.projectType = projectType;

    const projects = await Project.find(query)
      .populate('career', 'title category')
      .populate('skills', 'name category')
      .sort({ difficulty: 1, estimatedHours: 1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get personalized project recommendations based on student's skill gaps
 * @route   GET /api/projects/recommended
 * @access  Private (Student)
 */
export const getRecommendedProjects = async (req, res, next) => {
  try {
    const recommendationPayload = await getRecommendedProjectsForStudent(req.user._id);

    res.status(200).json({
      success: true,
      data: recommendationPayload,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get detailed project blueprint by ID
 * @route   GET /api/projects/:id
 * @access  Public / Authenticated
 */
export const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('career', 'title category avgSalary demand')
      .populate('skills', 'name category description');

    if (!project) {
      res.status(404);
      throw new Error('Capstone project not found');
    }

    // Attach student progress if request is authenticated
    let studentProgress = {
      status: 'Not Started',
      startedAt: null,
      completedAt: null,
      githubRepoUrl: '',
      notes: '',
    };

    if (req.user) {
      const sp = await StudentProject.findOne({
        user: req.user._id,
        project: project._id,
      });

      if (sp) {
        studentProgress = {
          status: sp.status,
          startedAt: sp.startedAt,
          completedAt: sp.completedAt,
          githubRepoUrl: sp.githubRepoUrl || '',
          notes: sp.notes || '',
        };
      }
    }

    res.status(200).json({
      success: true,
      data: {
        project,
        studentProgress,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update student progress on an individual project
 * @route   PUT /api/projects/:projectId/status
 * @access  Private (Student)
 */
export const updateProjectStatus = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { status, githubRepoUrl, notes } = req.body;

    const validStatuses = ['Not Started', 'In Progress', 'Completed'];
    if (!status || !validStatuses.includes(status)) {
      res.status(400);
      throw new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }

    // 1. Verify project exists
    const project = await Project.findById(projectId);
    if (!project) {
      res.status(404);
      throw new Error('Project blueprint not found');
    }

    // 2. Prepare timestamp updates
    const updates = {
      status,
      githubRepoUrl: githubRepoUrl || '',
      notes: notes || '',
    };

    if (status === 'In Progress') {
      updates.startedAt = new Date();
    } else if (status === 'Completed') {
      updates.completedAt = new Date();
    } else if (status === 'Not Started') {
      updates.startedAt = null;
      updates.completedAt = null;
    }

    // 3. Upsert StudentProject
    const studentProject = await StudentProject.findOneAndUpdate(
      { user: req.user._id, project: projectId },
      { $set: updates },
      { upsert: true, returnDocument: 'after' }
    );

    res.status(200).json({
      success: true,
      message: `Project status updated to ${status}`,
      data: {
        projectId,
        status: studentProject.status,
        startedAt: studentProject.startedAt,
        completedAt: studentProject.completedAt,
        githubRepoUrl: studentProject.githubRepoUrl,
      },
    });
  } catch (error) {
    next(error);
  }
};
