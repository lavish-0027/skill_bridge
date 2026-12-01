import { request } from './apiClient';

/**
 * SkillBridge Machine Learning API Service
 * Connects frontend React components to Scikit-Learn ML models:
 * 1. Placement Probability Predictor (Random Forest & Logistic Regression)
 * 2. Semantic Resume NLP Matcher (TF-IDF & Cosine Similarity)
 * 3. Career Track Classifier (KNN & Multinomial Naive Bayes)
 */
export const mlApi = {
  /**
   * Fetch ML Service health and model status
   */
  getStatus: async () => {
    return request('/ml/status', { method: 'GET' });
  },

  /**
   * Predict Placement Probability using Random Forest & Logistic Regression
   * @param {Object} metrics - Optional override parameters for interactive What-If simulator
   */
  predictPlacement: async (metrics = {}) => {
    return request('/ml/placement-prediction', {
      method: 'POST',
      body: JSON.stringify(metrics),
    });
  },

  /**
   * Compare Resume and Job Description using TF-IDF & Cosine Similarity
   * @param {Object} payload - { resume_text, job_description }
   */
  matchResumeSemantic: async (payload = {}) => {
    return request('/ml/resume-semantic-match', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Classify student's technical background to find best career tracks
   * @param {Object} payload - { skills: string[], skill_scores: Record<string, number> }
   */
  classifyCareer: async (payload = {}) => {
    return request('/ml/career-classification', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

export default mlApi;

