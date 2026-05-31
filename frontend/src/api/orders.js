// src/api/orders.js
import axios from 'axios';
const BASE = '/api/orders';

export const placeOrder = async (data) => (await axios.post(BASE, data)).data;
export const getOrders = async () => (await axios.get(BASE)).data;
export const getOrderById = async (orderId) => (await axios.get(`${BASE}/${orderId}`)).data;
// export const cancelOrder = async (orderId) => (await axios.patch(`${BASE}/${orderId}/cancel`)).data;
export const cancelOrder = async (orderId, reason) => (await axios.post(`${BASE}/${orderId}/cancel`, { reason })).data;
