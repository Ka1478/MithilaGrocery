import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

import GoogleLoginButton from '../components/GoogleLoginButton';

const LoginPage = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await login(form.email, form.password);
    setLoading(false);
    if (res.success) navigate('/');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-700 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xl">
            <span className="text-white font-black text-3xl">A</span>
          </div>
          <h1 className="text-2xl font-black text-gray-800 dark:text-white">Welcome back!</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Sign in to your MithilaGrocery account</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Email Address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="email" value={form.email} onChange={e => setForm(p => ({...p, email: e.target.value}))} required placeholder="you@email.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-green-500 text-sm text-gray-700 dark:text-white" />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => setForm(p => ({...p, password: e.target.value}))} required placeholder="Enter password"
                  className="w-full pl-10 pr-10 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-green-500 text-sm text-gray-700 dark:text-white" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Demo credentials hint */}
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-xl p-3">
              <p className="text-xs text-green-700 dark:text-green-300 font-medium">
                💡 Demo: <strong>demo@apnaration.com</strong> / <strong>demo123</strong>
              </p>
            </div>
            <div className="text-right -mt-1">
  <Link to="/forgot-password" className="text-xs text-green-600 dark:text-green-400 font-bold hover:underline">
    Forgot password?
  </Link>
</div>

            <button type="submit" disabled={loading}
              className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-70 text-white font-black py-3 rounded-xl transition-all shadow-lg hover:shadow-xl active:scale-[0.98] flex items-center justify-center gap-2">
              {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Sign In'}
            </button>
          </form>

          {/* Phone login option */}
<div className="relative my-4">
  <div className="absolute inset-0 flex items-center">
    <div className="w-full border-t border-gray-200 dark:border-gray-600"/>
  </div>
  <div className="relative flex justify-center text-xs">
    <span className="px-3 bg-white dark:bg-gray-800 text-gray-400 font-bold">OR</span>
  </div>
</div>
<Link to="/phone-login"
  className="w-full flex items-center justify-center gap-2 py-3 border-2 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 font-bold rounded-xl hover:border-green-400 hover:text-green-600 transition-colors text-sm">
  📱 Login with Phone Number
</Link>

{/* Google Login */}
<div className="relative my-2">
  <div className="absolute inset-0 flex items-center">
    <div className="w-full border-t border-gray-200 dark:border-gray-600"/>
  </div>
  <div className="relative flex justify-center text-xs">
    <span className="px-3 bg-white dark:bg-gray-800 text-gray-400 font-bold">OR</span>
  </div>
</div>
<GoogleLoginButton />

          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-5">
            Don't have an account?{' '}
            <Link to="/register" className="text-green-600 dark:text-green-400 font-black hover:underline">Register free</Link>
          </p>
          <div className="mt-4 text-center">
            <Link to="/delivery/login" className="inline-flex items-center justify-center w-full py-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-black rounded-xl transition-all">
              Login as Delivery Agent
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
