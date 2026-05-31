import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Lock, Truck } from 'lucide-react';
import { resetDeliveryPassword } from '../api/delivery';
import toast from 'react-hot-toast';

const DeliveryResetPasswordPage = () => {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await resetDeliveryPassword(token, password);
      toast.success('Password reset successfully');
      navigate('/delivery/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to reset password');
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
          <h1 className="text-2xl font-black text-gray-800 dark:text-white">Reset Delivery Password</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Enter a new password for your delivery account.</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">New Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Enter new password"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-green-500 text-sm text-gray-700 dark:text-white" />
              </div>
            </div>
            <button type="submit" disabled={loading || !token}
              className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-70 text-white font-black py-3 rounded-xl transition-all">
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DeliveryResetPasswordPage;
