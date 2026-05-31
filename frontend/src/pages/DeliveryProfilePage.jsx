import React, { useEffect, useState } from 'react';
import { useDelivery } from '../context/DeliveryContext';
import { getDeliveryMe, changeDeliveryPassword } from '../api/delivery';
import { Truck, User, Mail, Phone, MapPin, ShieldCheck, Slash } from 'lucide-react';
import toast from 'react-hot-toast';

const statusBadge = (profile) => {
  if (!profile.isApproved) return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300';
  if (!profile.isActive) return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300';
  return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
};

const DeliveryProfilePage = () => {
  const { deliveryUser, updateProfile } = useDelivery();
  const [profile, setProfile] = useState(deliveryUser);
  const [form, setForm] = useState({ name: '', phone: '', vehicleType: '', vehicleNumber: '', zone: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await getDeliveryMe();
      setProfile(res.deliveryBoy);
      setForm({
        name: res.deliveryBoy.name || '',
        phone: res.deliveryBoy.phone || '',
        vehicleType: res.deliveryBoy.vehicleType || 'bike',
        vehicleNumber: res.deliveryBoy.vehicleNumber || '',
        zone: res.deliveryBoy.zone || '',
      });
    } catch (err) {
      toast.error('Unable to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateProfile(form);
      if (res.success) setProfile(res.deliveryBoy);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordSaving(true);
    try {
      await changeDeliveryPassword(passwordForm);
      toast.success('Password updated');
      setPasswordForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update password');
    } finally {
      setPasswordSaving(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-3xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center shadow-sm">
              {profile?.photo ? <img src={profile.photo} alt={profile.name} className="w-14 h-14 rounded-3xl object-cover" /> : <span className="text-2xl font-black text-green-700 dark:text-green-300">{profile?.name?.[0]?.toUpperCase()}</span>}
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Delivery Partner</p>
              <h1 className="text-2xl font-black text-gray-900 dark:text-white">{profile?.name}</h1>
              <div className="inline-flex items-center gap-2 text-xs font-bold rounded-full px-3 py-1 ${statusBadge(profile)}">
                {profile?.isApproved ? (profile?.isActive ? 'Approved' : 'Suspended') : 'Pending Approval'}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm text-gray-500 dark:text-gray-400">
            <div className="rounded-3xl bg-gray-50 dark:bg-gray-900/40 p-4">
              <p className="font-black text-gray-900 dark:text-white">{profile?.rating?.toFixed(1) || 0}</p>
              <p>Rating</p>
            </div>
            <div className="rounded-3xl bg-gray-50 dark:bg-gray-900/40 p-4">
              <p className="font-black text-gray-900 dark:text-white">{profile?.totalDeliveries || 0}</p>
              <p>Total deliveries</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <form onSubmit={handleSave} className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
            <Truck size={20} />
            <h2 className="font-black text-lg text-gray-900 dark:text-white">Profile Details</h2>
          </div>
          <div className="space-y-4">
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-300">Name</label>
            <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required
              className="w-full rounded-2xl border border-gray-200 dark:border-gray-600 bg-transparent px-4 py-3 text-sm text-gray-800 dark:text-white focus:outline-none focus:border-green-500" />
          </div>
          <div className="space-y-4">
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-300">Phone</label>
            <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} required
              className="w-full rounded-2xl border border-gray-200 dark:border-gray-600 bg-transparent px-4 py-3 text-sm text-gray-800 dark:text-white focus:outline-none focus:border-green-500" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-4">
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300">Vehicle Type</label>
              <select value={form.vehicleType} onChange={e => setForm(p => ({ ...p, vehicleType: e.target.value }))}
                className="w-full rounded-2xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 px-4 py-3 text-sm text-gray-800 dark:text-white focus:outline-none focus:border-green-500">
                <option value="bike">Bike</option>
                <option value="bicycle">Bicycle</option>
                <option value="scooter">Scooter</option>
              </select>
            </div>
            <div className="space-y-4">
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300">Vehicle Number</label>
              <input value={form.vehicleNumber} onChange={e => setForm(p => ({ ...p, vehicleNumber: e.target.value }))} required
                className="w-full rounded-2xl border border-gray-200 dark:border-gray-600 bg-transparent px-4 py-3 text-sm text-gray-800 dark:text-white focus:outline-none focus:border-green-500" />
            </div>
          </div>
          <div className="space-y-4">
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-300">Delivery Zone</label>
            <input value={form.zone} onChange={e => setForm(p => ({ ...p, zone: e.target.value }))} required
              className="w-full rounded-2xl border border-gray-200 dark:border-gray-600 bg-transparent px-4 py-3 text-sm text-gray-800 dark:text-white focus:outline-none focus:border-green-500" />
          </div>
          <button type="submit" disabled={saving}
            className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-70 text-white font-black py-3 rounded-2xl transition-all">
            {saving ? 'Saving...' : 'Update Profile'}
          </button>
        </form>

        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
            <ShieldCheck size={20} />
            <h2 className="font-black text-lg text-gray-900 dark:text-white">Security</h2>
          </div>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300">Current Password</label>
              <input type="password" value={passwordForm.currentPassword} onChange={e => setPasswordForm(p => ({ ...p, currentPassword: e.target.value }))} required
                className="w-full rounded-2xl border border-gray-200 dark:border-gray-600 bg-transparent px-4 py-3 text-sm text-gray-800 dark:text-white focus:outline-none focus:border-green-500" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300">New Password</label>
              <input type="password" value={passwordForm.newPassword} onChange={e => setPasswordForm(p => ({ ...p, newPassword: e.target.value }))} required
                className="w-full rounded-2xl border border-gray-200 dark:border-gray-600 bg-transparent px-4 py-3 text-sm text-gray-800 dark:text-white focus:outline-none focus:border-green-500" />
            </div>
            <button type="submit" disabled={passwordSaving}
              className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-70 text-white font-black py-3 rounded-2xl transition-all">
              {passwordSaving ? 'Updating...' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
          <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400 mb-4">
            <User size={18} /> Account
          </div>
          <p className="text-xs text-gray-400 uppercase tracking-[0.2em] mb-3">Email</p>
          <p className="text-sm text-gray-800 dark:text-gray-200">{profile?.email}</p>
        </div>
        <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
          <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400 mb-4">
            <Phone size={18} /> Contact
          </div>
          <p className="text-sm text-gray-800 dark:text-gray-200">{profile?.phone}</p>
        </div>
        <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
          <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400 mb-4">
            <MapPin size={18} /> Zone
          </div>
          <p className="text-sm text-gray-800 dark:text-gray-200">{profile?.zone}</p>
        </div>
      </div>
    </div>
  );
};

export default DeliveryProfilePage;
