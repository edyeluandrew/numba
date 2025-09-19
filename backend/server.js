import axios from 'axios';

// Use environment variables with fallbacks
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';
const ADMIN_API_BASE_URL = process.env.REACT_APP_ADMIN_API_BASE_URL || 'http://localhost:5000/numba/qr/admin/api';

// Debug logging
console.log('🔧 API Configuration:');
console.log('Customer API:', API_BASE_URL);
console.log('Admin API:', ADMIN_API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // 15 seconds
  withCredentials: true, // Important for CORS with credentials
});

const adminApi = axios.create({
  baseURL: ADMIN_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
  withCredentials: true,
});

// Add request interceptor for debugging
api.interceptors.request.use((config) => {
  console.log('Making API request to:', config.baseURL + config.url);
  return config;
});

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  console.log('Making Admin API request to:', config.baseURL + config.url);
  return config;
});

adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('Admin API Error:', error.response?.data || error.message);
    if (error.response?.status === 401) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminData');
      window.location.href = '/numba/qr/admin/login';
    }
    return Promise.reject(error);
  }
);

// Customer API endpoints
export const menuAPI = {
  getAll: (params = {}) => api.get('/menu', { params }),
  getById: (id) => api.get(`/menu/${id}`),
  getCategories: () => api.get('/menu/categories'),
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

// Admin API endpoints
export const authAPI = {
  login: (credentials) => adminApi.post('/auth/login', credentials) // Fixed path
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