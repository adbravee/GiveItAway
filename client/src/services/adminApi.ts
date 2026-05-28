import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Axios instance for admin endpoints
type TokenResponse = { token: string };

const adminApi = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true
});

// Add request interceptor for logging
adminApi.interceptors.request.use(
  (config) => {
    console.log('Making request to:', config.url);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for logging
adminApi.interceptors.response.use(
  (response) => {
    console.log('Response received:', response.status);
    return response;
  },
  (error) => {
    console.error('Response error:', error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);

export const adminApiService = {
  login: (password: string) => adminApi.post<TokenResponse>('/admin/login', { password }),
  getUsers: () => adminApi.get('/admin/users'),
  getItems: () => adminApi.get('/admin/items'),
  getMessages: () => adminApi.get('/admin/messages'),
  createItem: (data: FormData) => adminApi.post('/admin/items', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateItemStatus: (id: string, status: string) => adminApi.put(`/admin/items/${id}/status`, { status }),
  deleteItem: (id: string) => adminApi.delete(`/admin/items/${id}`),
};

export default adminApi; 