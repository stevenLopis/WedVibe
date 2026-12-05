import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const isAdminRoute = config.url?.startsWith('/admin');
  const token = isAdminRoute
    ? localStorage.getItem('wedvibe_admin_token') || localStorage.getItem('wedvibe_token')
    : localStorage.getItem('wedvibe_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      if (error.code === 'ECONNABORTED') {
        error.friendlyMessage = 'Request timed out while waiting for the WedVibe server.';
      } else {
        error.friendlyMessage =
          error.message && error.message !== 'Network Error'
            ? error.message
            : `Cannot connect to WedVibe backend at ${API_BASE_URL}. Please ensure the backend server is running on port 5000.`;
      }
    } else {
      error.friendlyMessage =
        error.response.data?.message ||
        `Server responded with status ${error.response.status}. Please try again.`;
    }
    return Promise.reject(error);
  }
);

export const getApiError = (err) =>
  err?.friendlyMessage || err?.response?.data?.message || err?.message || 'Something went wrong.';

export default api;
