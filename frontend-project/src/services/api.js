/**
 * API Service — Centralized Axios instance for all backend calls
 */
import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Attach user ID header for auth on every request
api.interceptors.request.use(config => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (user?.id) config.headers['x-user-id'] = user.id;
  return config;
});

// ─── Users ───────────────────────────────────────────────────────────────────
export const loginUser    = (data) => api.post('/users/login', data);
export const registerUser = (data) => api.post('/users/register', data);

// ─── Cars ─────────────────────────────────────────────────────────────────────
export const getCars    = (search = '') => api.get(`/cars${search ? `?search=${search}` : ''}`);
export const createCar  = (data)        => api.post('/cars', data);
export const updateCar  = (id, data)    => api.put(`/cars/${id}`, data);
export const deleteCar  = (id)          => api.delete(`/cars/${id}`);

// ─── Parking Slots ────────────────────────────────────────────────────────────
export const getSlots    = (status = '') => api.get(`/slots${status ? `?status=${status}` : ''}`);
export const createSlot  = (data)        => api.post('/slots', data);
export const updateSlot  = (id, data)    => api.put(`/slots/${id}`, data);
export const deleteSlot  = (id)          => api.delete(`/slots/${id}`);

// ─── Parking Records ──────────────────────────────────────────────────────────
export const getRecords    = (status = '') => api.get(`/records${status ? `?status=${status}` : ''}`);
export const createRecord  = (data)        => api.post('/records', data);
export const exitRecord    = (id)          => api.put(`/records/${id}`, {});
export const editRecord    = (id, data)    => api.put(`/records/${id}/edit`, data);
export const deleteRecord  = (id)          => api.delete(`/records/${id}`);

// ─── Payments ─────────────────────────────────────────────────────────────────
export const getPayments    = ()     => api.get('/payments');
export const createPayment  = (data) => api.post('/payments', data);
export const getDailyReport = (date) => api.get(`/payments/report/daily?date=${date}`);

export default api;
