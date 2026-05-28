import axios from 'axios';
import { AuthResponse, Item, Message, User } from '../types';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const auth = {
  register: (data: { username: string; email: string; password: string; phoneNumber?: string }) =>
    api.post<AuthResponse>('/auth/register', data),
  
  login: (data: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', data),
  
  getProfile: () => api.get<User>('/auth/profile'),
  
  updateProfile: (data: FormData) =>
    api.put<User>('/auth/profile', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  
  getPublicKey: (userId: string) =>
    api.get<{ publicKey: string }>(`/auth/public-key/${userId}`),
};

// Items API
export const items = {
  create: (data: FormData) => api.post<Item>('/items', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  
  getAll: (params?: {
    category?: string;
    status?: string;
    isFree?: boolean;
    maxPrice?: number;
    minPrice?: number;
    sort?: string;
  }) => api.get<Item[]>('/items', { params }),
  
  getById: (id: string) => api.get<Item>(`/items/${id}`),
  
  updateStatus: (id: string, status: string) =>
    api.put<Item>(`/items/${id}/status`, { status }),
  
  deleteItem: (id: string) => api.delete(`/items/${id}`),
  
  searchByLocation: (params: {
    longitude: number;
    latitude: number;
    maxDistance?: number;
  }) => api.get<Item[]>('/items/search/location', { params }),
};

// Messages API
export const messages = {
  send: (data: {
    recipientId: string;
    content: string;
    itemId?: string;
  }) => api.post<Message>('/messages', data),
  
  getConversation: (userId: string) =>
    api.get<Message[]>(`/messages/conversation/${userId}`),
  
  markAsRead: (messageId: string) =>
    api.put<Message>(`/messages/${messageId}/read`),
  
  getUnreadCount: () =>
    api.get<{ unreadCount: number }>('/messages/unread/count'),
  
  deleteConversation: (userId: string) =>
    api.delete(`/messages/conversation/${userId}`),
};

export default api; 