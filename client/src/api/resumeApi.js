import request from './apiClient';

export const resumeApi = {
  /**
   * Upload and analyze a PDF resume
   * @param {FormData} formData 
   */
  analyzeResume: async (formData) => {
    return request('/resumes/analyze', {
      method: 'POST',
      body: formData,
    });
  },

  /**
   * Get the logged-in student's latest resume analysis
   */
  getLatestAnalysis: async () => {
    return request('/resumes/latest', {
      method: 'GET',
    });
  },

  /**
   * Get past resume analysis history for logged-in student
   */
  getHistory: async () => {
    return request('/resumes/history', {
      method: 'GET',
    });
  },
};

export default resumeApi;
