import { request } from './apiClient';

export const careerApi = {
  // Fetch all available career tracks with populated requiredSkills
  getCareers: async () => {
    const res = await request('/careers', { method: 'GET' });
    return res.data;
  },

  // Fetch single career track by ID
  getCareerById: async (id) => {
    const res = await request(`/careers/${id}`, { method: 'GET' });
    return res.data;
  },
};
