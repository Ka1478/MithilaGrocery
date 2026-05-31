import React, { useEffect, useState } from 'react';
import { CircleDollarSign, CalendarDays, Clock3, Box, Star } from 'lucide-react';
import { getDeliveryEarnings } from '../api/delivery';
import toast from 'react-hot-toast';

const EarningsCard = ({ icon, label, value, color }) => (
  <div className="rounded-3xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 shadow-sm">
    <div className={`inline-flex p-3 rounded-3xl ${color}`}>{icon}</div>
    <p className="text-3xl font-black text-gray-900 dark:text-white mt-4">₹{value?.toFixed(0) || 0}</p>
    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{label}</p>
  </div>
);

const DeliveryEarningsPage = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEarnings();
  }, []);

  const loadEarnings = async () => {
    setLoading(true);
    try {
      const data = await getDeliveryEarnings();
      setSummary(data);
    } catch (err) {
      toast.error('Failed to load earnings');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Delivery Earnings</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Review your income and recent payouts.</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full md:w-auto">
          <div className="rounded-3xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 text-center shadow-sm">
            <p className="text-xs text-gray-400 uppercase tracking-[0.2em] mb-2">Total deliveries</p>
            <p className="text-3xl font-black text-gray-900 dark:text-white">{summary?.totalDeliveries || 0}</p>
          </div>
          <div className="rounded-3xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 text-center shadow-sm">
            <p className="text-xs text-gray-400 uppercase tracking-[0.2em] mb-2">All time</p>
            <p className="text-3xl font-black text-green-600 dark:text-green-400">₹{summary?.totalEarnings?.toFixed(0) || 0}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <EarningsCard icon={<CircleDollarSign size={20} />} label="Today" value={summary?.todayEarnings} color="bg-green-100 text-green-600" />
        <EarningsCard icon={<Clock3 size={20} />} label="This Week" value={summary?.weekEarnings} color="bg-yellow-100 text-yellow-600" />
        <EarningsCard icon={<CalendarDays size={20} />} label="This Month" value={summary?.monthEarnings} color="bg-blue-100 text-blue-600" />
        <EarningsCard icon={<Star size={20} />} label="All Time" value={summary?.totalEarnings} color="bg-gray-100 text-gray-600" />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5 gap-3">
          <div>
            <h2 className="text-xl font-black text-gray-900 dark:text-white">Recent Earnings</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">Payouts from the latest completed deliveries.</p>
          </div>
          <span className="text-xs text-gray-400">{summary?.recent?.length || 0} entries</span>
        </div>
        {summary?.recent?.length === 0 ? (
          <div className="text-center py-16 text-gray-500 dark:text-gray-400">No earnings recorded yet.</div>
        ) : (
          <div className="space-y-3">
            {summary.recent.map(order => {
              const extra = Math.max((order.deliveryBoyEarning || 0) - 30, 0);
              return (
                <div key={order._id} className="rounded-3xl bg-gray-50 dark:bg-gray-900/40 p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Order #{order._id?.slice(-8).toUpperCase()}</p>
                      <p className="font-black text-gray-800 dark:text-white">₹{order.deliveryBoyEarning?.toFixed(0) || 0}</p>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(order.createdAt).toLocaleString('en-IN')}</p>
                  </div>
                  <div className="mt-3 text-sm text-gray-600 dark:text-gray-300">
                    <p>Base: ₹30</p>
                    <p>Extra per km: ₹{extra.toFixed(0)}</p>
                    <p className="font-black mt-2">Total: ₹{order.deliveryBoyEarning?.toFixed(0) || 0}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryEarningsPage;
