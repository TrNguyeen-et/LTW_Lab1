import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5030/api' });

export const postsApi = {
  getAll: () => api.get('/posts').then(r => r.data),
  getById: id => api.get(`/posts/${id}`).then(r => r.data),
  create: data => api.post('/posts', data).then(r => r.data),
  update: (id, data) => api.put(`/posts/${id}`, data),
  remove: id => api.delete(`/posts/${id}`),
};
export const categoriesApi = {
  getAll: () => api.get('/categories').then(r => r.data),
  create: data => api.post('/categories', data).then(r => r.data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  remove: id => api.delete(`/categories/${id}`),
};
export const usersApi = {
  getAll: () => api.get('/users').then(r => r.data),
  create: data => api.post('/users', data).then(r => r.data),
  update: (id, data) => api.put(`/users/${id}`, data),
  remove: id => api.delete(`/users/${id}`),
};
export const commentsApi = {
  getAll: postId => api.get(`/posts/${postId}/comments`).then(r => r.data),
  create: (postId, data) => api.post(`/posts/${postId}/comments`, data).then(r => r.data),
  update: (postId, id, data) => api.put(`/posts/${postId}/comments/${id}`, data),
  remove: (postId, id) => api.delete(`/posts/${postId}/comments/${id}`),
};

export const authApi = {
  register: data => api.post('/auth/register', data).then(r => r.data),
  login: data => api.post('/auth/login', data).then(r => r.data),
  changePassword: data => api.put('/auth/change-password', data).then(r => r.data),
};

export default api;
