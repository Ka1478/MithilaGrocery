import axios from 'axios';
export const getWishlist      = ()          => axios.get('/api/wishlist').then(r => r.data);
export const toggleWishlist   = (productId) => axios.post(`/api/wishlist/toggle/${productId}`).then(r => r.data);
export const removeFromWishlist = (productId) => axios.delete(`/api/wishlist/${productId}`).then(r => r.data);