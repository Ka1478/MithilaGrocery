// src/pages/SellerLoginPage.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Store, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useSeller } from '../context/SellerContext';

const SellerLoginPage = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { sellerLogin } = useSeller();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await sellerLogin(form.email, form.password);
    setLoading(false);
    if (res.success) navigate('/seller/dashboard');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-700 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xl">
            <Store size={30} className="text-white" />
          </div>
          <h1 className="text-2xl font-black text-gray-800 dark:text-white">Seller Login</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Access your seller dashboard</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Email Address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="email" value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))} required placeholder="seller@email.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-green-500 text-sm text-gray-700 dark:text-white" />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type={showPass?'text':'password'} value={form.password} onChange={e=>setForm(p=>({...p,password:e.target.value}))} required placeholder="Enter password"
                  className="w-full pl-10 pr-10 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-green-500 text-sm text-gray-700 dark:text-white" />
                <button type="button" onClick={()=>setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff size={15}/> : <Eye size={15}/>}
                </button>
              </div>
            </div>
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 rounded-xl p-3">
              <p className="text-xs text-yellow-700 dark:text-yellow-300">⚠️ Only approved sellers can login. Pending applications cannot sign in yet.</p>
            </div>
            <div className="text-right -mt-1">
  <Link to="/seller/forgot-password" className="text-xs text-green-600 dark:text-green-400 font-bold hover:underline">
    Forgot password?
  </Link>
</div>

            <button type="submit" disabled={loading}
              className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-70 text-white font-black py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2">
              {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"/> : '🏪 Sign In to Dashboard'}
            </button>
          </form>
          <div className="mt-5 text-center space-y-2">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              New seller?{' '}
              <Link to="/seller/register" className="text-green-600 dark:text-green-400 font-black hover:underline">Apply Now</Link>
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Customer?{' '}
              <Link to="/login" className="text-green-600 dark:text-green-400 font-bold hover:underline">Customer Login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerLoginPage;
