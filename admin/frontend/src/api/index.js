import axios from 'axios';

const ADMIN_API_BASE_URL = import.meta.env.VITE_ADMIN_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: ADMIN_API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.error || error.message || 'Something went wrong';
    console.error('API Error:', message);
    const wrappedError = new Error(message);
    wrappedError.status = error.response?.status;
    wrappedError.details = error.response?.data?.details;
    return Promise.reject(wrappedError);
  },
);

const buildAdminHeaders = (adminAccessKey) =>
  adminAccessKey
    ? { 'x-admin-key': adminAccessKey }
    : {};

export const adminApi = {
  getSession: (adminAccessKey) =>
    api.get('/session', {
      headers: buildAdminHeaders(adminAccessKey),
    }),

  getFeedbacks: (adminAccessKey, params = {}) =>
    api.get('/feedbacks', {
      params,
      headers: buildAdminHeaders(adminAccessKey),
    }),

  updateFeedback: (adminAccessKey, id, data) =>
    api.patch(`/feedbacks/${id}`, data, {
      headers: buildAdminHeaders(adminAccessKey),
    }),

  deleteFeedback: (adminAccessKey, id) =>
    api.delete(`/feedbacks/${id}`, {
      headers: buildAdminHeaders(adminAccessKey),
    }),

  deleteAttachment: (adminAccessKey, id) =>
    api.delete(`/attachments/${id}`, {
      headers: buildAdminHeaders(adminAccessKey),
    }),
};

export const uploadApi = {
  upload: (adminAccessKey, files, onProgress) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));

    return api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data', ...buildAdminHeaders(adminAccessKey) },
      onUploadProgress: (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress?.(progress);
      },
    });
  },
};

export const tagApi = {
  getAll: (adminAccessKey) =>
    api.get('/tags', {
      headers: buildAdminHeaders(adminAccessKey),
    }),
};

export default api;
