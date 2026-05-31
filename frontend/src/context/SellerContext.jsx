// src/context/SellerContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const SellerContext = createContext();
export const useSeller = () => useContext(SellerContext);

export const SellerProvider = ({ children }) => {
  const [seller, setSeller] = useState(null);
  const [sellerLoading, setSellerLoading] = useState(true);

  useEffect(() => {
    const token  = localStorage.getItem('apnaration_seller_token');
    const stored = localStorage.getItem('apnaration_seller');
    if (token && stored) {
      setSeller(JSON.parse(stored));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setSellerLoading(false);
  }, []);

  const sellerLogin = async (email, password) => {
    try {
      const res = await axios.post('/api/seller/login', { email, password });
      const { token, seller: s } = res.data;
      localStorage.setItem('apnaration_seller_token', token);
      localStorage.setItem('apnaration_seller', JSON.stringify(s));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setSeller(s);
      toast.success(`Welcome back, ${s.shopName}! 🏪`);
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  const sellerLogout = () => {
    localStorage.removeItem('apnaration_seller_token');
    localStorage.removeItem('apnaration_seller');
    delete axios.defaults.headers.common['Authorization'];
    setSeller(null);
    toast.success('Logged out');
  };

  return (
    <SellerContext.Provider value={{ seller, sellerLoading, sellerLogin, sellerLogout }}>
      {children}
    </SellerContext.Provider>
  );
};
