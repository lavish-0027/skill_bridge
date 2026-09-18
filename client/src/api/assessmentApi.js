import apiClient from './apiClient';

/**
 * Assessment API Service
 * Handles career-specific questions, server-side answer submission, and results retrieval.
 */
export const assessmentApi = {
  /**
   * Fetch career-specific diagnostic questions for the authenticated student.
   * Correct answers and explanations are withheld by the backend until submission.
   */
  getQuestions: async () => {
    return await apiClient('/assessment/questions');
  },

  /**
   * Submit student answers for server-side evaluation.
   * @param {Array<{ questionId: string, selectedAnswer: string }>} answers
   */
  submitAssessment: async (answers) => {
    return await apiClient('/assessment/submit', {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
  },

  /**
   * Fetch the student's latest assessment result.
   */
  getLatestResult: async () => {
    return await apiClient('/assessment/results/latest');
  },

  /**
   * Fetch the student's historical assessment attempts.
   */
  getHistory: async () => {
    return await apiClient('/assessment/results');
  },
};

export default assessmentApi;
