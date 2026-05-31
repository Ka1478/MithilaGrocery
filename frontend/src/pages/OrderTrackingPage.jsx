// src/pages/OrderTrackingPage.jsx
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, Clock, Package, Truck, Star, ArrowLeft } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import io from 'socket.io-client';
import TrackingMap from '../components/TrackingMap';
import { getOrderById } from '../api/orders';

const STEPS = [
  { key:'confirmed',        label:'Order Confirmed',  icon:<CheckCircle size={18}/>, desc:'Your order has been confirmed' },
  { key:'preparing',        label:'Being Prepared',   icon:<Package size={18}/>,     desc:'Our team is packing your items' },
  { key:'out_for_delivery', label:'Out for Delivery', icon:<Truck size={18}/>,       desc:'Rider is on the way to you' },
  { key:'delivered',        label:'Delivered',        icon:<Star size={18}/>,        desc:'Order delivered successfully' },
];

const stepIndex = (status) => {
  const map = { confirmed:0, preparing:1, out_for_delivery:2, delivered:3 };
  return map[status] ?? -1;
};

const OrderTrackingPage = () => {
  const { orderId }            = useParams();
  const [order, setOrder]     = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let socket;
    const loadOrder = async () => {
      try {
        const response = await getOrderById(orderId);
        setOrder(response.order || response);
        socket = io('http://localhost:5000');
        socket.emit('joinOrderRoom', orderId);
        socket.on('locationUpdate', (location) => {
          setDriverLocation(location);
        });
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load tracking data');
      }
    };
    loadOrder();

    return () => {
      if (socket) socket.disconnect();
    };
  }, [orderId]);

  const customerLocation = order?.address?.lat && order?.address?.lng
    ? { lat: Number(order.address.lat), lng: Number(order.address.lng) }
    : null;

  const storeLocation = order?.storeLocation
    ? { lat: Number(order.storeLocation.lat), lng: Number(order.storeLocation.lng) }
    : null;

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"/>
    </div>
  );

  if (!order) return (
    <div className="text-center py-20">
      <p className="text-gray-500">Order not found</p>
      <Link to="/orders" className="text-green-600 font-bold mt-4 inline-block">← Back to Orders</Link>
    </div>
  );

  const currentStep = stepIndex(order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <Link to="/orders" className="inline-flex items-center gap-2 text-green-600 dark:text-green-400 font-bold text-sm mb-6 hover:underline">
        <ArrowLeft size={15}/> Back to Orders
      </Link>

      <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-lg overflow-hidden">

        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-5 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-semibold">Order ID</p>
              <p className="font-black text-lg">#{order._id?.slice(-8).toUpperCase()}</p>
            </div>
            <div className="text-right">
              <p className="text-green-100 text-sm">Total</p>
              <p className="font-black text-xl">₹{order.total}</p>
            </div>
          </div>
          <p className="text-green-100 text-xs mt-2">
            Placed on {new Date(order.createdAt).toLocaleString('en-IN', {
              day:'numeric', month:'short', year:'numeric',
              hour:'2-digit', minute:'2-digit'
            })}
          </p>
        </div>

        {/* Cancelled */}
        {isCancelled ? (
          <div className="p-6 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-3xl">❌</span>
            </div>
            <h3 className="font-black text-lg text-gray-800 dark:text-white">Order Cancelled</h3>
            {order.cancelReason && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Reason: {order.cancelReason}</p>
            )}
          </div>
        ) : (
          <div className="p-6">
            <h3 className="font-black text-gray-800 dark:text-white mb-6">Order Status</h3>
            <div className="relative">
              {/* Background line */}
              <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-gray-200 dark:bg-gray-600"/>
              {/* Progress line */}
              <div
                className="absolute left-5 top-5 w-0.5 bg-green-500 transition-all duration-1000"
                style={{ height: currentStep >= 0 ? `${(currentStep / (STEPS.length - 1)) * 100}%` : '0%' }}
              />
              <div className="space-y-6">
                {STEPS.map((step, i) => {
                  const done    = i <= currentStep;
                  const current = i === currentStep;
                  return (
                    <div key={step.key} className="flex items-start gap-4 relative">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 z-10 transition-all duration-500 ${
                        done
                          ? current
                            ? 'bg-green-500 text-white shadow-lg shadow-green-200 scale-110'
                            : 'bg-green-500 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-400'
                      }`}>
                        {step.icon}
                      </div>
                      <div className="flex-1 pt-1.5">
                        <p className={`font-black text-sm ${done ? 'text-gray-800 dark:text-white' : 'text-gray-400 dark:text-gray-500'}`}>
                          {step.label}
                          {current && (
                            <span className="ml-2 text-[10px] bg-green-500 text-white px-2 py-0.5 rounded-full animate-pulse">
                              CURRENT
                            </span>
                          )}
                        </p>
                        <p className={`text-xs mt-0.5 ${done ? 'text-gray-500 dark:text-gray-400' : 'text-gray-300 dark:text-gray-600'}`}>
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ETA */}
            {order.estimatedDelivery && order.status !== 'delivered' && (
              <div className="mt-6 bg-green-50 dark:bg-green-900/20 rounded-2xl p-4 flex items-center gap-3">
                <Clock size={18} className="text-green-600 flex-shrink-0"/>
                <div>
                  <p className="font-bold text-sm text-green-800 dark:text-green-200">Estimated Delivery</p>
                  <p className="text-xs text-green-600 dark:text-green-400">
                    {new Date(order.estimatedDelivery).toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' })}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Delivery Address */}
        <div className="border-t border-gray-100 dark:border-gray-700 p-5">
          <h4 className="font-black text-sm text-gray-800 dark:text-white mb-2">Delivery Address</h4>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {order.address?.name} · {order.address?.phone}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">
            {order.address?.address}, {order.address?.city} - {order.address?.pincode}
          </p>
        </div>

        {/* Items */}
        <div className="border-t border-gray-100 dark:border-gray-700 p-5">
          <h4 className="font-black text-sm text-gray-800 dark:text-white mb-3">
            Items ({order.items?.length})
          </h4>
          <div className="space-y-2">
            {order.items?.map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <img
                  src={item.image} alt={item.name}
                  className="w-10 h-10 rounded-xl object-contain bg-gray-50 dark:bg-gray-700 p-1 flex-shrink-0"
                  onError={e => { e.target.src = 'https://via.placeholder.com/40/f0fdf4/16a34a?text=?'; }}
                />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">{item.name}</p>
                  <p className="text-xs text-gray-400">x{item.quantity}</p>
                </div>
                <p className="font-bold text-sm text-gray-800 dark:text-white">
                  ₹{((item.discountedPrice || item.price) * item.quantity).toFixed(0)}
                </p>
              </div>
            ))}
          </div>

          {/* Bill */}
          <div className="border-t border-gray-100 dark:border-gray-700 mt-4 pt-3 space-y-1 text-sm">
            <div className="flex justify-between text-gray-500 dark:text-gray-400">
              <span>Subtotal</span><span>₹{order.subtotal}</span>
            </div>
            {order.couponDiscount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Coupon ({order.couponCode})</span>
                <span>-₹{order.couponDiscount}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-500 dark:text-gray-400">
              <span>Delivery</span>
              <span>{order.deliveryFee === 0 ? 'FREE' : `₹${order.deliveryFee}`}</span>
            </div>
            <div className="flex justify-between font-black text-gray-900 dark:text-white text-base border-t border-gray-100 dark:border-gray-700 pt-2">
              <span>Total</span><span>₹{order.total}</span>
            </div>
          </div>
        </div>

        {/* Map - Tracking */}
        <div className="border-t border-gray-100 dark:border-gray-700 p-5">
          <h4 className="font-black text-sm text-gray-800 dark:text-white mb-3">Tracking</h4>
          <div className="h-60 rounded-2xl overflow-hidden">
            <TrackingMap
              driverLocation={driverLocation}
              customerLocation={customerLocation}
              storeLocation={storeLocation}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTrackingPage;