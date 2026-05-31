// src/api/seller.js
import axios from 'axios';

const BASE = '/api/seller';

const sellerApi = axios.create({ baseURL: '/api/seller' });

sellerApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('apnaration_seller_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// // Auth
// export const registerSeller = (data) => axios.post(`${BASE}/register`, data).then(r => r.data);
// export const loginSeller    = (data) => axios.post(`${BASE}/login`, data).then(r => r.data);
// export const getSellerMe    = ()     => axios.get(`${BASE}/me`).then(r => r.data);

// // Dashboard
// // export const getSellerDashboard = () => axios.get(`${BASE}/dashboard`).then(r => r.data);
// export const getSellerDashboard = () => sellerApi.get('/dashboard').then(r => r.data);

// // Products
// export const getSellerProducts    = ()         => axios.get(`${BASE}/products`).then(r => r.data);
// export const createSellerProduct  = (data)     => axios.post(`${BASE}/products`, data).then(r => r.data);
// export const updateSellerProduct  = (id, data) => axios.put(`${BASE}/products/${id}`, data).then(r => r.data);
// export const deleteSellerProduct  = (id)       => axios.delete(`${BASE}/products/${id}`).then(r => r.data);

// // Orders
// export const getSellerOrders = () => axios.get(`${BASE}/orders`).then(r => r.data);

// // Profile
// export const updateSellerProfile = (data) => axios.put(`${BASE}/profile`, data).then(r => r.data);

// // Admin
// export const getAllSellers    = (status) => axios.get(`${BASE}/admin/all`, { params: { status } }).then(r => r.data);
// export const approveSeller    = (id)     => axios.patch(`${BASE}/admin/${id}/approve`).then(r => r.data);
// export const rejectSeller     = (id, reason) => axios.patch(`${BASE}/admin/${id}/reject`, { reason }).then(r => r.data);
// export const suspendSeller    = (id)     => axios.patch(`${BASE}/admin/${id}/suspend`).then(r => r.data);

// Auth
export const registerSeller = (data) => axios.post(`${BASE}/register`, data).then(r => r.data);
export const loginSeller    = (data) => axios.post(`${BASE}/login`, data).then(r => r.data);
export const getSellerMe    = ()     => sellerApi.get('/me').then(r => r.data);

// Dashboard
export const getSellerDashboard = () => sellerApi.get('/dashboard').then(r => r.data);

// Products
export const getSellerProducts    = ()         => sellerApi.get('/products').then(r => r.data);
export const createSellerProduct  = (data)     => sellerApi.post('/products', data).then(r => r.data);
export const updateSellerProduct  = (id, data) => sellerApi.put(`/products/${id}`, data).then(r => r.data);
export const deleteSellerProduct  = (id)       => sellerApi.delete(`/products/${id}`).then(r => r.data);

// Orders
export const getSellerOrders = () => sellerApi.get('/orders').then(r => r.data);

// Profile
export const updateSellerProfile = (data) => sellerApi.put('/profile', data).then(r => r.data);

// Admin (leave as-is, these may need admin tokens)
export const getAllSellers    = (status) => axios.get(`${BASE}/admin/all`, { params: { status } }).then(r => r.data);
export const approveSeller    = (id)     => axios.patch(`${BASE}/admin/${id}/approve`).then(r => r.data);
export const rejectSeller     = (id, reason) => axios.patch(`${BASE}/admin/${id}/reject`, { reason }).then(r => r.data);
export const suspendSeller    = (id)     => axios.patch(`${BASE}/admin/${id}/suspend`).then(r => r.data);