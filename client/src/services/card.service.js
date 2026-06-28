import api from '../api/axios.js';

export const createCard = (data) => api.post('/cards', data);
export const updateCard = (id, data) => api.put(`/cards/${id}`, data);
export const deleteCard = (id) => api.delete(`/cards/${id}`);
export const moveCard = (id, data) => api.put(`/cards/${id}/move`, data);
