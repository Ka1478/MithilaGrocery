// src/pages/AdminPage.jsx
import React, { useState, useEffect } from 'react';
import {
  Plus, Edit2, Trash2, Package, Users, ShoppingBag,
  TrendingUp, X, Save, Store, CheckCircle, XCircle,
  Clock, AlertTriangle, Eye, RefreshCw, Ban, Zap, Truck
} from 'lucide-react';
import axios from 'axios';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../api/products';
import { getAllSellers, approveSeller, rejectSeller, suspendSeller } from '../api/seller';
import { getDeliveryBoysAdmin, approveDeliveryBoy, rejectDeliveryBoy, suspendDeliveryBoy } from '../api/delivery';
import { getAdminStats } from '../api/stats';
import toast from 'react-hot-toast';

// ─── Constants ────────────────────────────────────────────────
const CATEGORIES = ['Fruits','Vegetables','Dairy','Snacks','Beverages','Bakery','Household','Personal Care'];

const SUBCATEGORY_MAP = {
  'Fruits':        ['Fresh Fruits', 'Organic Produce'],
  'Vegetables':    ['Fresh Vegetables', 'Herbs &amp; Seasonings', 'Organic Produce'],
  'Dairy':         ['Milk', 'Curd', 'Cheese', 'Butter'],
  'Bakery':        ['Bread', 'Cakes', 'Biscuits'],
  'Snacks':        ['Chips', 'Dry Fruits', 'Chocolates', 'Cereals', 'Honey', 'Oil', 'Pulses', 'Spices'],
  'Beverages':     ['Juice', 'Tea Coffee', 'Energy', 'Water'],
  'Household':     ['Cleaning', 'Laundry'],
  'Personal Care': ['Skincare', 'Hair', 'Oral'],
};
const EMPTY_FORM  = {
  name:'', category:'Fruits', subCategory:'', price:'', discountedPrice:'',
  unit:'1 kg', stock:'', image:'', description:'',
  tags:[], tagsInput:'',
  isExpress:false, isFeatured:false,
  flashSalePrice:'', flashSaleEndsAt:'',
};

// ─── Small reusable components ────────────────────────────────
const StatCard = ({ icon, label, value, color, sub }) => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 shadow-sm">
    <div className={`inline-flex p-2 rounded-xl mb-2 ${color}`}>{icon}</div>
    <p className="text-2xl font-black text-gray-800 dark:text-white">{value}</p>
    <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">{label}</p>
    {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
  </div>
);

const StatusBadge = ({ status }) => {
  const map = {
    pending:   { color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300', icon: <Clock size={11}/>,       label: 'Pending'   },
    approved:  { color: 'bg-green-100  text-green-700  dark:bg-green-900/30  dark:text-green-300',  icon: <CheckCircle size={11}/>, label: 'Approved'  },
    rejected:  { color: 'bg-red-100    text-red-700    dark:bg-red-900/30    dark:text-red-300',    icon: <XCircle size={11}/>,     label: 'Rejected'  },
    suspended: { color: 'bg-gray-100   text-gray-700   dark:bg-gray-700      dark:text-gray-300',   icon: <Ban size={11}/>,         label: 'Suspended' },
  };
  const s = map[status] || map.pending;
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${s.color}`}>
      {s.icon} {s.label}
    </span>
  );
};

// ═══════════════════════════════════════════════════════════════
// TAB 1 — Dashboard Overview
// ═══════════════════════════════════════════════════════════════
const DashboardTab = () => {
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminStats()
      .then(setStats)
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"/>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={<Users size={18} className="text-blue-600"/>}        label="Total Users"     value={stats?.totalUsers || 0}    color="bg-blue-50 dark:bg-blue-900/20"    sub="registered accounts"/>
        <StatCard icon={<Package size={18} className="text-green-600"/>}     label="Total Products"  value={stats?.totalProducts || 0} color="bg-green-50 dark:bg-green-900/20"  sub={`${stats?.totalSellers||0} sellers`}/>
        <StatCard icon={<ShoppingBag size={18} className="text-purple-600"/>} label="Total Orders"   value={stats?.totalOrders || 0}   color="bg-purple-50 dark:bg-purple-900/20" sub={`${stats?.pendingOrders||0} pending`}/>
        <StatCard icon={<TrendingUp size={18} className="text-orange-600"/>}  label="Total Revenue"  value={`₹${(stats?.totalRevenue||0).toLocaleString('en-IN')}`} color="bg-orange-50 dark:bg-orange-900/20" sub={`₹${(stats?.todayRevenue||0).toLocaleString('en-IN')} today`}/>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={<Clock size={18} className="text-yellow-600"/>}      label="Today's Orders"   value={stats?.todayOrders||0}    color="bg-yellow-50 dark:bg-yellow-900/20"/>
        <StatCard icon={<CheckCircle size={18} className="text-green-600"/>} label="Delivered Orders" value={stats?.deliveredOrders||0} color="bg-green-50 dark:bg-green-900/20"/>
        <StatCard icon={<Store size={18} className="text-pink-600"/>}        label="Active Sellers"   value={stats?.totalSellers||0}   color="bg-pink-50 dark:bg-pink-900/20" sub={`${stats?.pendingSellers||0} awaiting approval`}/>
        <StatCard icon={<TrendingUp size={18} className="text-teal-600"/>}   label="Month Revenue"    value={`₹${(stats?.monthRevenue||0).toLocaleString('en-IN')}`} color="bg-teal-50 dark:bg-teal-900/20"/>
      </div>

      {stats?.pendingSellers > 0 && (
        <div className="flex items-center gap-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700 rounded-2xl p-4">
          <AlertTriangle size={20} className="text-yellow-600 flex-shrink-0"/>
          <div>
            <p className="font-bold text-yellow-800 dark:text-yellow-200 text-sm">
              {stats.pendingSellers} seller application{stats.pendingSellers > 1 ? 's' : ''} waiting for approval!
            </p>
            <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-0.5">Click the Sellers tab to review.</p>
          </div>
        </div>
      )}

      {stats?.last7Days && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
          <h3 className="font-black text-gray-800 dark:text-white mb-4">Orders — Last 7 Days</h3>
          <div className="flex items-end gap-2 h-32">
            {stats.last7Days.map((day, i) => {
              const max = Math.max(...stats.last7Days.map(d => d.orders), 1);
              const pct = Math.max((day.orders / max) * 100, 4);
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs font-bold text-gray-600 dark:text-gray-300">{day.orders}</span>
                  <div className="w-full bg-green-500 rounded-t-lg hover:bg-green-400 transition-colors"
                    style={{ height: `${pct}%` }}/>
                  <span className="text-[9px] text-gray-400 text-center leading-tight">{day.date}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// TAB 2 — Sellers Management
// ═══════════════════════════════════════════════════════════════
const SellersTab = () => {
  const [sellers, setSellers]             = useState([]);
  const [loading, setLoading]             = useState(true);
  const [filter, setFilter]               = useState('pending');
  const [selected, setSelected]           = useState(null);
  const [rejectModal, setRejectModal]     = useState(null);
  const [rejectReason, setRejectReason]   = useState('');
  const [actionLoading, setActionLoading] = useState('');

  const fetchSellers = async (status) => {
    setLoading(true);
    try {
      const data = await getAllSellers(status === 'all' ? undefined : status);
      setSellers(data);
    } catch { toast.error('Failed to load sellers'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchSellers(filter); }, [filter]);

  const handleApprove = async (id, shopName) => {
    setActionLoading(id + '_approve');
    try {
      await approveSeller(id);
      toast.success(`✅ ${shopName} approved!`);
      fetchSellers(filter);
      setSelected(null);
    } catch { toast.error('Failed to approve'); }
    finally { setActionLoading(''); }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) { toast.error('Please enter a rejection reason'); return; }
    setActionLoading(rejectModal._id + '_reject');
    try {
      await rejectSeller(rejectModal._id, rejectReason);
      toast.success('Seller rejected');
      setRejectModal(null); setRejectReason('');
      fetchSellers(filter);
    } catch { toast.error('Failed to reject'); }
    finally { setActionLoading(''); }
  };

  const handleSuspend = async (id, shopName) => {
    if (!confirm(`Suspend ${shopName}?`)) return;
    setActionLoading(id + '_suspend');
    try {
      await suspendSeller(id);
      toast.success(`${shopName} suspended`);
      fetchSellers(filter);
    } catch { toast.error('Failed to suspend'); }
    finally { setActionLoading(''); }
  };

  const FILTERS = [
    { key:'pending',   label:'⏳ Pending'   },
    { key:'approved',  label:'✅ Approved'  },
    { key:'rejected',  label:'❌ Rejected'  },
    { key:'suspended', label:'🚫 Suspended' },
    { key:'all',       label:'📋 All'       },
  ];

  return (
    <div>
      <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {FILTERS.map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              filter === f.key
                ? 'bg-green-500 text-white shadow-md'
                : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-green-400'
            }`}>
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"/>
        </div>
      ) : sellers.length === 0 ? (
        <div className="text-center py-16">
          <Store size={48} className="text-gray-300 mx-auto mb-3"/>
          <p className="font-black text-gray-600 dark:text-gray-300 text-lg">No {filter} sellers</p>
          <p className="text-gray-400 text-sm mt-1">
            {filter === 'pending' ? 'No new applications to review.' : `No sellers with "${filter}" status.`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sellers.map(seller => (
            <div key={seller._id}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md">
                  <span className="text-white font-black text-xl">{seller.shopName?.[0]?.toUpperCase()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="font-black text-gray-800 dark:text-white">{seller.shopName}</h3>
                    <StatusBadge status={seller.status}/>
                    <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">
                      {seller.shopCategory}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 font-semibold">{seller.name} · {seller.phone}</p>
                  <p className="text-xs text-gray-400">{seller.email}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    📍 {seller.shopCity}, {seller.shopPincode} · Applied: {new Date(seller.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
                  </p>
                  {seller.gstNumber && <p className="text-xs text-gray-400 mt-0.5">GST: {seller.gstNumber}</p>}
                  {seller.rejectionReason && (
                    <p className="text-xs text-red-500 mt-1 font-semibold">Rejection: {seller.rejectionReason}</p>
                  )}
                </div>
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <button onClick={() => setSelected(seller)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl text-xs font-bold hover:bg-gray-200 transition-colors">
                    <Eye size={12}/> Details
                  </button>
                  {(seller.status === 'pending' || seller.status === 'rejected') && (
                    <button onClick={() => handleApprove(seller._id, seller.shopName)}
                      disabled={actionLoading === seller._id + '_approve'}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white rounded-xl text-xs font-bold transition-colors disabled:opacity-60">
                      {actionLoading === seller._id + '_approve'
                        ? <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                        : <CheckCircle size={12}/>}
                      Approve
                    </button>
                  )}
                  {seller.status === 'pending' && (
                    <button onClick={() => { setRejectModal(seller); setRejectReason(''); }}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-xl text-xs font-bold hover:bg-red-200 transition-colors">
                      <XCircle size={12}/> Reject
                    </button>
                  )}
                  {seller.status === 'approved' && (
                    <button onClick={() => handleSuspend(seller._id, seller.shopName)}
                      disabled={actionLoading === seller._id + '_suspend'}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-xl text-xs font-bold hover:bg-red-100 hover:text-red-600 transition-colors">
                      <Ban size={12}/> Suspend
                    </button>
                  )}
                  {seller.status === 'suspended' && (
                    <button onClick={() => handleApprove(seller._id, seller.shopName)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-green-100 text-green-700 rounded-xl text-xs font-bold hover:bg-green-200 transition-colors">
                      <RefreshCw size={12}/> Re-activate
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Seller Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700">
              <h2 className="font-black text-lg text-gray-800 dark:text-white">Seller Details</h2>
              <button onClick={() => setSelected(null)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700"><X size={18}/></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <span className="text-white font-black text-2xl">{selected.shopName?.[0]?.toUpperCase()}</span>
                </div>
                <div>
                  <h3 className="font-black text-xl text-gray-800 dark:text-white">{selected.shopName}</h3>
                  <StatusBadge status={selected.status}/>
                </div>
              </div>
              {[
                { label:'Owner Name', value: selected.name },
                { label:'Email',      value: selected.email },
                { label:'Phone',      value: selected.phone },
                { label:'Category',   value: selected.shopCategory },
                { label:'Address',    value: `${selected.shopAddress}, ${selected.shopCity} - ${selected.shopPincode}` },
                { label:'GST',        value: selected.gstNumber || 'Not provided' },
                { label:'PAN',        value: selected.panNumber || 'Not provided' },
                { label:'Applied On', value: new Date(selected.createdAt).toLocaleString('en-IN') },
                { label:'Description',value: selected.shopDescription || 'Not provided' },
              ].map(row => (
                <div key={row.label} className="flex gap-3">
                  <span className="text-xs font-black text-gray-500 w-28 flex-shrink-0 pt-0.5">{row.label}</span>
                  <span className="text-sm text-gray-700 dark:text-gray-200 font-semibold">{row.value}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3 p-5 border-t border-gray-100 dark:border-gray-700">
              <button onClick={() => setSelected(null)}
                className="flex-1 py-2.5 border-2 border-gray-200 dark:border-gray-600 rounded-xl font-bold text-gray-700 dark:text-gray-200">
                Close
              </button>
              {['pending','rejected','suspended'].includes(selected.status) && (
                <button onClick={() => handleApprove(selected._id, selected.shopName)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-green-500 hover:bg-green-600 text-white font-black rounded-xl">
                  <CheckCircle size={15}/> Approve
                </button>
              )}
              {selected.status === 'pending' && (
                <button onClick={() => { setSelected(null); setRejectModal(selected); setRejectReason(''); }}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-500 hover:bg-red-600 text-white font-black rounded-xl">
                  <XCircle size={15}/> Reject
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md p-6">
            <h3 className="font-black text-lg text-gray-800 dark:text-white mb-1">Reject Seller Application</h3>
            <p className="text-sm text-gray-500 mb-4">
              Rejecting <strong>{rejectModal.shopName}</strong>. Provide a reason.
            </p>
            <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)}
              placeholder="e.g. Incomplete info, Invalid GST, Unclear address..."
              rows={4}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-red-400 text-sm text-gray-700 dark:text-white resize-none"/>
            <div className="flex gap-3 mt-4">
              <button onClick={() => { setRejectModal(null); setRejectReason(''); }}
                className="flex-1 py-2.5 border-2 border-gray-200 dark:border-gray-600 rounded-xl font-bold text-gray-700 dark:text-gray-200">
                Cancel
              </button>
              <button onClick={handleReject} disabled={actionLoading.includes('_reject')}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-500 hover:bg-red-600 text-white font-black rounded-xl disabled:opacity-70">
                {actionLoading.includes('_reject')
                  ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                  : <><XCircle size={15}/> Confirm Reject</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// TAB 3 — Delivery Boys Management
// ═══════════════════════════════════════════════════════════════
const DeliveryBoysTab = () => {
  const [deliveryBoys, setDeliveryBoys]     = useState([]);
  const [loading, setLoading]               = useState(true);
  const [filter, setFilter]                 = useState('pending');
  const [selected, setSelected]             = useState(null);
  const [rejectModal, setRejectModal]       = useState(null);
  const [rejectReason, setRejectReason]     = useState('');
  const [actionLoading, setActionLoading]   = useState('');

  const fetchDeliveryBoys = async (status) => {
    setLoading(true);
    try {
      const data = await getDeliveryBoysAdmin(status === 'all' ? {} : { status });
      setDeliveryBoys(Array.isArray(data) ? data : data.deliveryBoys || []);
    } catch { toast.error('Failed to load delivery boys'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchDeliveryBoys(filter); }, [filter]);

  const handleApprove = async (id, name) => {
    setActionLoading(id + '_approve');
    try {
      await approveDeliveryBoy(id);
      toast.success(`✅ ${name} approved!`);
      fetchDeliveryBoys(filter);
      setSelected(null);
    } catch { toast.error('Failed to approve'); }
    finally { setActionLoading(''); }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) { toast.error('Please enter a rejection reason'); return; }
    setActionLoading('reject');
    try {
      await rejectDeliveryBoy(rejectModal._id, rejectReason);
      toast.success('Delivery boy rejected');
      await fetchDeliveryBoys(filter);
    } catch {
      toast.error('Failed to reject');
    } finally {
      setActionLoading('');
      setRejectModal(null);
    }
  };

  const handleSuspend = async (id, name) => {
    if (!confirm(`Suspend ${name}?`)) return;
    setActionLoading(id + '_suspend');
    try {
      await suspendDeliveryBoy(id);
      toast.success(`${name} suspended`);
      fetchDeliveryBoys(filter);
      setSelected(null);
    } catch { toast.error('Failed to suspend'); }
    finally { setActionLoading(''); }
  };

  const FILTERS = [
    { key:'pending',   label:'⏳ Pending'   },
    { key:'approved',  label:'✅ Approved'  },
    { key:'suspended', label:'🚫 Suspended' },
    { key:'all',       label:'📋 All'       },
  ];

  return (
    <div>
      <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {FILTERS.map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              filter === f.key
                ? 'bg-blue-500 text-white shadow-md'
                : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-blue-400'
            }`}>
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"/>
        </div>
      ) : deliveryBoys.length === 0 ? (
        <div className="text-center py-16">
          <Truck size={48} className="text-gray-300 mx-auto mb-3"/>
          <p className="font-black text-gray-600 dark:text-gray-300 text-lg">No {filter} delivery boys</p>
          <p className="text-gray-400 text-sm mt-1">
            {filter === 'pending' ? 'No new applications to review.' : `No delivery boys with "${filter}" status.`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {deliveryBoys.map(delivery => (
            <div key={delivery._id}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md">
                  <span className="text-white font-black text-xl">{delivery.name?.[0]?.toUpperCase()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="font-black text-gray-800 dark:text-white">{delivery.name}</h3>
                    <StatusBadge status={delivery.status}/>
                    <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full font-bold">
                      {delivery.vehicleType} · {delivery.zone}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 font-semibold">{delivery.phone}</p>
                  <p className="text-xs text-gray-400">{delivery.email}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    🚗 {delivery.vehicleNumber} · Applied: {new Date(delivery.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {delivery.isOnline ? (
                      <span className="text-green-600 font-bold">🟢 Online</span>
                    ) : (
                      <span className="text-gray-400">⚫ Offline</span>
                    )} · Deliveries: {delivery.totalDeliveries || 0}
                  </p>
                  {delivery.rejectionReason && (
                    <p className="text-xs text-red-500 mt-1 font-semibold">Rejection: {delivery.rejectionReason}</p>
                  )}
                </div>
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <button onClick={() => setSelected(delivery)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl text-xs font-bold hover:bg-gray-200 transition-colors">
                    <Eye size={12}/> Details
                  </button>
                  {(delivery.status === 'pending' || delivery.status === 'rejected') && (
                    <button onClick={() => handleApprove(delivery._id, delivery.name)}
                      disabled={actionLoading === delivery._id + '_approve'}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-xs font-bold transition-colors disabled:opacity-60">
                      {actionLoading === delivery._id + '_approve'
                        ? <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                        : <CheckCircle size={12}/>}
                      Approve
                    </button>
                  )}
                  {delivery.status === 'pending' && (
                    <button onClick={() => setRejectModal(delivery)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-xl text-xs font-bold hover:bg-red-200 transition-colors">
                      <XCircle size={12}/> Reject
                    </button>
                  )}
                  {delivery.status === 'approved' && (
                    <button onClick={() => handleSuspend(delivery._id, delivery.name)}
                      disabled={actionLoading === delivery._id + '_suspend'}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-xl text-xs font-bold hover:bg-red-100 hover:text-red-600 transition-colors disabled:opacity-60">
                      {actionLoading === delivery._id + '_suspend'
                        ? <div className="w-3 h-3 border-2 border-gray-600 dark:border-gray-300 border-t-transparent rounded-full animate-spin"/>
                        : <Ban size={12}/>}
                      Suspend
                    </button>
                  )}
                  {delivery.status === 'suspended' && (
                    <button onClick={() => handleApprove(delivery._id, delivery.name)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-xl text-xs font-bold hover:bg-blue-200 transition-colors">
                      <RefreshCw size={12}/> Re-activate
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delivery Boy Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700">
              <h2 className="font-black text-lg text-gray-800 dark:text-white">Delivery Partner Details</h2>
              <button onClick={() => setSelected(null)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700"><X size={18}/></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <span className="text-white font-black text-2xl">{selected.name?.[0]?.toUpperCase()}</span>
                </div>
                <div>
                  <h3 className="font-black text-xl text-gray-800 dark:text-white">{selected.name}</h3>
                  <StatusBadge status={selected.status}/>
                </div>
              </div>
              {[
                { label:'Phone',       value: selected.phone },
                { label:'Email',       value: selected.email },
                { label:'Vehicle',     value: `${selected.vehicleType} (${selected.vehicleNumber})` },
                { label:'Zone',        value: selected.zone },
                { label:'Status',      value: selected.isOnline ? '🟢 Online' : '⚫ Offline' },
                { label:'Deliveries',  value: selected.totalDeliveries || 0 },
                { label:'Rating',      value: selected.rating ? `${selected.rating.toFixed(1)} ⭐` : 'No ratings yet' },
                { label:'Applied On',  value: new Date(selected.createdAt).toLocaleString('en-IN') },
              ].map(row => (
                <div key={row.label} className="flex gap-3">
                  <span className="text-xs font-black text-gray-500 w-28 flex-shrink-0 pt-0.5">{row.label}</span>
                  <span className="text-sm text-gray-700 dark:text-gray-200 font-semibold">{row.value}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3 p-5 border-t border-gray-100 dark:border-gray-700">
              <button onClick={() => setSelected(null)}
                className="flex-1 py-2.5 border-2 border-gray-200 dark:border-gray-600 rounded-xl font-bold text-gray-700 dark:text-gray-200">
                Close
              </button>
              {['pending','rejected','suspended'].includes(selected.status) && (
                <button onClick={() => handleApprove(selected._id, selected.name)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-blue-500 hover:bg-blue-600 text-white font-black rounded-xl">
                  <CheckCircle size={15}/> Approve
                </button>
              )}
              {selected.status === 'pending' && (
                <button onClick={() => { setSelected(null); setRejectModal(selected); setRejectReason(''); }}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-500 hover:bg-red-600 text-white font-black rounded-xl">
                  <XCircle size={15}/> Reject
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md p-6">
            <h3 className="font-black text-lg text-gray-800 dark:text-white mb-1">Reject Delivery Partner Application</h3>
            <p className="text-sm text-gray-500 mb-4">
              Rejecting <strong>{rejectModal.name}</strong>. Provide a reason.
            </p>
            <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)}
              placeholder="e.g. Incomplete documents, Invalid vehicle number, Cannot serve zone..."
              rows={4}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-red-400 text-sm text-gray-700 dark:text-white resize-none"/>
            <div className="flex gap-3 mt-4">
              <button onClick={() => { setRejectModal(null); setRejectReason(''); }}
                className="flex-1 py-2.5 border-2 border-gray-200 dark:border-gray-600 rounded-xl font-bold text-gray-700 dark:text-gray-200">
                Cancel
              </button>
              <button onClick={handleReject} disabled={actionLoading.includes('_reject')}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-500 hover:bg-red-600 text-white font-black rounded-xl disabled:opacity-70">
                {actionLoading.includes('_reject')
                  ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                  : <><XCircle size={15}/> Confirm Reject</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// TAB 4 — Products Management
// ═══════════════════════════════════════════════════════════════
const ProductsTab = () => {
  const [products, setProducts]      = useState([]);
  const [loading, setLoading]        = useState(true);
  const [showModal, setShowModal]    = useState(false);
  const [editingProduct, setEditing] = useState(null);
  const [form, setForm]              = useState(EMPTY_FORM);
  const [saving, setSaving]          = useState(false);
  const [flashModal, setFlashModal]  = useState(null);
  const [flashForm, setFlashForm]    = useState({ salePrice: '', endsAt: '' });
  const [flashSaving, setFlashSaving] = useState(false);

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    try { setProducts(await getProducts({})); }
    catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  };

  const openAdd  = () => { setForm(EMPTY_FORM); setEditing(null); setShowModal(true); };
  const openEdit = (p) => {
    setForm({
      ...p,
      price:           p.price?.toString(),
      discountedPrice: p.discountedPrice?.toString() || '',
      stock:           p.stock?.toString(),
      subCategory:     p.subCategory || '',
      tags:            p.tags || [],
      tagsInput:       (p.tags || []).join(', '),
      flashSalePrice:  '',
      flashSaleEndsAt: '',
    });
    setEditing(p); setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.price) { toast.error('Name and price required'); return; }
    setSaving(true);
    try {
      const { tagsInput: _ti, ...formRest } = form;
      const payload = {
        ...formRest,
        price:           Number(form.price),
        discountedPrice: Number(form.discountedPrice) || undefined,
        stock:           Number(form.stock) || 0,
        tags:            form.tags || [],
      };
      delete payload.flashSalePrice;
      delete payload.flashSaleEndsAt;

      let saved;
      if (editingProduct) {
        saved = await updateProduct(editingProduct._id, payload);
        toast.success('Product updated!');
      } else {
        saved = await createProduct(payload);
        toast.success('Product added!');
      }

      // Start flash sale if fields are set
      if (form.flashSalePrice && form.flashSaleEndsAt) {
        await axios.post(`/api/products/${saved._id}/flash-sale`, {
          salePrice: Number(form.flashSalePrice),
          endsAt:    form.flashSaleEndsAt,
        });
        toast.success('⚡ Flash sale activated!');
      }

      setShowModal(false);
      fetchProducts();
    } catch { toast.error('Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await deleteProduct(id);
      setProducts(p => p.filter(x => x._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Delete failed'); }
  };

  const handleStartFlashSale = async () => {
    if (!flashForm.salePrice || !flashForm.endsAt) {
      toast.error('Sale price and end time required');
      return;
    }
    setFlashSaving(true);
    try {
      await axios.post(`/api/products/${flashModal._id}/flash-sale`, {
        salePrice: Number(flashForm.salePrice),
        endsAt:    flashForm.endsAt,
      });
      toast.success('⚡ Flash sale started!');
      setFlashModal(null);
      setFlashForm({ salePrice: '', endsAt: '' });
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start flash sale');
    } finally { setFlashSaving(false); }
  };

  const handleEndFlashSale = async (product) => {
    if (!confirm(`End flash sale for ${product.name}?`)) return;
    try {
      await axios.delete(`/api/products/${product._id}/flash-sale`);
      toast.success('Flash sale ended, price restored');
      fetchProducts();
    } catch { toast.error('Failed to end flash sale'); }
  };

  const isFlashActive = (p) =>
    p.flashSale?.active && p.flashSale?.endsAt && new Date(p.flashSale.endsAt) > new Date();

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-gray-500 dark:text-gray-400">{products.length} products total</p>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl text-sm transition-all shadow-md">
          <Plus size={15}/> Add Product
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"/>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  {['Product','Category','Price','Stock','Seller','Featured','Flash','Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-black text-gray-500 dark:text-gray-300 uppercase whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {products.map(p => (
                  <tr key={p._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.image} alt={p.name}
                          className="w-10 h-10 rounded-xl object-contain bg-gray-100 dark:bg-gray-600 p-1 flex-shrink-0"
                          onError={e=>{e.target.src='https://via.placeholder.com/40/f0fdf4/16a34a?text=?'}}/>
                        <span className="font-semibold text-gray-800 dark:text-white truncate max-w-[140px]">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs font-bold px-2 py-0.5 rounded-full">
                        {p.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`font-bold ${isFlashActive(p) ? 'text-red-600' : 'text-gray-800 dark:text-white'}`}>
                        ₹{p.discountedPrice || p.price}
                      </span>
                      {p.discountedPrice && (
                        <span className="text-xs text-gray-400 line-through ml-1">₹{p.price}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-bold ${p.stock > 10 ? 'text-green-600' : p.stock > 0 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {p.stock > 0 ? p.stock : 'Out'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">{p.sellerName || 'Admin'}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${p.isFeatured ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500'}`}>
                        {p.isFeatured ? '⭐ Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {isFlashActive(p) ? (
                        <button onClick={() => handleEndFlashSale(p)}
                          className="flex items-center gap-1 text-[10px] bg-orange-100 dark:bg-orange-900/30 text-orange-600 px-2 py-1 rounded-full font-black hover:bg-orange-200 transition-colors">
                          <Zap size={9} fill="currentColor"/> END
                        </button>
                      ) : (
                        <button onClick={() => { setFlashModal(p); setFlashForm({ salePrice: '', endsAt: '' }); }}
                          className="flex items-center gap-1 text-[10px] bg-gray-100 dark:bg-gray-700 text-gray-500 px-2 py-1 rounded-full font-bold hover:bg-orange-100 hover:text-orange-600 transition-colors">
                          <Zap size={9}/> Start
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 text-blue-500">
                          <Edit2 size={13}/>
                        </button>
                        <button onClick={() => handleDelete(p._id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500">
                          <Trash2 size={13}/>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Flash Sale Modal ── */}
      {flashModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/20 rounded-xl flex items-center justify-center">
                <Zap size={20} className="text-orange-500" fill="currentColor"/>
              </div>
              <div>
                <h3 className="font-black text-gray-800 dark:text-white">Start Flash Sale</h3>
                <p className="text-xs text-gray-500 truncate max-w-[200px]">{flashModal.name}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-500 mb-1 block">
                  Flash Sale Price (₹) *
                  <span className="ml-2 text-gray-400 font-normal">Original: ₹{flashModal.price}</span>
                </label>
                <input type="number" value={flashForm.salePrice}
                  onChange={e => setFlashForm(p => ({ ...p, salePrice: e.target.value }))}
                  placeholder={`Less than ₹${flashModal.price}`}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm focus:outline-none focus:border-orange-400 text-gray-700 dark:text-white"/>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 mb-1 block">Sale Ends At *</label>
                <input type="datetime-local" value={flashForm.endsAt}
                  onChange={e => setFlashForm(p => ({ ...p, endsAt: e.target.value }))}
                  min={new Date().toISOString().slice(0, 16)}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm focus:outline-none focus:border-orange-400 text-gray-700 dark:text-white"/>
              </div>
              {flashForm.salePrice && flashModal.price && (
                <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-3">
                  <p className="text-xs font-bold text-orange-600 dark:text-orange-400">
                    Discount: {Math.round(((flashModal.price - Number(flashForm.salePrice)) / flashModal.price) * 100)}% off
                    · Saving ₹{(flashModal.price - Number(flashForm.salePrice)).toFixed(0)}
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-5">
              <button onClick={() => setFlashModal(null)}
                className="flex-1 py-2.5 border-2 border-gray-200 dark:border-gray-600 rounded-xl font-bold text-gray-700 dark:text-gray-200">
                Cancel
              </button>
              <button onClick={handleStartFlashSale} disabled={flashSaving}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-black rounded-xl disabled:opacity-70">
                {flashSaving
                  ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                  : <><Zap size={15} fill="white"/> Start Flash Sale</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Add/Edit Product Modal ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700">
              <h2 className="font-black text-lg text-gray-800 dark:text-white">
                {editingProduct ? 'Edit Product' : 'Add Product'}
              </h2>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700">
                <X size={18}/>
              </button>
            </div>
            <div className="p-5 space-y-3">
              {[
                { k:'name',            label:'Product Name *',       ph:'e.g. Alphonso Mangoes'   },
                { k:'price',           label:'Original Price (₹) *', ph:'99',    type:'number'     },
                { k:'discountedPrice', label:'Discounted Price (₹)', ph:'79',    type:'number'     },
                { k:'unit',            label:'Unit',                 ph:'1 kg / 500g / 6 pcs'     },
                { k:'stock',           label:'Stock Qty',            ph:'100',   type:'number'     },
                { k:'image',           label:'Image URL',            ph:'https://...'              },
                { k:'description',     label:'Description',          ph:'Short description...'    },
              ].map(f => (
                <div key={f.k}>
                  <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">{f.label}</label>
                  <input type={f.type || 'text'} value={form[f.k] || ''}
                    onChange={e => setForm(p => ({ ...p, [f.k]: e.target.value }))}
                    placeholder={f.ph}
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm focus:outline-none focus:border-green-500 text-gray-700 dark:text-white"/>
                </div>
              ))}

              <div>
                <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Category</label>
                <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value, subCategory: '' }))}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:border-green-500 text-gray-700 dark:text-white">
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">
                  Sub Category <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <select
                  value={form.subCategory || ''}
                  onChange={e => setForm(p => ({ ...p, subCategory: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:border-green-500 text-gray-700 dark:text-white"
                >
                  <option value="">-- Select Sub Category --</option>
                  {(SUBCATEGORY_MAP[form.category] || []).map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Search Keywords — hidden from customers */}
              <div>
                <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">
                  Search Keywords
                  <span className="ml-1 text-gray-400 font-normal">(hidden from customers)</span>
                </label>
                <input
                  type="text"
                  value={form.tagsInput || ''}
                  onChange={e => setForm(p => ({
                    ...p,
                    tagsInput: e.target.value,
                    tags: e.target.value.split(',').map(t => t.trim().toLowerCase()).filter(Boolean),
                  }))}
                  placeholder="e.g. aam, mango, kairi, आम, keri, ambaa"
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-500 bg-gray-50 dark:bg-gray-700/50 text-sm focus:outline-none focus:border-green-500 text-gray-700 dark:text-white"
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  Separate with commas. Add local names, Hindi/Maithili names, alternate spellings — customers won't see these but will find the product when searching.
                </p>
                {form.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {form.tags.map(tag => (
                      <span key={tag} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 text-[10px] font-semibold rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={!!form.isFeatured}
                    onChange={e => setForm(p => ({ ...p, isFeatured: e.target.checked }))}
                    className="accent-green-500 w-4 h-4"/>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">⭐ Featured</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={!!form.isExpress}
                    onChange={e => setForm(p => ({ ...p, isExpress: e.target.checked }))}
                    className="accent-green-500 w-4 h-4"/>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">⚡ Express</span>
                </label>
              </div>

              {/* Flash Sale section */}
              <div className="border-t border-gray-100 dark:border-gray-700 pt-3 mt-1">
                <p className="text-xs font-black text-orange-500 mb-2 flex items-center gap-1">
                  <Zap size={12} fill="currentColor"/> Flash Sale (optional)
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Flash Price (₹)</label>
                    <input type="number" value={form.flashSalePrice || ''}
                      onChange={e => setForm(p => ({ ...p, flashSalePrice: e.target.value }))}
                      placeholder="Sale price"
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm focus:outline-none focus:border-orange-400 text-gray-700 dark:text-white"/>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Ends At</label>
                    <input type="datetime-local" value={form.flashSaleEndsAt || ''}
                      onChange={e => setForm(p => ({ ...p, flashSaleEndsAt: e.target.value }))}
                      min={new Date().toISOString().slice(0, 16)}
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm focus:outline-none focus:border-orange-400 text-gray-700 dark:text-white"/>
                  </div>
                </div>
                <p className="text-[10px] text-gray-400 mt-1">Leave blank to skip flash sale</p>
              </div>
            </div>

            <div className="flex gap-3 p-5 border-t border-gray-100 dark:border-gray-700">
              <button onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 border-2 border-gray-200 dark:border-gray-600 rounded-xl font-bold text-gray-700 dark:text-gray-200">
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl disabled:opacity-70">
                {saving
                  ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                  : <><Save size={13}/> Save</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// TAB 4 — Coupons Management
// ═══════════════════════════════════════════════════════════════
const CouponsTab = () => {
  const [coupons, setCoupons]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState({
    code:'', type:'percent', value:'', minOrder:'',
    maxDiscount:'', usageLimit:'', expiresAt:'',
  });

  useEffect(() => { fetchCoupons(); }, []);

  const fetchCoupons = async () => {
    try {
      const res = await axios.get('/api/coupons');
      setCoupons(res.data);
    } catch { toast.error('Failed to load coupons'); }
    finally { setLoading(false); }
  };

  const handleCreate = async () => {
    if (!form.code || !form.value) { toast.error('Code and value required'); return; }
    try {
      await axios.post('/api/coupons', form);
      toast.success('Coupon created!');
      setShowForm(false);
      setForm({ code:'', type:'percent', value:'', minOrder:'', maxDiscount:'', usageLimit:'', expiresAt:'' });
      fetchCoupons();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create'); }
  };

  const handleToggle = async (id, isActive) => {
    try {
      await axios.patch(`/api/coupons/${id}`, { isActive: !isActive });
      fetchCoupons();
    } catch { toast.error('Failed to update'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this coupon?')) return;
    try {
      await axios.delete(`/api/coupons/${id}`);
      setCoupons(p => p.filter(c => c._id !== id));
      toast.success('Coupon deleted');
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-gray-500 dark:text-gray-400">{coupons.length} coupons</p>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-bold text-sm rounded-xl transition-colors shadow-md">
          <Plus size={15}/> Add Coupon
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-5 mb-5 border border-gray-200 dark:border-gray-600">
          <h3 className="font-black text-gray-800 dark:text-white mb-4">New Coupon</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { key:'code',        label:'Code *',        ph:'e.g. SAVE20',          type:'text'   },
              { key:'value',       label:'Value *',       ph:'e.g. 20',              type:'number' },
              { key:'minOrder',    label:'Min Order (₹)', ph:'e.g. 200',             type:'number' },
              { key:'maxDiscount', label:'Max Discount',  ph:'e.g. 100',             type:'number' },
              { key:'usageLimit',  label:'Usage Limit',   ph:'Blank = unlimited',    type:'number' },
              { key:'expiresAt',   label:'Expires At',    ph:'',                     type:'date'   },
            ].map(f => (
              <div key={f.key}>
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">{f.label}</label>
                <input type={f.type} placeholder={f.ph} value={form[f.key]}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm text-gray-700 dark:text-white focus:outline-none focus:border-green-500"/>
              </div>
            ))}
            <div className="col-span-2">
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Type *</label>
              <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-700 dark:text-white focus:outline-none focus:border-green-500">
                <option value="percent">Percentage (%) off</option>
                <option value="flat">Flat (₹) off</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={handleCreate}
              className="flex-1 py-2.5 bg-green-500 hover:bg-green-600 text-white font-black rounded-xl text-sm">
              Create Coupon
            </button>
            <button onClick={() => setShowForm(false)}
              className="px-5 py-2.5 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 font-bold rounded-xl text-sm">
              Cancel
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-10">
          <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"/>
        </div>
      ) : coupons.length === 0 ? (
        <div className="text-center py-10 text-gray-400">
          <p className="text-4xl mb-3">🏷️</p>
          <p className="font-bold">No coupons yet. Create your first one!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {coupons.map(c => (
            <div key={c._id}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 flex items-center justify-between gap-3 flex-wrap shadow-sm">
              <div className="flex items-center gap-3">
                <div className="bg-green-50 dark:bg-green-900/20 rounded-xl px-3 py-2">
                  <span className="font-black text-green-600 dark:text-green-400 tracking-widest text-sm">
                    {c.code}
                  </span>
                </div>
                <div>
                  <p className="font-bold text-gray-800 dark:text-white text-sm">
                    {c.type === 'flat' ? `₹${c.value} off` : `${c.value}% off`}
                    {c.maxDiscount ? ` (max ₹${c.maxDiscount})` : ''}
                  </p>
                  <p className="text-xs text-gray-400">
                    Min: ₹{c.minOrder || 0}
                    {c.usageLimit ? ` · ${c.usedCount}/${c.usageLimit} used` : ` · ${c.usedCount} used`}
                    {c.expiresAt ? ` · Expires ${new Date(c.expiresAt).toLocaleDateString('en-IN')}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleToggle(c._id, c.isActive)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                    c.isActive
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-500'
                  }`}>
                  {c.isActive ? '✓ Active' : '✗ Inactive'}
                </button>
                <button onClick={() => handleDelete(c._id)}
                  className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                  <Trash2 size={14}/>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// MAIN ADMIN PAGE
// ═══════════════════════════════════════════════════════════════
const TABS = [
  { key:'dashboard',     label:'📊 Dashboard',         icon:<TrendingUp size={15}/> },
  { key:'sellers',       label:'🏪 Sellers',           icon:<Store size={15}/>      },
  { key:'deliveryBoys',  label:'🚗 Delivery Partners', icon:<Truck size={15}/>      },
  { key:'products',      label:'📦 Products',          icon:<Package size={15}/>    },
  { key:'coupons',       label:'🏷️ Coupons',           icon:<span>🏷️</span>         },
];

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-800 dark:text-white">⚙️ Admin Panel</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage MithilaGrocery — sellers, delivery partners & products</p>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="w-full overflow-x-auto mb-6">
        <div className="flex flex-nowrap gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-2xl min-w-full">
          {TABS.map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all whitespace-nowrap
                ${activeTab === tab.key
                  ? 'bg-white dark:bg-gray-700 text-gray-800 dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'dashboard'    && <DashboardTab/>}
      {activeTab === 'sellers'      && <SellersTab/>}
      {activeTab === 'deliveryBoys' && <DeliveryBoysTab/>}
      {activeTab === 'products'     && <ProductsTab/>}
      {activeTab === 'coupons'      && <CouponsTab/>}
    </div>
  );
};

export default AdminPage;