// frontend/src/pages/ProfilePage.jsx
import React, { useState, useEffect } from 'react';
import {
  User, Mail, Phone, Lock, Eye, EyeOff,
  CheckCircle, Package, ShoppingBag, Heart,
  Edit3, Save, X, ChevronRight, Gift,
  MapPin, Plus, Trash2, Home, Briefcase, Star
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getOrders } from '../api/orders';
import axios from 'axios';
import toast from 'react-hot-toast';

// ── Label icon helper ─────────────────────────────────────────
const LabelIcon = ({ label }) => {
  if (label === 'Office') return <Briefcase size={13} />;
  if (label === 'Other')  return <Star size={13} />;
  return <Home size={13} />;
};

// ── Address Card ──────────────────────────────────────────────
const AddressCard = ({ addr, onEdit, onDelete, onSetDefault }) => (
  <div className={`relative rounded-2xl border-2 p-4 transition-all ${
    addr.isDefault
      ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
      : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800'
  }`}>
    {addr.isDefault && (
      <span className="absolute top-3 right-3 text-[10px] bg-green-500 text-white font-black px-2 py-0.5 rounded-full">
        DEFAULT
      </span>
    )}
    <div className="flex items-center gap-2 mb-2">
      <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full ${
        addr.isDefault
          ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300'
          : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
      }`}>
        <LabelIcon label={addr.label} /> {addr.label}
      </span>
    </div>
    <p className="text-sm font-bold text-gray-800 dark:text-white">{addr.street}</p>
    <p className="text-sm text-gray-500 dark:text-gray-400">
      {addr.city}{addr.state ? `, ${addr.state}` : ''} — {addr.pincode}
    </p>

    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
      {!addr.isDefault && (
        <button onClick={() => onSetDefault(addr._id)}
          className="text-xs font-bold text-green-600 dark:text-green-400 hover:underline">
          Set as Default
        </button>
      )}
      <button onClick={() => onEdit(addr)}
        className="flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline ml-auto">
        <Edit3 size={11} /> Edit
      </button>
      <button onClick={() => onDelete(addr._id)}
        className="flex items-center gap-1 text-xs font-bold text-red-500 hover:underline">
        <Trash2 size={11} /> Delete
      </button>
    </div>
  </div>
);

// ── Address Form Modal ────────────────────────────────────────
const AddressModal = ({ existing, onSave, onClose }) => {
  const [form, setForm] = useState({
    label:     existing?.label     || 'Home',
    street:    existing?.street    || '',
    city:      existing?.city      || '',
    state:     existing?.state     || '',
    pincode:   existing?.pincode   || '',
    isDefault: existing?.isDefault || false,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!form.street.trim() || !form.city.trim() || !form.pincode.trim()) {
      toast.error('Street, city and pincode are required');
      return;
    }
    setSaving(true);
    try {
      let res;
      if (existing?._id) {
        res = await axios.put(`/api/auth/addresses/${existing._id}`, form);
      } else {
        res = await axios.post('/api/auth/addresses', form);
      }
      onSave(res.data.addresses);
      toast.success(existing ? 'Address updated!' : 'Address saved!');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save address');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700">
          <h3 className="font-black text-gray-800 dark:text-white">
            {existing ? 'Edit Address' : 'Add New Address'}
          </h3>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-3">
          {/* Label selector */}
          <div>
            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 block">Label</label>
            <div className="flex gap-2">
              {['Home', 'Office', 'Other'].map(l => (
                <button key={l} type="button"
                  onClick={() => setForm(p => ({ ...p, label: l }))}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border-2 transition-all ${
                    form.label === l
                      ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                      : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300'
                  }`}>
                  <LabelIcon label={l} /> {l}
                </button>
              ))}
            </div>
          </div>

          {/* Street */}
          <div>
            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Street Address *</label>
            <textarea value={form.street} onChange={e => setForm(p => ({ ...p, street: e.target.value }))}
              placeholder="House no, Road, Area, Landmark" rows={2}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm text-gray-800 dark:text-white focus:outline-none focus:border-green-500 resize-none" />
          </div>

          {/* City + State */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">City *</label>
              <input value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))}
                placeholder="e.g. Mumbai"
                className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm text-gray-800 dark:text-white focus:outline-none focus:border-green-500" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">State</label>
              <input value={form.state} onChange={e => setForm(p => ({ ...p, state: e.target.value }))}
                placeholder="e.g. Maharashtra"
                className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm text-gray-800 dark:text-white focus:outline-none focus:border-green-500" />
            </div>
          </div>

          {/* Pincode */}
          <div>
            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Pincode *</label>
            <input value={form.pincode} onChange={e => setForm(p => ({ ...p, pincode: e.target.value }))}
              placeholder="6-digit pincode" maxLength={6}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm text-gray-800 dark:text-white focus:outline-none focus:border-green-500" />
          </div>

          {/* Set as default */}
          <label className="flex items-center gap-2 cursor-pointer pt-1">
            <input type="checkbox" checked={form.isDefault}
              onChange={e => setForm(p => ({ ...p, isDefault: e.target.checked }))}
              className="accent-green-500 w-4 h-4" />
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Set as default address</span>
          </label>
        </div>

        <div className="flex gap-3 p-5 border-t border-gray-100 dark:border-gray-700">
          <button onClick={onClose}
            className="flex-1 py-2.5 border-2 border-gray-200 dark:border-gray-600 rounded-xl font-bold text-gray-700 dark:text-gray-200">
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-green-500 hover:bg-green-600 disabled:opacity-70 text-white font-black rounded-xl transition-all">
            {saving
              ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              : <><Save size={14} /> Save Address</>}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Addresses Tab ─────────────────────────────────────────────
const AddressesTab = () => {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing]     = useState(null);

  useEffect(() => {
    axios.get('/api/auth/addresses')
      .then(res => setAddresses(res.data.addresses || []))
      .catch(() => toast.error('Failed to load addresses'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this address?')) return;
    try {
      const res = await axios.delete(`/api/auth/addresses/${id}`);
      setAddresses(res.data.addresses);
      toast.success('Address deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleSetDefault = async (id) => {
    try {
      const res = await axios.patch(`/api/auth/addresses/${id}/default`);
      setAddresses(res.data.addresses);
      toast.success('Default address updated');
    } catch {
      toast.error('Failed to update');
    }
  };

  const openAdd  = () => { setEditing(null); setShowModal(true); };
  const openEdit = (addr) => { setEditing(addr); setShowModal(true); };

  if (loading) return (
    <div className="flex justify-center py-12">
      <div className="w-7 h-7 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-black text-gray-800 dark:text-white">Saved Addresses</h2>
        <button onClick={openAdd}
          className="flex items-center gap-1.5 px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-bold text-sm rounded-xl transition-all">
          <Plus size={14} /> Add Address
        </button>
      </div>

      {addresses.length === 0 ? (
        <div className="text-center py-10">
          <div className="w-14 h-14 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <MapPin size={24} className="text-gray-400" />
          </div>
          <p className="font-bold text-gray-600 dark:text-gray-300">No saved addresses yet</p>
          <p className="text-sm text-gray-400 mt-1">Add your Home or Office for faster checkout</p>
          <button onClick={openAdd}
            className="mt-4 px-6 py-2.5 bg-green-500 hover:bg-green-600 text-white font-bold text-sm rounded-xl transition-all">
            + Add Your First Address
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map(addr => (
            <AddressCard
              key={addr._id}
              addr={addr}
              onEdit={openEdit}
              onDelete={handleDelete}
              onSetDefault={handleSetDefault}
            />
          ))}
        </div>
      )}

      {showModal && (
        <AddressModal
          existing={editing}
          onSave={setAddresses}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
};

// ══════════════════════════════════════════════════════════════
// MAIN PROFILE PAGE
// ══════════════════════════════════════════════════════════════
const STATUS_CONFIG = {
  pending:          { color: 'text-yellow-600', label: 'Order Placed'     },
  confirmed:        { color: 'text-blue-600',   label: 'Confirmed'        },
  packed:           { color: 'text-indigo-600', label: 'Packed'           },
  out_for_delivery: { color: 'text-orange-600', label: 'Out for Delivery' },
  delivered:        { color: 'text-green-600',  label: 'Delivered'        },
  cancelled:        { color: 'text-red-600',    label: 'Cancelled'        },
};

const ProfilePage = () => {
  const { user, logout }            = useAuth();
  const navigate                    = useNavigate();
  const [orders, setOrders]         = useState([]);
  const [activeTab, setActiveTab]   = useState('profile');

  const [editing, setEditing]       = useState(false);
  const [saving, setSaving]         = useState(false);
  const [form, setForm]             = useState({ name: '', phone: '' });

  const [pwForm, setPwForm]         = useState({ current: '', newPw: '', confirm: '' });
  const [showPw, setShowPw]         = useState({ current: false, new: false, confirm: false });
  const [changingPw, setChangingPw] = useState(false);

  const [wishlistCount, setWishlistCount] = useState(0);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    setForm({ name: user.name || '', phone: user.phone || '' });
    getOrders().then(setOrders).catch(() => {});
    const wl = JSON.parse(localStorage.getItem('apnaration_wishlist') || '[]');
    setWishlistCount(wl.length);
  }, [user]);

  const handleSaveProfile = async () => {
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    setSaving(true);
    try {
      const res = await axios.put('/api/auth/profile', form);
      const stored  = JSON.parse(localStorage.getItem('apnaration_user') || '{}');
      const updated = { ...stored, name: res.data.user.name, phone: res.data.user.phone };
      localStorage.setItem('apnaration_user', JSON.stringify(updated));
      setEditing(false);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!pwForm.current || !pwForm.newPw || !pwForm.confirm) { toast.error('Fill all password fields'); return; }
    if (pwForm.newPw !== pwForm.confirm) { toast.error('New passwords do not match'); return; }
    if (pwForm.newPw.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setChangingPw(true);
    try {
      await axios.put('/api/auth/change-password', { currentPassword: pwForm.current, newPassword: pwForm.newPw });
      setPwForm({ current: '', newPw: '', confirm: '' });
      toast.success('Password changed successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPw(false);
    }
  };

  const totalOrders    = orders.length;
  const totalSpent     = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + (o.total || 0), 0);
  const deliveredCount = orders.filter(o => o.status === 'delivered').length;

  const TABS = [
    { key: 'profile',   label: 'Profile',   icon: <User size={15} />    },
    { key: 'addresses', label: 'Addresses', icon: <MapPin size={15} />  },
    { key: 'security',  label: 'Security',  icon: <Lock size={15} />    },
    { key: 'stats',     label: 'Stats',     icon: <Package size={15} /> },
  ];

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">

      {/* Header Card */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl p-6 mb-6 text-white shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
            <span className="text-3xl font-black text-white">{user.name?.[0]?.toUpperCase() || '?'}</span>
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-black truncate">{user.name}</h1>
            <p className="text-green-100 text-sm truncate">{user.email}</p>
            {user.phone && <p className="text-green-100 text-sm">{user.phone}</p>}
            {user.isAdmin && (
              <span className="inline-block mt-1 text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-black">ADMIN</span>
            )}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 mt-5">
          {[
            { label: 'Orders',    value: totalOrders },
            { label: 'Delivered', value: deliveredCount },
            { label: 'Spent',     value: `₹${totalSpent.toFixed(0)}` },
          ].map(s => (
            <div key={s.label} className="bg-white/10 backdrop-blur-sm rounded-2xl p-3 text-center">
              <p className="text-xl font-black">{s.value}</p>
              <p className="text-xs text-green-100">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { icon: <ShoppingBag size={18} className="text-green-500" />, label: 'My Orders',    to: '/orders',   bg: 'bg-green-50 dark:bg-green-900/20'   },
          { icon: <Heart size={18} className="text-red-500" />,         label: 'Wishlist',     to: '/wishlist', bg: 'bg-red-50 dark:bg-red-900/20'       },
          { icon: <Gift size={18} className="text-purple-500" />,       label: 'Refer & Earn', to: '/referral', bg: 'bg-purple-50 dark:bg-purple-900/20' },
          { icon: <MapPin size={18} className="text-blue-500" />,       label: 'Addresses',    to: '#',         bg: 'bg-blue-50 dark:bg-blue-900/20',
            onClick: (e) => { e.preventDefault(); setActiveTab('addresses'); window.scrollTo({ top: 300, behavior: 'smooth' }); } },
        ].map(link => (
          <Link key={link.label} to={link.to} onClick={link.onClick}
            className={`flex flex-col items-center gap-2 p-4 ${link.bg} rounded-2xl border border-transparent hover:border-gray-200 dark:hover:border-gray-600 transition-all group`}>
            <div className="group-hover:scale-110 transition-transform">{link.icon}</div>
            <span className="text-xs font-bold text-gray-700 dark:text-gray-200 text-center">{link.label}</span>
          </Link>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-2xl p-1 mb-5 overflow-x-auto">
        {TABS.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap px-3 ${
              activeTab === tab.key
                ? 'bg-white dark:bg-gray-700 text-green-600 dark:text-green-400 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
            }`}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* ── Profile Tab ── */}
      {activeTab === 'profile' && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-black text-gray-800 dark:text-white">Personal Info</h2>
            {!editing ? (
              <button onClick={() => setEditing(true)}
                className="flex items-center gap-1.5 text-sm text-green-600 dark:text-green-400 font-bold hover:underline">
                <Edit3 size={14} /> Edit
              </button>
            ) : (
              <button onClick={() => { setEditing(false); setForm({ name: user.name || '', phone: user.phone || '' }); }}
                className="flex items-center gap-1.5 text-sm text-gray-500 font-bold hover:underline">
                <X size={14} /> Cancel
              </button>
            )}
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-black text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <User size={11} /> Full Name
              </label>
              {editing ? (
                <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm text-gray-800 dark:text-white focus:outline-none focus:border-green-500"
                  placeholder="Your full name" />
              ) : (
                <p className="text-base font-bold text-gray-800 dark:text-white">{user.name}</p>
              )}
            </div>
            <div>
              <label className="text-xs font-black text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Mail size={11} /> Email Address
              </label>
              <p className="text-base text-gray-600 dark:text-gray-300">{user.email}</p>
              <p className="text-xs text-gray-400 mt-0.5">Email cannot be changed</p>
            </div>
            <div>
              <label className="text-xs font-black text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Phone size={11} /> Phone Number
              </label>
              {editing ? (
                <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm text-gray-800 dark:text-white focus:outline-none focus:border-green-500"
                  placeholder="10-digit phone number" maxLength={10} />
              ) : (
                <p className="text-base font-bold text-gray-800 dark:text-white">
                  {user.phone || <span className="text-gray-400 font-normal">Not set</span>}
                </p>
              )}
            </div>
            {editing && (
              <button onClick={handleSaveProfile} disabled={saving}
                className="w-full flex items-center justify-center gap-2 py-3 bg-green-500 hover:bg-green-600 disabled:opacity-70 text-white font-black rounded-xl transition-all">
                {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Save size={15} /> Save Changes</>}
              </button>
            )}
          </div>
          <div className="border-t border-gray-100 dark:border-gray-700 mt-6 pt-4">
            <button onClick={() => { logout(); navigate('/'); }}
              className="w-full py-3 border-2 border-red-200 dark:border-red-700 text-red-500 font-black rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-sm">
              Sign Out
            </button>
          </div>
        </div>
      )}

      {/* ── Addresses Tab ── */}
      {activeTab === 'addresses' && <AddressesTab />}

      {/* ── Security Tab ── */}
      {activeTab === 'security' && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
          <h2 className="font-black text-gray-800 dark:text-white mb-5">Change Password</h2>
          <div className="space-y-4">
            {[
              { key: 'current', label: 'Current Password',     placeholder: 'Enter current password' },
              { key: 'newPw',   label: 'New Password',         placeholder: 'Min 6 characters'       },
              { key: 'confirm', label: 'Confirm New Password', placeholder: 'Repeat new password'    },
            ].map(field => (
              <div key={field.key}>
                <label className="text-xs font-black text-gray-400 uppercase tracking-wider mb-1.5 block">{field.label}</label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPw[field.key] ? 'text' : 'password'}
                    value={pwForm[field.key]}
                    onChange={e => setPwForm(p => ({ ...p, [field.key]: e.target.value }))}
                    placeholder={field.placeholder}
                    className="w-full pl-9 pr-10 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm text-gray-800 dark:text-white focus:outline-none focus:border-green-500" />
                  <button type="button"
                    onClick={() => setShowPw(p => ({ ...p, [field.key]: !p[field.key] }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPw[field.key] ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
            ))}
            {pwForm.newPw && pwForm.confirm && (
              <div className={`flex items-center gap-2 text-sm font-bold ${pwForm.newPw === pwForm.confirm ? 'text-green-600' : 'text-red-500'}`}>
                {pwForm.newPw === pwForm.confirm
                  ? <><CheckCircle size={14} /> Passwords match</>
                  : <><X size={14} /> Passwords do not match</>}
              </div>
            )}
            <button onClick={handleChangePassword} disabled={changingPw}
              className="w-full flex items-center justify-center gap-2 py-3 bg-green-500 hover:bg-green-600 disabled:opacity-70 text-white font-black rounded-xl transition-all">
              {changingPw ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Lock size={15} /> Change Password</>}
            </button>
          </div>
          <div className="text-center mt-4">
            <Link to="/forgot-password" className="text-sm text-green-600 dark:text-green-400 font-bold hover:underline">
              Forgot current password?
            </Link>
          </div>
        </div>
      )}

      {/* ── Stats Tab ── */}
      {activeTab === 'stats' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Total Orders',   value: totalOrders,                  color: 'text-green-600',  bg: 'bg-green-50 dark:bg-green-900/20'   },
              { label: 'Delivered',      value: deliveredCount,               color: 'text-blue-600',   bg: 'bg-blue-50 dark:bg-blue-900/20'     },
              { label: 'Total Spent',    value: `₹${totalSpent.toFixed(0)}`, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
              { label: 'Wishlist Items', value: wishlistCount,                color: 'text-red-500',    bg: 'bg-red-50 dark:bg-red-900/20'       },
            ].map(s => (
              <div key={s.label} className={`${s.bg} rounded-2xl p-4`}>
                <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
          {orders.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-black text-gray-800 dark:text-white text-sm">Recent Orders</h3>
                <Link to="/orders" className="text-xs text-green-600 dark:text-green-400 font-bold hover:underline flex items-center gap-1">
                  View All <ChevronRight size={12} />
                </Link>
              </div>
              <div className="space-y-2">
                {orders.slice(0, 4).map(order => {
                  const st = STATUS_CONFIG[order.status];
                  return (
                    <div key={order._id} className="flex items-center justify-between py-2 border-b border-gray-50 dark:border-gray-700 last:border-0">
                      <div>
                        <p className="text-sm font-bold text-gray-800 dark:text-white">#{order._id?.slice(-6).toUpperCase()}</p>
                        <p className="text-xs text-gray-400">
                          {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                          {' · '}{order.items?.length} item{order.items?.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black text-gray-800 dark:text-white">₹{order.total?.toFixed(0)}</p>
                        <span className={`text-[10px] font-bold ${st?.color || 'text-gray-500'}`}>{st?.label || order.status}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
