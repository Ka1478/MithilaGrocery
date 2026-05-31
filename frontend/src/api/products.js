// src/api/products.js
import axios from 'axios';

const BASE = '/api/products';

export const getProducts = async (params = {}) => {
  const res = await axios.get(BASE, { params });
  return res.data;
};

export const searchProducts = async (query) => {
  const res = await axios.get(`${BASE}?search=${encodeURIComponent(query)}&limit=5`);
  return res.data;
};

export const getProductById = async (id) => {
  const res = await axios.get(`${BASE}/${id}`);
  return res.data;
};

export const createProduct = async (data) => {
  const res = await axios.post(BASE, data);
  return res.data;
};

export const updateProduct = async (id, data) => {
  const res = await axios.put(`${BASE}/${id}`, data);
  return res.data;
};

export const deleteProduct = async (id) => {
  const res = await axios.delete(`${BASE}/${id}`);
  return res.data;
};
