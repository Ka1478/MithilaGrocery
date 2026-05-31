// src/context/WishlistContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { toggleWishlist, getWishlist } from '../api/wishlist.js';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const WishlistContext = createContext();
export const useWishlist = () => useContext(WishlistContext);

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      getWishlist()
        .then(data => setWishlist(data.map(p => (p._id || p).toString())))
        .catch(() => {});
    } else {
      setWishlist([]);
    }
  }, [user]);

  const toggle = async (productId) => {
    if (!user) { toast.error('Please login to save items'); return; }
    try {
      const res = await toggleWishlist(productId);
      setWishlist(res.wishlist.map(id => id.toString()));
      if (res.action === 'added') toast.success('❤️ Added to wishlist!');
      else toast.success('Removed from wishlist');
    } catch {
      toast.error('Failed to update wishlist');
    }
  };

  const isWishlisted = (productId) =>
    wishlist.some(id => id.toString() === productId.toString());

  return (
    <WishlistContext.Provider value={{ wishlist, toggle, isWishlisted }}>
      {children}
    </WishlistContext.Provider>
  );
};