import { request } from './apiClient';

export const skillApi = {
  // Fetch all available technical skills
  getSkills: async () => {
    const res = await request('/skills', { method: 'GET' });
    return res.data;
  },

  // Fetch single skill by ID
  getSkillById: async (id) => {
    const res = await request(`/skills/${id}`, { method: 'GET' });
    return res.data;
  },
};
