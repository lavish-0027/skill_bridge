import request from './apiClient';

export const opportunityApi = {
  /**
   * Get public or filtered opportunities
   * @param {Object} params 
   */
  getOpportunities: async (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '' && val !== 'All') {
        query.append(key, val);
      }
    });
    const qs = query.toString() ? `?${query.toString()}` : '';
    return request(`/opportunities${qs}`, { method: 'GET' });
  },

  /**
   * Get personalized recommendations for logged-in student
   */
  getRecommendedOpportunities: async () => {
    return request('/opportunities/recommended', { method: 'GET' });
  },

  /**
   * Get opportunity details by ID
   * @param {string} id 
   */
  getOpportunityById: async (id) => {
    return request(`/opportunities/${id}`, { method: 'GET' });
  },

  /**
   * Save an opportunity to student tracker
   * @param {string} id 
   */
  saveOpportunity: async (id) => {
    return request(`/opportunities/${id}/save`, { method: 'POST' });
  },

  /**
   * Update opportunity tracking status (Saved, Applied, Closed)
   * @param {string} id 
   * @param {string} status 
   * @param {string} notes 
   */
  updateOpportunityStatus: async (id, status, notes = '') => {
    return request(`/opportunities/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, notes }),
    });
  },

  /**
   * Submit direct application for an opportunity
   * @param {string} id 
   * @param {Object} applicationData 
   */
  applyForOpportunity: async (id, applicationData = {}) => {
    return request(`/opportunities/${id}/apply`, {
      method: 'POST',
      body: JSON.stringify(applicationData),
    });
  },

  /**
   * Get all saved and applied opportunities for logged-in student
   */
  getMyOpportunities: async () => {
    return request('/opportunities/my', { method: 'GET' });
  },

  /**
   * Remove opportunity from student tracker
   * @param {string} id 
   */
  removeSavedOpportunity: async (id) => {
    return request(`/opportunities/${id}/save`, { method: 'DELETE' });
  },
};

export default opportunityApi;
