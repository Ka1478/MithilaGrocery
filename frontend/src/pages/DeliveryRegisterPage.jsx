import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Truck, User, Mail, Lock, Phone, MapPin, Eye, EyeOff } from 'lucide-react';
import { registerDeliveryBoy } from '../api/delivery';
import toast from 'react-hot-toast';

const VEHICLE_TYPES = ['bike', 'bicycle', 'scooter'];

const DeliveryRegisterPage = () => {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '',
    vehicleType: 'bike', vehicleNumber: '', zone: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await registerDeliveryBoy(form);
      setSuccess(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
          <Truck size={40} className="text-green-600" />
        </div>
        <h2 className="text-2xl font-black text-gray-800 dark:text-white">Application Submitted!</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">
          Your delivery profile is under review. We will notify you once your account is approved.
        </p>
        <div className="mt-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 rounded-2xl p-4 text-left">
          <p className="text-sm font-bold text-yellow-800 dark:text-yellow-200 mb-2">What happens next?</p>
          <ul className="text-xs text-yellow-700 dark:text-yellow-300 space-y-1">
            <li>✅ Approval review by admin</li>
            <li>✅ Status update sent to your email</li>
            <li>✅ Sign in once approved</li>
          </ul>
        </div>
        <Link to="/delivery/login" className="inline-block mt-6 px-8 py-3 bg-green-500 text-white font-black rounded-2xl hover:bg-green-600 transition-all">
          Go to Delivery Login
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-700 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xl">
            <Truck size={30} className="text-white" />
          </div>
          <h1 className="text-2xl font-black text-gray-800 dark:text-white">Delivery Partner Registration</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Sign up and start earning with every delivery</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Full Name</label>
              <div className="relative">
                <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required placeholder="Your full name"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-green-500 text-sm text-gray-700 dark:text-white" />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Email Address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required placeholder="example@mail.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-green-500 text-sm text-gray-700 dark:text-white" />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required placeholder="Minimum 6 characters"
                  className="w-full pl-10 pr-10 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-green-500 text-sm text-gray-700 dark:text-white" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Phone</label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} required placeholder="10-digit mobile"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-green-500 text-sm text-gray-700 dark:text-white" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Zone</label>
                <div className="relative">
                  <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={form.zone} onChange={e => setForm(p => ({ ...p, zone: e.target.value }))} required placeholder="Delivery zone"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-green-500 text-sm text-gray-700 dark:text-white" />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Vehicle Type</label>
                <select value={form.vehicleType} onChange={e => setForm(p => ({ ...p, vehicleType: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:border-green-500 text-gray-700 dark:text-white">
                  {VEHICLE_TYPES.map(type => <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Vehicle Number</label>
                <input value={form.vehicleNumber} onChange={e => setForm(p => ({ ...p, vehicleNumber: e.target.value }))} required placeholder="DL-01-AB-1234"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-green-500 text-sm text-gray-700 dark:text-white" />
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-green-500 hover:bg-green-600 disabled:opacity-70 text-white font-black rounded-xl transition-all shadow-lg">
              {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Apply as Delivery Partner'}
            </button>
          </form>
          <div className="mt-5 text-center text-sm text-gray-500 dark:text-gray-400">
            Already registered?{' '}
            <Link to="/delivery/login" className="text-green-600 dark:text-green-400 font-bold hover:underline">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeliveryRegisterPage;
