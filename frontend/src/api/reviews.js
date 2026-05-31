// src/api/reviews.js
import axios from 'axios';

export const getReviews   = (productId) => axios.get(`/api/reviews/${productId}`).then(r => r.data);
export const addReview    = (data)       => axios.post('/api/reviews', data).then(r => r.data);
export const deleteReview = (id)         => axios.delete(`/api/reviews/${id}`).then(r => r.data);
