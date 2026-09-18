import { request } from './apiClient';

/**
 * Roadmap API Service
 * Handles fetching, generating, and updating progress for the personalized learning roadmap.
 */
export const roadmapApi = {
  /**
   * Fetch authenticated student's active roadmap.
   */
  getRoadmap: async () => {
    const res = await request('/roadmap', { method: 'GET' });
    return res.data;
  },

  /**
   * Generate or regenerate roadmap from latest assessment and career requirements.
   */
  generateRoadmap: async () => {
    const res = await request('/roadmap/generate', { method: 'POST' });
    return res.data;
  },

  /**
   * Update status of an individual learning topic in student's roadmap.
   * @param {string} topicId - Subdocument _id of the topic
   * @param {'Not Started' | 'In Progress' | 'Completed'} status
   */
  updateTopicStatus: async (topicId, status) => {
    const res = await request(`/roadmap/topic/${topicId}`, {
      method: 'PUT',
      data: { status },
    });
    return res.data;
  },
};

export default roadmapApi;
