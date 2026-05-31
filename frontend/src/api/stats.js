// src/api/stats.js
import axios from 'axios';

export const getPublicStats = () => axios.get('/api/stats/public').then(r => r.data);
export const getAdminStats  = () => axios.get('/api/stats/admin').then(r => r.data);
