import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const DeliveryContext = createContext();
export const useDelivery = () => useContext(DeliveryContext);

export const DeliveryProvider = ({ children }) => {
  const [deliveryUser, setDeliveryUser] = useState(null);
  const [deliveryLoading, setDeliveryLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('delivery_token');
    const stored = localStorage.getItem('delivery_user');
    if (token && stored) {
      setDeliveryUser(JSON.parse(stored));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setDeliveryLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const res = await axios.post('/api/delivery/login', { email, password });
      const { token, deliveryBoy } = res.data;
      localStorage.setItem('delivery_token', token);
      localStorage.setItem('delivery_user', JSON.stringify(deliveryBoy));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setDeliveryUser(deliveryBoy);
      toast.success(`Welcome back, ${deliveryBoy.name}!`);
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  const logout = () => {
    localStorage.removeItem('delivery_token');
    localStorage.removeItem('delivery_user');
    delete axios.defaults.headers.common['Authorization'];
    setDeliveryUser(null);
    toast.success('Logged out successfully');
  };

  const updateProfile = async (data) => {
    try {
      const res = await axios.put('/api/delivery/profile', data);
      const deliveryBoy = res.data.deliveryBoy;
      localStorage.setItem('delivery_user', JSON.stringify(deliveryBoy));
      setDeliveryUser(deliveryBoy);
      toast.success('Profile updated');
      return { success: true, deliveryBoy };
    } catch (err) {
      const msg = err.response?.data?.message || 'Update failed';
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  return (
    <DeliveryContext.Provider value={{ deliveryUser, deliveryLoading, login, logout, updateProfile }}>
      {children}
    </DeliveryContext.Provider>
  );
};
