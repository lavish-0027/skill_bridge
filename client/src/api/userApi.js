import { request } from './apiClient';

export const userApi = {
  // Fetch current authenticated student profile with populated career and skills
  getProfile: async () => {
    const res = await request('/users/profile', { method: 'GET' });
    return res.user;
  },

  // Update student profile (targetCareer, skills, academic details)
  updateProfile: async (profileData) => {
    const res = await request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
    return res.user;
  },
};
