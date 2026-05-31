import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle, Store } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const SellerForgotPasswordPage = () => {
  const [email, setEmail]     = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/api/seller/forgot-password', { email });
      setSent(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-700 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xl">
            <Store size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-black text-gray-800 dark:text-white">Forgot Seller Password?</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">We'll send a reset link to your seller email</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-2xl p-8">
          {sent ? (
            <div className="text-center py-4">
              <CheckCircle size={52} className="text-green-500 mx-auto mb-4" />
              <h2 className="text-lg font-black text-gray-800 dark:text-white mb-2">Check your inbox!</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
                If <strong>{email}</strong> is a registered seller email, you'll receive a reset link.
              </p>
              <Link to="/seller/login" className="inline-flex items-center gap-2 text-green-600 dark:text-green-400 font-bold hover:underline text-sm">
                <ArrowLeft size={15} /> Back to Seller Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Seller Email Address</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="seller@email.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-green-500 text-sm text-gray-700 dark:text-white" />
                </div>
              </div>
              <button type="submit" disabled={loading}
                className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-70 text-white font-black py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2">
                {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Send Reset Link'}
              </button>
              <p className="text-center text-sm text-gray-500 dark:text-gray-400 pt-1">
                <Link to="/seller/login" className="inline-flex items-center gap-1 text-green-600 dark:text-green-400 font-bold hover:underline">
                  <ArrowLeft size={13} /> Back to Seller Login
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default SellerForgotPasswordPage;