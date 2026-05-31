import React from 'react';
import { Navigate } from 'react-router-dom';
import { useDelivery } from '../context/DeliveryContext';

const DeliveryRoute = ({ children }) => {
  const { deliveryUser, deliveryLoading } = useDelivery();

  if (deliveryLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!deliveryUser) return <Navigate to="/delivery/login" replace />;
  return children;
};

export default DeliveryRoute;
