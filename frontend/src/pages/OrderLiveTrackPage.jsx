import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import LiveMap from '../components/LiveMap.jsx';
import { getOrderById } from '../api/orders.js';

const OrderLiveTrackPage = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [customerLocation, setCustomerLocation] = useState(null);
  const [deliveryBoyLocation, setDeliveryBoyLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let socket;
    const loadOrder = async () => {
      try {
        const response = await getOrderById(orderId);
        const orderData = response.order || response;
        setOrder(orderData);

        if (orderData.address?.lat && orderData.address?.lng) {
          setCustomerLocation({
            lat: Number(orderData.address.lat),
            lng: Number(orderData.address.lng),
          });
        } else if (orderData.address) {
          const address = `${orderData.address.address}, ${orderData.address.city}, ${orderData.address.pincode}`;
          const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`
          );
          const geoJson = await geoRes.json();
          if (geoJson?.[0]) {
            setCustomerLocation({
              lat: Number(geoJson[0].lat),
              lng: Number(geoJson[0].lon),
            });
          }
        }

        socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
          transports: ['websocket'],
          reconnection: true,
        });

        socket.emit('joinOrderRoom', orderId);
        socket.on('update-deliveryBoy-location', (payload) => {
          if (payload?.orderId === orderId) {
            setDeliveryBoyLocation({ lat: payload.lat, lng: payload.lng });
          }
        });
      } catch (err) {
        toast.error(err.response?.data?.message || 'Unable to load live tracking');
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
    return () => {
      if (socket) socket.disconnect();
    };
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-green-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Live Delivery Tracking</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Track your delivery partner in real time.
          </p>
        </div>
        <Link
          to="/orders"
          className="inline-flex items-center justify-center px-4 py-2 text-sm font-bold border border-gray-200 rounded-2xl text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          Back to Orders
        </Link>
      </div>

      <div className="grid gap-5">
        <div className="rounded-3xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 shadow-sm">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500">Order</p>
          <h2 className="text-xl font-black text-gray-900 dark:text-white">#{order?._id?.slice(-8)?.toUpperCase()}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{order?.deliveryStatus || 'Pending'}</p>
        </div>

        <LiveMap customerLocation={customerLocation} deliveryBoyLocation={deliveryBoyLocation} />

        {!deliveryBoyLocation && (
          <div className="rounded-3xl border border-dashed border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 p-5 text-center text-gray-500 dark:text-gray-400">
            Waiting for the delivery partner to share location…
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderLiveTrackPage;