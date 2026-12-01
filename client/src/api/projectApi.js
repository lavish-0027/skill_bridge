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
    return request(endpoint, { method: 'GET' });
  },

  /**
   * Fetch personalized project recommendations for the authenticated student.
   */
  getRecommendedProjects: async () => {
    return request('/projects/recommended', { method: 'GET' });
  },

  /**
   * Fetch a single project blueprint by ID.
   * @param {string} id - Project ObjectId
   */
  getProjectById: async (id) => {
    return request(`/projects/${id}`, { method: 'GET' });
  },

  /**
   * Update student progress on a project.
   * @param {string} projectId - Project ObjectId
   * @param {'Not Started' | 'In Progress' | 'Completed'} status
   * @param {string} githubRepoUrl - Optional GitHub repository URL
   * @param {string} notes - Optional student notes
   */
  updateProjectStatus: async (projectId, status, githubRepoUrl = '', notes = '') => {
    return request(`/projects/${projectId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, githubRepoUrl, notes }),
    });
  },
};

export default projectApi;
