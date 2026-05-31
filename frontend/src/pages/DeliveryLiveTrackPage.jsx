import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import LiveMap from '../components/LiveMap.jsx';
import GeoUpdater from '../components/GeoUpdater.jsx';
import { getOrderById } from '../api/orders.js';

const DeliveryLiveTrackPage = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [customerLocation, setCustomerLocation] = useState(null);
  const [deliveryBoyLocation, setDeliveryBoyLocation] = useState(null);
  const [tracking, setTracking] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
      } catch (err) {
        toast.error(err.response?.data?.message || 'Unable to load route details');
      } finally {
        setLoading(false);
      }
    };
    loadOrder();
  }, [orderId]);

  const userId = useMemo(
    () => order?.deliveryBoy?._id || order?.deliveryBoy || null,
    [order]
  );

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
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Driver Live Route</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Share your current position with the customer.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/delivery/dashboard"
            className="inline-flex items-center justify-center px-4 py-2 border border-gray-200 rounded-2xl text-sm font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            Back to Dashboard
          </Link>
          <button
            onClick={() => setTracking((prev) => !prev)}
            className={`inline-flex items-center justify-center px-4 py-2 rounded-2xl text-sm font-bold text-white ${
              tracking ? 'bg-red-600 hover:bg-red-700' : 'bg-green-500 hover:bg-green-600'
            }`}
          >
            {tracking ? 'Stop Live Tracking' : 'Start Live Tracking'}
          </button>
        </div>
      </div>

      {tracking && orderId && userId && (
        <GeoUpdater orderId={orderId} userId={userId} onLocation={(loc) => setDeliveryBoyLocation(loc)} />
      )}

      <div className="grid gap-5">
        <div className="rounded-3xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 shadow-sm">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500">Order</p>
          <h2 className="text-xl font-black text-gray-900 dark:text-white">#{order?._id?.slice(-8)?.toUpperCase()}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{order?.deliveryStatus || 'Assigned'}</p>
        </div>

        <LiveMap customerLocation={customerLocation} deliveryBoyLocation={deliveryBoyLocation} />

        {!customerLocation && (
          <div className="rounded-3xl border border-dashed border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 p-5 text-center text-sm text-gray-500 dark:text-gray-400">
            Customer address is not mapped yet for this order.
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryLiveTrackPage;