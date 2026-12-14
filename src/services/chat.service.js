import api from './api';

export const ChatService = {
  getMyMessages() {
    return api.get('/chat/my-messages');
  },
  sendMessage(content) {
    return api.post('/chat/send', { content });
  },
  adminGetConversations() {
    return api.get('/chat/admin/conversations');
  },
  adminGetMessages(userId) {
    return api.get(`/chat/admin/conversations/${userId}`);
  },
  adminReply(userId, content) {
    return api.post(`/chat/admin/reply/${userId}`, { content });
  },
  adminToggleAi(userId) {
    return api.put(`/chat/admin/ai-toggle/${userId}`);
  }
};
