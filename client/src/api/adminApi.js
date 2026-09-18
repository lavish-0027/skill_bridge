import request from './apiClient';

export const adminApi = {
  // 1. Dashboard Overview
  getDashboardStats: async () => {
    return request('/admin/dashboard', { method: 'GET' });
  },

  // 2. User Management
  getUsers: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/users${query ? `?${query}` : ''}`, { method: 'GET' });
  },

  getUserById: async (id) => {
    return request(`/admin/users/${id}`, { method: 'GET' });
  },

  updateUserRole: async (id, role) => {
    return request(`/admin/users/${id}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
  },

  // 3. Career Management
  getCareers: async () => {
    return request('/admin/careers', { method: 'GET' });
  },

  createCareer: async (data) => {
    return request('/admin/careers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateCareer: async (id, data) => {
    return request(`/admin/careers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteCareer: async (id) => {
    return request(`/admin/careers/${id}`, { method: 'DELETE' });
  },

  // 4. Skill Management
  getSkills: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/skills${query ? `?${query}` : ''}`, { method: 'GET' });
  },

  createSkill: async (data) => {
    return request('/admin/skills', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateSkill: async (id, data) => {
    return request(`/admin/skills/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteSkill: async (id) => {
    return request(`/admin/skills/${id}`, { method: 'DELETE' });
  },

  // 5. Assessment Questions Management
  getQuestions: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/assessment-questions${query ? `?${query}` : ''}`, { method: 'GET' });
  },

  createQuestion: async (data) => {
    return request('/admin/assessment-questions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateQuestion: async (id, data) => {
    return request(`/admin/assessment-questions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteQuestion: async (id) => {
    return request(`/admin/assessment-questions/${id}`, { method: 'DELETE' });
  },

  // 6. Project Blueprints Management
  getProjects: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/projects${query ? `?${query}` : ''}`, { method: 'GET' });
  },

  createProject: async (data) => {
    return request('/admin/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateProject: async (id, data) => {
    return request(`/admin/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteProject: async (id) => {
    return request(`/admin/projects/${id}`, { method: 'DELETE' });
  },

  // 7. Opportunity Management
  getOpportunities: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/opportunities${query ? `?${query}` : ''}`, { method: 'GET' });
  },

  createOpportunity: async (data) => {
    return request('/admin/opportunities', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateOpportunity: async (id, data) => {
    return request(`/admin/opportunities/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteOpportunity: async (id) => {
    return request(`/admin/opportunities/${id}`, { method: 'DELETE' });
  },
};

export default adminApi;
