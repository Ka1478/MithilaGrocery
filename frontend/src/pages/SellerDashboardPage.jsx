// src/pages/SellerDashboardPage.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ShoppingBag, TrendingUp, AlertTriangle, Plus, LogOut, BarChart2, Star } from 'lucide-react';
import { useSeller } from '../context/SellerContext';
import { getSellerDashboard } from '../api/seller';

const StatCard = ({ icon, label, value, sub, color }) => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 shadow-sm">
    <div className={`inline-flex p-2 rounded-xl mb-2 ${color}`}>{icon}</div>
    <p className="text-2xl font-black text-gray-800 dark:text-white">{value}</p>
    <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">{label}</p>
    {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
  </div>
);

const SellerDashboardPage = () => {
  const { seller, sellerLogout } = useSeller();
  const [data, setData]         = useState(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    getSellerDashboard()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const s = data?.stats || {};

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-800 dark:text-white">🏪 {seller?.shopName}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Welcome back, {seller?.name}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/seller/products"
            className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl text-sm transition-all shadow-md">
            <Plus size={15}/> Add Product
          </Link>
          <button onClick={sellerLogout}
            className="flex items-center gap-2 px-3 py-2 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-sm font-bold text-gray-600 dark:text-gray-300 hover:border-red-400 hover:text-red-500 transition-all">
            <LogOut size={15}/> Logout
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard icon={<Package size={18} className="text-blue-600"/>}   label="Total Products" value={s.totalProducts||0}   sub={`${s.outOfStockCount||0} out of stock`}   color="bg-blue-50 dark:bg-blue-900/20"/>
        <StatCard icon={<ShoppingBag size={18} className="text-green-600"/>} label="Total Orders"  value={s.totalOrders||0}    sub={`${s.todayOrders||0} today`}               color="bg-green-50 dark:bg-green-900/20"/>
        <StatCard icon={<TrendingUp size={18} className="text-purple-600"/>} label="Total Revenue" value={`₹${(s.totalRevenue||0).toFixed(0)}`} sub={`₹${(s.monthRevenue||0)?.toFixed(0)||0} this month`} color="bg-purple-50 dark:bg-purple-900/20"/>
        <StatCard icon={<AlertTriangle size={18} className="text-yellow-600"/>} label="Low Stock"  value={s.lowStockCount||0}  sub="products need restocking"                  color="bg-yellow-50 dark:bg-yellow-900/20"/>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Low Stock Alert */}
        {data?.lowStockProducts?.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-yellow-200 dark:border-yellow-700 p-5">
            <h2 className="font-black text-base text-gray-800 dark:text-white mb-3 flex items-center gap-2">
              <AlertTriangle size={16} className="text-yellow-500"/> Low Stock Alert
            </h2>
            <div className="space-y-2">
              {data.lowStockProducts.map(p => (
                <div key={p._id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                  <div className="flex items-center gap-3">
                    <img src={p.image} alt={p.name} className="w-8 h-8 rounded-lg object-contain bg-gray-50 dark:bg-gray-700 p-0.5"
                      onError={e=>{e.target.src=`https://via.placeholder.com/32/f0fdf4/16a34a?text=?`}}/>
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">{p.name}</span>
                  </div>
                  <span className={`text-xs font-black px-2 py-1 rounded-full ${p.stock===0?'bg-red-100 text-red-600':'bg-yellow-100 text-yellow-700'}`}>
                    {p.stock===0 ? 'OUT' : `${p.stock} left`}
                  </span>
                </div>
              ))}
            </div>
            <Link to="/seller/products" className="block text-center mt-3 text-sm font-bold text-green-600 hover:underline">Manage Products →</Link>
          </div>
        )}

        {/* Quick Links */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
          <h2 className="font-black text-base text-gray-800 dark:text-white mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { to:'/seller/products', icon:'📦', label:'My Products', color:'bg-blue-50 dark:bg-blue-900/20' },
              { to:'/seller/orders',   icon:'🛍️', label:'My Orders',   color:'bg-green-50 dark:bg-green-900/20' },
              { to:'/seller/products?add=1', icon:'➕', label:'Add Product', color:'bg-purple-50 dark:bg-purple-900/20' },
              { to:'/seller/profile',  icon:'⚙️', label:'Shop Settings', color:'bg-yellow-50 dark:bg-yellow-900/20' },
            ].map(item => (
              <Link key={item.to} to={item.to}
                className={`flex flex-col items-center gap-2 p-4 rounded-2xl ${item.color} hover:scale-105 transition-all`}>
                <span className="text-2xl">{item.icon}</span>
                <span className="text-xs font-bold text-gray-700 dark:text-gray-200 text-center">{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      {data?.recentOrders?.length > 0 && (
        <div className="mt-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-black text-base text-gray-800 dark:text-white">Recent Orders</h2>
            <Link to="/seller/orders" className="text-sm font-bold text-green-600 hover:underline">View All →</Link>
          </div>
          <div className="space-y-2">
            {data.recentOrders.map(order => (
              <div key={order._id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                <div>
                  <p className="text-sm font-bold text-gray-700 dark:text-gray-200">#{order._id?.slice(-6).toUpperCase()}</p>
                  <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-gray-800 dark:text-white">₹{order.total}</p>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    order.status==='delivered' ? 'bg-green-100 text-green-700' :
                    order.status==='cancelled' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>{order.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerDashboardPage;
