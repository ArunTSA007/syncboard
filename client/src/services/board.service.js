import api from '../api/axios.js';

export const getBoards = () => api.get('/boards');
export const getBoard = (id) => api.get(`/boards/${id}`);
export const createBoard = (data) => api.post('/boards', data);
export const updateBoard = (id, data) => api.put(`/boards/${id}`, data);
export const deleteBoard = (id) => api.delete(`/boards/${id}`);

// Member management
export const inviteMember = (boardId, email) =>
  api.post(`/boards/${boardId}/members`, { email });
export const removeMember = (boardId, memberId) =>
  api.delete(`/boards/${boardId}/members/${memberId}`);
