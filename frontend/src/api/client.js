import axios from 'axios';

const api = axios.create({
  baseURL: '',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// --- Auth ---
export const authApi = {
  login: (email, password) => api.post('/api/v1/auth/login', { email, password }),
  register: (data) => api.post('/api/v1/auth/register', data),
};

// --- Dashboard ---
export const dashboardApi = {
  getStats: () => api.get('/api/v1/dashboard/stats'),
};

// --- Websites ---
export const websitesApi = {
  list: () => api.get('/api/v1/websites'),
  get: (id) => api.get(`/api/v1/websites/${id}`),
  create: (data) => api.post('/api/v1/websites', data),
  update: (id, data) => api.put(`/api/v1/websites/${id}`, data),
  delete: (id) => api.delete(`/api/v1/websites/${id}`),
  generate: (id) => api.post(`/api/v1/websites/${id}/generate`),
  regenerate: (id) => api.post(`/api/v1/websites/${id}/regenerate`),
};

// --- Templates ---
export const templatesApi = {
  list: () => api.get('/api/v1/templates'),
  get: (id) => api.get(`/api/v1/templates/${id}`),
  create: (data) => api.post('/api/v1/templates', data),
  update: (id, data) => api.put(`/api/v1/templates/${id}`, data),
  delete: (id) => api.delete(`/api/v1/templates/${id}`),
  activate: (id) => api.post(`/api/v1/templates/${id}/activate`),
  deactivate: (id) => api.post(`/api/v1/templates/${id}/deactivate`),
};

// --- Deployments ---
export const deploymentsApi = {
  list: () => api.get('/api/v1/deployments'),
  get: (id) => api.get(`/api/v1/deployments/${id}`),
  create: (data) => api.post('/api/v1/deployments', data),
  update: (id, data) => api.put(`/api/v1/deployments/${id}`, data),
  delete: (id) => api.delete(`/api/v1/deployments/${id}`),
  dnsCheck: (id) => api.get(`/api/v1/deployments/${id}/dns-check`),
};

// --- Users ---
export const usersApi = {
  list: () => api.get('/api/v1/users'),
  create: (data) => api.post('/api/v1/users', data),
  delete: (id) => api.delete(`/api/v1/users/${id}`),
};

// --- API Keys ---
export const apiKeysApi = {
  list: () => api.get('/api/v1/api-keys'),
  create: (data) => api.post('/api/v1/api-keys', data),
  delete: (id) => api.delete(`/api/v1/api-keys/${id}`),
};

// --- Logs ---
export const logsApi = {
  list: (params = {}) => api.get('/api/v1/logs', { params }),
};
