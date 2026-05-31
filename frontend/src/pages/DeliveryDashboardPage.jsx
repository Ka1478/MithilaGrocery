import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Truck, MapPin, Phone, Star, Bell, ArrowRight, CheckCircle, CircleDashed } from 'lucide-react';
import { useDelivery } from '../context/DeliveryContext';
import {
  getDeliveryMe,
  getDeliveryOrders,
  getDeliveryOrderHistory,
  getDeliveryEarnings,
  getDeliveryStats,
  acceptDeliveryOrder,
  updateDeliveryOrderStatus,
  toggleDeliveryOnline,
  getAvailableOrders,
  acceptAvailableOrder,
  rejectDeliveryOrder,
} from '../api/delivery';
import toast from 'react-hot-toast';
import TrackingMap from '../components/TrackingMap.jsx';

const statCards = [
  { label: 'Today Deliveries', key: 'todayDeliveries', color: 'bg-green-50 dark:bg-green-900/20', icon: <Star size={18} className="text-green-600" /> },
  { label: 'Today Earnings', key: 'todayEarnings', color: 'bg-yellow-50 dark:bg-yellow-900/20', icon: <Bell size={18} className="text-yellow-600" /> },
  { label: 'Total Deliveries', key: 'totalDeliveries', color: 'bg-blue-50 dark:bg-blue-900/20', icon: <CheckCircle size={18} className="text-blue-600" /> },
  { label: 'Rating', key: 'rating', color: 'bg-gray-50 dark:bg-gray-900/20', icon: <Star size={18} className="text-gray-600" /> },
];

const statusBadge = (status) => {
  const map = {
    assigned: { label: 'Assigned', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300' },
    picked_up: { label: 'Picked Up', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' },
    on_the_way: { label: 'On the Way', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300' },
    delivered: { label: 'Delivered', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' },
    cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' },
  };
  const item = map[status] || map.assigned;
  return <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${item.color}`}>{item.label}</span>;
};

const DeliveryDashboardPage = () => {
  const { deliveryUser, updateProfile } = useDelivery();
  const [profile, setProfile] = useState(deliveryUser);
  const [orders, setOrders] = useState([]);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({});
  const [earnings, setEarnings] = useState({});
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [toggleLoading, setToggleLoading] = useState(false);
  const [availableOrders, setAvailableOrders] = useState([]);
  const navigate = useNavigate();

  // Haversine distance calculation (in meters)
  const haversineDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371000; // Earth's radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [meRes, orderRes, historyRes, statsRes, earningsRes, availableRes] = await Promise.all([
        getDeliveryMe(),
        getDeliveryOrders(),
        getDeliveryOrderHistory(),
        getDeliveryStats(),
        getDeliveryEarnings(),
        getAvailableOrders(),
      ]);
      setProfile(meRes.deliveryBoy);
      updateProfile(meRes.deliveryBoy);
      setOrders(orderRes);
      setHistory(historyRes);
      setStats(statsRes);
      setEarnings(earningsRes);
      setAvailableOrders(availableRes);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleOnline = async () => {
    try {
      setToggleLoading(true);
      const res = await toggleDeliveryOnline();
      setProfile(res.deliveryBoy);
      updateProfile(res.deliveryBoy);
      toast.success(`You are now ${res.deliveryBoy.isOnline ? 'online' : 'offline'}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update status');
    } finally {
      setToggleLoading(false);
    }
  };

  const handleOrderAction = async (order) => {
    setActionLoading(true);
    try {
      if (order.deliveryStatus === 'assigned') {
        await acceptDeliveryOrder(order._id);
        toast.success('Order accepted');
      } else if (order.deliveryStatus === 'picked_up') {
        await updateDeliveryOrderStatus(order._id, 'on_the_way');
        toast.success('Order is out for delivery');
      } else if (order.deliveryStatus === 'on_the_way') {
        await updateDeliveryOrderStatus(order._id, 'delivered');
        toast.success('Order delivered');
      }
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAcceptAvailable = async (order) => {
    setActionLoading(true);
    try {
      await acceptAvailableOrder(order._id);
      toast.success('Order accepted');
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept order');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectAssigned = async (order) => {
    setActionLoading(true);
    try {
      await rejectDeliveryOrder(order._id);
      toast.success('Order rejected');
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject order');
    } finally {
      setActionLoading(false);
    }
  };

  const activeOrder = orders?.find((order) => order.deliveryStatus && order.deliveryStatus !== 'delivered');
  const recentDeliveries = history?.slice(0, 5) || [];

  const customerLocation = activeOrder?.address?.lat && activeOrder?.address?.lng
    ? { lat: Number(activeOrder.address.lat), lng: Number(activeOrder.address.lng) }
    : null;

  const storeLocation = activeOrder?.storeLocation
    ? { lat: Number(activeOrder.storeLocation.lat), lng: Number(activeOrder.storeLocation.lng) }
    : null;

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const orderButtonLabel = (status) => {
    if (status === 'assigned') return 'Accept Order';
    if (status === 'picked_up') return 'Out for Delivery';
    if (status === 'on_the_way') return 'Mark Delivered';
    return 'Update';
  };

  const mapUrl = activeOrder
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${activeOrder.address.address}, ${activeOrder.address.city} ${activeOrder.address.pincode}`)}`
    : '#';

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-3xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center shadow-sm">
              {profile?.photo ? (
                <img src={profile.photo} alt={profile.name} className="w-14 h-14 rounded-3xl object-cover" />
              ) : (
                <span className="text-2xl font-black text-green-700 dark:text-green-300">{profile?.name?.[0]?.toUpperCase()}</span>
              )}
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Welcome back</p>
              <h1 className="text-2xl font-black text-gray-800 dark:text-white">{profile?.name}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">Zone: {profile?.zone || 'Not set'}</p>
            </div>
          </div>
          <button onClick={handleToggleOnline}
            disabled={toggleLoading}
            className={`px-5 py-3 rounded-2xl font-black transition ${profile?.isOnline ? 'bg-green-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200'}`}>
            {toggleLoading ? 'Updating...' : profile?.isOnline ? '🟢 Online' : '⚫ Offline'}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {statCards.map(card => (
          <div key={card.key} className={`rounded-3xl border border-gray-100 dark:border-gray-700 p-5 bg-white dark:bg-gray-800 shadow-sm`}>   
            <div className={`inline-flex p-3 rounded-2xl ${card.color}`}>{card.icon}</div>
            <p className="text-3xl font-black text-gray-800 dark:text-white mt-4">
              {card.key.includes('Earnings')
                ? `₹${(earnings[card.key] || 0).toFixed(0)}`
                : stats[card.key] ?? 0}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Active Order & Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Active Order Card */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Active delivery</p>
              <h2 className="text-xl font-black text-gray-800 dark:text-white">Current order</h2>
            </div>
            <div className="inline-flex items-center gap-2 text-sm font-bold text-gray-600 dark:text-gray-300">
              <CircleDashed size={16} /> {orders.length} active
            </div>
          </div>
          {activeOrder ? (
            <div className="space-y-4">
              <div className="rounded-3xl bg-green-50 dark:bg-green-900/20 p-4">
                <p className="text-xs text-gray-500 dark:text-gray-400">Customer</p>
                <h3 className="font-black text-gray-800 dark:text-white">{activeOrder.user?.name || 'Guest'}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">{activeOrder.address.address}, {activeOrder.address.city} {activeOrder.address.pincode}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">{activeOrder.items?.length} items · ₹{activeOrder.total?.toFixed(0)}</p>
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-xs font-bold text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-700 px-3 py-2 rounded-full">{activeOrder.paymentMethod === 'cod' ? '💵 COD' : '💳 Prepaid'}</span>
                {statusBadge(activeOrder.deliveryStatus)}
              </div>
              <div className="flex flex-wrap gap-3">
                {activeOrder.deliveryStatus === 'assigned' && (
                  <>
                    <button onClick={() => handleOrderAction(activeOrder)}
                      disabled={actionLoading}
                      className="flex-1 bg-green-500 hover:bg-green-600 text-white font-black rounded-2xl py-3 transition-all disabled:opacity-70">
                      {actionLoading ? 'Working...' : 'Accept Order'}
                    </button>
                    <button onClick={() => handleRejectAssigned(activeOrder)}
                      disabled={actionLoading}
                      className="flex-1 bg-red-500 hover:bg-red-600 text-white font-black rounded-2xl py-3 transition-all disabled:opacity-70">
                      {actionLoading ? 'Working...' : 'Reject Order'}
                    </button>
                  </>
                )}
                {activeOrder.deliveryStatus !== 'assigned' && (
                  <>
                    <button onClick={() => handleOrderAction(activeOrder)}
                      disabled={actionLoading}
                      className="flex-1 bg-green-500 hover:bg-green-600 text-white font-black rounded-2xl py-3 transition-all disabled:opacity-70">
                      {actionLoading ? 'Working...' : orderButtonLabel(activeOrder.deliveryStatus)}
                    </button>
                  </>
                )}
                <a href={mapUrl} target="_blank" rel="noreferrer"
                  className="flex-1 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 rounded-2xl py-3 text-center font-black hover:bg-gray-50 dark:hover:bg-gray-700 transition-all">
                  Open in Maps
                </a>
                {activeOrder && (
                  <Link
                    to={`/delivery/live/${activeOrder._id}`}
                    className="flex-1 border border-green-500 text-green-600 dark:text-green-300 rounded-2xl py-3 text-center font-black hover:bg-green-50 dark:hover:bg-green-900/20 transition-all"
                  >
                    🗺 Live Route
                  </Link>
                )}
              </div>
            </div>
          ) : availableOrders.length > 0 ? (
            <div className="space-y-4">
              <div className="rounded-3xl bg-blue-50 dark:bg-blue-900/20 p-4">
                <p className="text-xs text-gray-500 dark:text-gray-400">Available Order</p>
                <h3 className="font-black text-gray-800 dark:text-white">{availableOrders[0].user?.name || 'Guest'}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">{availableOrders[0].address.address}, {availableOrders[0].address.city} {availableOrders[0].address.pincode}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">{availableOrders[0].items?.length} items · ₹{availableOrders[0].total?.toFixed(0)}</p>
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-xs font-bold text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-700 px-3 py-2 rounded-full">{availableOrders[0].paymentMethod === 'cod' ? '💵 COD' : '💳 Prepaid'}</span>
                <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">Available</span>
              </div>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => handleAcceptAvailable(availableOrders[0])}
                  disabled={actionLoading}
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-black rounded-2xl py-3 transition-all disabled:opacity-70">
                  {actionLoading ? 'Accepting...' : 'Accept Order'}
                </button>
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${availableOrders[0].address.address}, ${availableOrders[0].address.city} ${availableOrders[0].address.pincode}`)}`} target="_blank" rel="noreferrer"
                  className="flex-1 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 rounded-2xl py-3 text-center font-black hover:bg-gray-50 dark:hover:bg-gray-700 transition-all">
                  Open in Maps
                </a>
              </div>
            </div>
          ) : (
            <div className="text-center py-14 px-4 border border-dashed border-green-200 dark:border-green-800 rounded-3xl">
              <Truck size={32} className="mx-auto text-green-500 mb-4" />
              <p className="font-black text-gray-800 dark:text-white">No active orders yet</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">You will see assigned orders here once admin assigns them.</p>
            </div>
          )}
        </div>

        {/* Recent Deliveries */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Recent deliveries</p>
              <h2 className="text-xl font-black text-gray-800 dark:text-white">Last 5 completed</h2>
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400">{recentDeliveries.length}</span>
          </div>
          {recentDeliveries.length === 0 ? (
            <div className="text-center py-16 text-gray-500 dark:text-gray-400">No completed deliveries yet.</div>
          ) : (
            <div className="space-y-3">
              {recentDeliveries.map(order => (
                <div key={order._id} className="rounded-3xl bg-gray-50 dark:bg-gray-900/40 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Order #{order._id?.slice(-8).toUpperCase()}</p>
                      <p className="font-black text-gray-800 dark:text-white">{order.user?.name || 'Customer'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-black text-gray-800 dark:text-white">₹{order.deliveryBoyEarning?.toFixed(0) || 0}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs text-gray-500 dark:text-gray-400">
                    <span>{statusBadge(order.deliveryStatus)}</span>
                    <span>{order.deliveredAt ? new Date(order.deliveredAt).toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' }) : 'N/A'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeliveryDashboardPage;
