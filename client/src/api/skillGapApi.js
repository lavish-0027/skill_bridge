import { request } from './apiClient';

/**
 * Skill Gap API Service
 * Fetches evaluated skill gaps, priority classifications, and career readiness scores.
 */
export const skillGapApi = {
  /**
   * Fetch diagnostic skill gap analysis for authenticated student.
   */
  getSkillGap: async () => {
    const res = await request('/skill-gap', { method: 'GET' });
    return res.data;
  },
};

export default skillGapApi;
