// // frontend/src/api/sellers.js
// import axios from 'axios';

// const BASE = '/api/sellers';

// export const registerSeller    = async (data)       => (await axios.post(`${BASE}/register`, data)).data;
// export const getSellerProfile  = async ()           => (await axios.get(`${BASE}/profile`)).data;
// export const updateSellerProfile = async (data)     => (await axios.put(`${BASE}/profile`, data)).data;
// export const getSellerDashboard = async ()          => (await axios.get(`${BASE}/dashboard`)).data;
// export const getSellerProducts = async ()           => (await axios.get(`${BASE}/products`)).data;
// export const addSellerProduct  = async (data)       => (await axios.post(`${BASE}/products`, data)).data;
// export const updateSellerProduct = async (id, data) => (await axios.put(`${BASE}/products/${id}`, data)).data;
// export const deleteSellerProduct = async (id)       => (await axios.delete(`${BASE}/products/${id}`)).data;
// export const getSellerOrders   = async ()           => (await axios.get(`${BASE}/orders`)).data;

// // Admin
// export const getAllSellers      = async (status)    => (await axios.get(`${BASE}/admin/all`, { params: { status } })).data;
// export const updateSellerStatus = async (id, status, rejectionReason) =>
//   (await axios.patch(`${BASE}/admin/${id}/status`, { status, rejectionReason })).data;

// frontend/src/api/sellers.js
import axios from 'axios';

const BASE = '/api/sellers';

const sellerApi = axios.create({ baseURL: '/api/sellers' });

sellerApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('apnaration_seller_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const registerSeller    = async (data)       => (await axios.post(`${BASE}/register`, data)).data;
export const getSellerProfile  = async ()           => (await sellerApi.get('/profile')).data;
export const updateSellerProfile = async (data)     => (await sellerApi.put('/profile', data)).data;
export const getSellerDashboard = async ()          => (await sellerApi.get('/dashboard')).data;
export const getSellerProducts = async ()           => (await sellerApi.get('/products')).data;
export const addSellerProduct  = async (data)       => (await sellerApi.post('/products', data)).data;
export const updateSellerProduct = async (id, data) => (await sellerApi.put(`/products/${id}`, data)).data;
export const deleteSellerProduct = async (id)       => (await sellerApi.delete(`/products/${id}`)).data;
export const getSellerOrders   = async ()           => (await sellerApi.get('/orders')).data;

// Admin
export const getAllSellers      = async (status)    => (await axios.get(`${BASE}/admin/all`, { params: { status } })).data;
export const updateSellerStatus = async (id, status, rejectionReason) =>
  (await axios.patch(`${BASE}/admin/${id}/status`, { status, rejectionReason })).data;