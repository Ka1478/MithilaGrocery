import React, { useEffect, useState } from 'react';
import { Phone, MapPin, CreditCard, Truck, CheckCircle, CircleDashed } from 'lucide-react';
import {
  getDeliveryOrders,
  getDeliveryOrderHistory,
  acceptDeliveryOrder,
  updateDeliveryOrderStatus,
} from '../api/delivery';
import toast from 'react-hot-toast';

const badge = (status) => {
  const map = {
    assigned: { label: 'Assigned', style: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300' },
    picked_up: { label: 'Picked Up', style: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' },
    on_the_way: { label: 'On the Way', style: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300' },
    delivered: { label: 'Delivered', style: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' },
    cancelled: { label: 'Cancelled', style: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' },
  };
  const entry = map[status] || map.assigned;
  return <span className={`px-3 py-1 rounded-full text-xs font-bold ${entry.style}`}>{entry.label}</span>;
};

const actionLabel = (status) => {
  if (status === 'assigned') return 'Accept Order';
  if (status === 'picked_up') return 'Out for Delivery';
  if (status === 'on_the_way') return 'Mark Delivered';
  return 'Update';
};

const DeliveryOrdersPage = () => {
  const [activeTab, setActiveTab] = useState('active');
  const [activeOrders, setActiveOrders] = useState([]);
  const [historyOrders, setHistoryOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const [activeRes, historyRes] = await Promise.all([getDeliveryOrders(), getDeliveryOrderHistory()]);
      setActiveOrders(activeRes);
      setHistoryOrders(historyRes);
    } catch (err) {
      toast.error('Unable to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleOrderAction = async (order) => {
    setActionLoading(order._id);
    try {
      if (order.deliveryStatus === 'assigned') {
        await acceptDeliveryOrder(order._id);
        toast.success('Order accepted');
      } else if (order.deliveryStatus === 'picked_up') {
        await updateDeliveryOrderStatus(order._id, 'on_the_way');
        toast.success('Order is on the way');
      } else if (order.deliveryStatus === 'on_the_way') {
        await updateDeliveryOrderStatus(order._id, 'delivered');
        toast.success('Order marked delivered');
      }
      await loadOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  const renderOrderCard = (order) => {
    const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${order.address.address}, ${order.address.city} ${order.address.pincode}`)}`;
    return (
      <div key={order._id} className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Order ID</p>
            <h3 className="font-black text-gray-800 dark:text-white">#{order._id?.slice(-8).toUpperCase()}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{order.user?.name || 'Customer'} · {order.user?.phone || 'No phone'}</p>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            {badge(order.deliveryStatus)}
            <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-3 py-1 rounded-full">₹{order.total?.toFixed(0)}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
          <div className="rounded-3xl bg-gray-50 dark:bg-gray-900/40 p-4">
            <p className="text-xs uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2">Delivery</p>
            <p className="font-semibold text-gray-800 dark:text-white">{order.address.address}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{order.address.city} · {order.address.pincode}</p>
          </div>
          <div className="rounded-3xl bg-gray-50 dark:bg-gray-900/40 p-4">
            <p className="text-xs uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2">Earning</p>
            <p className="font-semibold text-gray-800 dark:text-white">₹{order.deliveryBoyEarning?.toFixed(0) || 0}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Base ₹30 + extras</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => handleOrderAction(order)} disabled={actionLoading === order._id}
            className="flex-1 min-w-[160px] bg-green-500 hover:bg-green-600 text-white font-black rounded-2xl py-3 transition-all disabled:opacity-70">
            {actionLoading === order._id ? 'Updating...' : actionLabel(order.deliveryStatus)}
          </button>
          <a href={`tel:${order.address.phone}`} className="min-w-[160px] inline-flex items-center justify-center gap-2 border border-gray-200 dark:border-gray-700 rounded-2xl py-3 text-sm font-black text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all">
            <Phone size={16} /> Call Customer
          </a>
          <a href={mapUrl} target="_blank" rel="noreferrer" className="min-w-[160px] inline-flex items-center justify-center gap-2 border border-gray-200 dark:border-gray-700 rounded-2xl py-3 text-sm font-black text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all">
            <MapPin size={16} /> Navigate
          </a>
        </div>
      </div>
    );
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Delivery Orders</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Track active orders and review completed work.</p>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          <button onClick={() => setActiveTab('active')}
            className={`px-4 py-2 rounded-2xl font-bold text-sm ${activeTab === 'active' ? 'bg-green-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'}`}>
            Active Orders
          </button>
          <button onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-2xl font-bold text-sm ${activeTab === 'history' ? 'bg-green-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'}`}>
            History
          </button>
        </div>
      </div>

      {activeTab === 'active' && (
        <div className="space-y-4">
          {activeOrders.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-10 text-center text-gray-500 dark:text-gray-400">
              <Truck size={40} className="mx-auto mb-3 text-green-500" />
              No active deliveries right now.
            </div>
          ) : activeOrders.map(renderOrderCard)}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="space-y-4">
          {historyOrders.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-10 text-center text-gray-500 dark:text-gray-400">
              <CircleDashed size={40} className="mx-auto mb-3 text-green-500" />
              No completed deliveries yet.
            </div>
          ) : historyOrders.map(renderOrderCard)}
        </div>
      )}
    </div>
  );
};

export default DeliveryOrdersPage;
