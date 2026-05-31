import axios from 'axios';
export const validateCoupon = (code, cartTotal) => axios.post('/api/coupons/validate', { code, cartTotal }).then(r => r.data);
export const getCoupons     = ()                 => axios.get('/api/coupons').then(r => r.data);
export const createCoupon   = (data)             => axios.post('/api/coupons', data).then(r => r.data);
export const updateCoupon   = (id, data)         => axios.put(`/api/coupons/${id}`, data).then(r => r.data);
export const deleteCoupon   = (id)               => axios.delete(`/api/coupons/${id}`).then(r => r.data);