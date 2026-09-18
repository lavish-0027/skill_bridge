import { request } from './apiClient';

/**
 * Project API Client
 * Manages project browsing, personalized recommendations, and student progress updates.
 */
export const projectApi = {
  /**
   * Fetch all active projects with optional query filters.
   * @param {Object} params - { career, difficulty, skill, projectType }
   */
  getProjects: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const endpoint = query ? `/projects?${query}` : '/projects';
    const res = await request(endpoint, { method: 'GET' });
    return res.data;
  },

  /**
   * Fetch personalized project recommendations for the authenticated student.
   */
  getRecommendedProjects: async () => {
    const res = await request('/projects/recommended', { method: 'GET' });
    return res.data;
  },

  /**
   * Fetch a single project blueprint by ID.
   * @param {string} id - Project ObjectId
   */
  getProjectById: async (id) => {
    const res = await request(`/projects/${id}`, { method: 'GET' });
    return res.data;
  },

  /**
   * Update student progress on a project.
   * @param {string} projectId - Project ObjectId
   * @param {'Not Started' | 'In Progress' | 'Completed'} status
   * @param {string} githubRepoUrl - Optional GitHub repository URL
   * @param {string} notes - Optional student notes
   */
  updateProjectStatus: async (projectId, status, githubRepoUrl = '', notes = '') => {
    const res = await request(`/projects/${projectId}/status`, {
      method: 'PUT',
      data: { status, githubRepoUrl, notes },
    });
    return res.data;
  },
};

export default projectApi;
