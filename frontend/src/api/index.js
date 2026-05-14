import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.error || error.message || 'Something went wrong';
    console.error('API Error:', message);
    const wrappedError = new Error(message);
    wrappedError.status = error.response?.status;
    wrappedError.details = error.response?.data?.details;
    return Promise.reject(wrappedError);
  }
);

// ===== Feedback APIs =====

export const feedbackApi = {
  getAll: (params = {}) =>
    api.get('/feedbacks', { params }),

  getById: (id) =>
    api.get(`/feedbacks/${id}`),

  create: (data) =>
    api.post('/feedbacks', data),

  toggleHelpful: (id, sessionId) =>
    api.post(`/feedbacks/${id}/helpful`, { sessionId }),
};

// ===== Upload APIs =====

export const uploadApi = {
  upload: (files, onProgress) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));

    return api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress?.(progress);
      },
    });
  },

  delete: (id) =>
    api.delete(`/upload/${id}`),
};

// ===== Tag APIs =====

export const tagApi = {
  getAll: () =>
    api.get('/tags'),
};

export default api;
