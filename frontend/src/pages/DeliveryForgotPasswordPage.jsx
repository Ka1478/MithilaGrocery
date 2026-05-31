import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Truck } from 'lucide-react';
import { forgotDeliveryPassword } from '../api/delivery';
import toast from 'react-hot-toast';

const DeliveryForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await forgotDeliveryPassword(email);
      setSent(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to send reset link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-700 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xl">
            <Truck size={30} className="text-white" />
          </div>
          <h1 className="text-2xl font-black text-gray-800 dark:text-white">Forgot Delivery Password</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">We will email you a reset link.</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-2xl p-8">
          {sent ? (
            <div className="space-y-4 text-center">
              <p className="text-lg font-black text-gray-900 dark:text-white">Reset link sent!</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Check your email for the link to update your password.</p>
              <Link to="/delivery/login" className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-green-500 text-white font-black rounded-2xl hover:bg-green-600 transition-all">
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Email Address</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="delivery@apnaration.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-green-500 text-sm text-gray-700 dark:text-white" />
                </div>
              </div>
              <button type="submit" disabled={loading}
                className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-70 text-white font-black py-3 rounded-xl transition-all">
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
              <div className="text-center text-sm text-gray-500 dark:text-gray-400">
                Remembered your password? <Link to="/delivery/login" className="text-green-600 dark:text-green-400 font-bold hover:underline">Login</Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeliveryForgotPasswordPage;
