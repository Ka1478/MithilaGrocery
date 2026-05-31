import axios from 'axios';

const BASE = '/api/delivery';

export const registerDeliveryBoy      = (data) => axios.post(`${BASE}/register`, data).then(r => r.data);
export const loginDeliveryBoy         = (data) => axios.post(`${BASE}/login`, data).then(r => r.data);
export const forgotDeliveryPassword   = (email) => axios.post(`${BASE}/forgot-password`, { email }).then(r => r.data);
export const resetDeliveryPassword    = (token, password) => axios.post(`${BASE}/reset-password/${token}`, { password }).then(r => r.data);
export const getDeliveryMe            = () => axios.get(`${BASE}/me`).then(r => r.data);
export const updateDeliveryProfile    = (data) => axios.put(`${BASE}/profile`, data).then(r => r.data);
export const changeDeliveryPassword   = (data) => axios.put(`${BASE}/change-password`, data).then(r => r.data);
export const toggleDeliveryOnline     = () => axios.patch(`${BASE}/toggle-online`).then(r => r.data);
export const updateDeliveryLocation   = (data) => axios.patch(`${BASE}/location`, data).then(r => r.data);
export const getDeliveryOrders        = () => axios.get(`${BASE}/orders`).then(r => r.data);
export const getDeliveryOrderHistory  = () => axios.get(`${BASE}/orders/history`).then(r => r.data);
export const acceptDeliveryOrder      = (id) => axios.patch(`${BASE}/orders/${id}/accept`).then(r => r.data);
export const updateDeliveryOrderStatus = (id, status) => axios.patch(`${BASE}/orders/${id}/status`, { status }).then(r => r.data);
export const getDeliveryEarnings      = () => axios.get(`${BASE}/earnings`).then(r => r.data);
export const getDeliveryStats         = () => axios.get(`${BASE}/stats`).then(r => r.data);
export const getDeliveryBoysAdmin     = (params) => axios.get(`${BASE}/admin/all`, { params }).then(r => r.data);
export const approveDeliveryBoy       = (id) => axios.patch(`${BASE}/admin/${id}/approve`).then(r => r.data);
export const rejectDeliveryBoy        = (id, reason) => axios.patch(`/api/delivery/admin/${id}/reject`, { rejectionReason: reason });
export const suspendDeliveryBoy       = (id) => axios.patch(`${BASE}/admin/${id}/suspend`).then(r => r.data);
export const assignDeliveryOrder      = (data) => axios.post(`${BASE}/admin/assign`, data).then(r => r.data);
export const getAvailableDeliveryBoys = () => axios.get(`${BASE}/admin/available`).then(r => r.data);
export const getAvailableOrders      = () => axios.get(`${BASE}/orders/available`).then(r => r.data);
export const acceptAvailableOrder    = (id) => axios.patch(`${BASE}/orders/${id}/accept-available`).then(r => r.data);
export const rejectDeliveryOrder     = (id) => axios.patch(`${BASE}/orders/${id}/reject`).then(r => r.data);
