import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Attach token from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('clt_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('clt_token');
      localStorage.removeItem('clt_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const register = (data) => api.post('/auth/register', data);
export const verifyEmail = (data) => api.post('/auth/verify-email', data);
export const resendOtp = (data) => api.post('/auth/resend-otp', data);
export const login = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');
export const changePin = (data) => api.put('/auth/change-pin', data);

// Transactions
export const sendMoney = (data) => api.post('/transactions/send-money', data);
export const cashOut = (data) => api.post('/transactions/cash-out', data);
export const cashIn = (data) => api.post('/transactions/cash-in', data);
export const getHistory = (params) => api.get('/transactions/history', { params });

// Savings
export const getSavings = () => api.get('/savings');
export const depositSavings = (data) => api.post('/savings/deposit', data);
export const withdrawSavings = (data) => api.post('/savings/withdraw', data);

// Users
export const searchUser = (email) => api.get(`/users/search?email=${encodeURIComponent(email)}`);
export const getAgents = () => api.get('/users/agents');

export default api;
