import request from './apiClient';

export const aiApi = {
  /**
   * Send a message to AI Career Assistant
   * @param {string} message 
   * @param {string} [conversationId] 
   */
  sendMessage: async (message, conversationId = null) => {
    return request('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message, conversationId }),
    });
  },

  /**
   * Get all conversations for current student
   */
  getConversations: async () => {
    return request('/ai/conversations', {
      method: 'GET',
    });
  },

  /**
   * Get specific conversation messages and context
   * @param {string} id 
   */
  getConversation: async (id) => {
    return request(`/ai/conversations/${id}`, {
      method: 'GET',
    });
  },

  /**
   * Create a new blank conversation
   * @param {string} [title] 
   */
  createConversation: async (title = 'New Conversation') => {
    return request('/ai/conversations', {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
  },

  /**
   * Delete a conversation
   * @param {string} id 
   */
  deleteConversation: async (id) => {
    return request(`/ai/conversations/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Fetch current student learning telemetry context
   */
  getStudentContext: async () => {
    return request('/ai/context', {
      method: 'GET',
    });
  },
};

export default aiApi;
