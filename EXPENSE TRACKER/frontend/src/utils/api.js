import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Expense API calls
export const getExpenses = (filters = {}) => {
  const params = new URLSearchParams(filters);
  return api.get(`/expenses?${params}`);
};

export const getExpenseStats = () => {
  return api.get('/expenses/stats');
};

export const createExpense = (expenseData) => {
  return api.post('/expenses', expenseData);
};

export const updateExpense = (id, expenseData) => {
  return api.patch(`/expenses/${id}`, expenseData);
};

export const deleteExpense = (id) => {
  return api.delete(`/expenses/${id}`);
};

// Auth API calls
export const login = (credentials) => {
  return api.post('/auth/login', credentials);
};

export const register = (userData) => {
  return api.post('/auth/signup', userData);
};

export default api; 