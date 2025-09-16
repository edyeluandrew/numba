// NUMBA/frontend/src/services/api.js
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';
const ADMIN_API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/numba/qr/admin/api';

// Create axios instances
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const adminApi = axios.create({
  baseURL: ADMIN_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to admin requests
adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle admin auth errors
adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminData');
      window.location.href = '/numba/qr/admin/login';
    }
    return Promise.reject(error);
  }
);

// Customer APIs
export const menuAPI = {
  getAll: (params = {}) => api.get('/menu', { params }),
  getById: (id) => api.get(`/menu/${id}`),
  getCategories: () => api.get('/menu/categories'),
  getFeatured: () => api.get('/menu/featured'),
  search: (query) => api.get(`/menu?search=${encodeURIComponent(query)}`)
};

export const tableAPI = {
  getByNumber: (tableNumber) => api.get(`/tables/${tableNumber}`)
};

export const orderAPI = {
  create: (orderData) => api.post('/orders', orderData),
  getById: (id) => api.get(`/orders/${id}`),
  getByTable: (tableNumber) => api.get(`/orders/table/${tableNumber}`),
  updatePayment: (id, paymentData) => api.patch(`/orders/${id}/payment`, paymentData)
};

export const paymentAPI = {
  initiate: (paymentData) => api.post('/payment/initiate', paymentData),
  webhook: (provider, data) => api.post(`/payment/webhook/${provider}`, data)
};

// Admin APIs
export const authAPI = {
  login: (credentials) => api.post('/numba/qr/admin/auth/login', credentials)
};

export const adminMenuAPI = {
  getAll: () => adminApi.get('/menu'),
  create: (menuItem) => adminApi.post('/menu', menuItem),
  update: (id, menuItem) => adminApi.put(`/menu/${id}`, menuItem),
  delete: (id) => adminApi.delete(`/menu/${id}`),
  toggleAvailability: (id) => adminApi.patch(`/menu/${id}/toggle`)
};

export const adminOrderAPI = {
  getAll: (params = {}) => adminApi.get('/orders', { params }),
  updateStatus: (id, status) => adminApi.patch(`/orders/${id}/status`, { status }),
  getByStatus: (status) => adminApi.get(`/orders/status/${status}`)
};

export const adminTableAPI = {
  getAll: () => adminApi.get('/tables'),
  create: (table) => adminApi.post('/tables', table),
  update: (id, table) => adminApi.put(`/tables/${id}`, table),
  updateStatus: (id, status) => adminApi.patch(`/tables/${id}/status`, { status }),
  reset: (tableNumber) => adminApi.patch(`/tables/${tableNumber}/reset`)
};

export const adminAnalyticsAPI = {
  getDailySales: (date) => adminApi.get(`/analytics/daily?date=${date}`),
  getTableStatus: () => adminApi.get('/tables/status')
};

export const uploadAPI = {
  uploadImage: (formData) => adminApi.post('/upload/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteImage: (publicId) => adminApi.delete(`/upload/image/${encodeURIComponent(publicId)}`)
};