import axios from 'axios';

function resolveApiBaseUrl(rawUrl) {
  if (!rawUrl) return '/api';
  const cleaned = String(rawUrl).trim().replace(/\/+$/, '');
  if (!cleaned) return '/api';
  return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
}

const API_BASE_URL = resolveApiBaseUrl(import.meta.env.VITE_API_URL);

export const TOKEN_STORAGE_KEY = 'kmc_crm_token';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401 && window.location.pathname.startsWith('/CRM') && !window.location.pathname.startsWith('/CRM/login')) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent('kmc:unauthorized'));
    }
    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED'
        ? 'Request timed out. Please check your connection and retry.'
        : 'Unable to reach the server. Please try again in a moment.');
    return Promise.reject({
      status,
      message,
      errors: error.response?.data?.errors || null,
      raw: error,
    });
  }
);
