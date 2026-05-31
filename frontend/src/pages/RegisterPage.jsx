import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, User, Gift, CheckCircle, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';

const RegisterPage = () => {
  const [form, setForm]         = useState({ name: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [refCode, setRefCode]   = useState('');
  const [refStatus, setRefStatus] = useState(null); // null | 'valid' | 'invalid' | 'checking'
  const [refName, setRefName]   = useState('');

  const { register } = useAuth();
  const navigate     = useNavigate();
  const [searchParams] = useSearchParams();

  // Auto-fill referral code from URL ?ref=CODE
  useEffect(() => {
    const refFromUrl = searchParams.get('ref');
    if (refFromUrl) {
      setRefCode(refFromUrl.toUpperCase());
      validateCode(refFromUrl.toUpperCase());
    }
  }, []);

  const validateCode = async (code) => {
    if (!code || code.length < 4) { setRefStatus(null); setRefName(''); return; }
    setRefStatus('checking');
    try {
      const res = await axios.get(`/api/referral/validate/${code}`);
      setRefStatus('valid');
      setRefName(res.data.referrerName);
    } catch {
      setRefStatus('invalid');
      setRefName('');
    }
  };

  const handleRefCodeChange = (e) => {
    const val = e.target.value.toUpperCase();
    setRefCode(val);
    if (val.length >= 6) validateCode(val);
    else { setRefStatus(null); setRefName(''); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error('All fields are required');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const res = await register(form.name, form.email, form.password);
      if (res.success) {
        // Apply referral code if valid
        if (refCode && refStatus === 'valid') {
          try {
            await axios.post('/api/referral/apply', { referralCode: refCode });
            toast.success(`🎁 Referral applied! You'll get ₹50 credit on your first order.`, { duration: 4000 });
          } catch {}
        }
        navigate('/');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-700 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xl">
            <span className="text-white font-black text-3xl">A</span>
          </div>
          <h1 className="text-2xl font-black text-gray-800 dark:text-white">Create Account</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Join MithilaGrocery today</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Name */}
            <div>
              <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Full Name</label>
              <div className="relative">
                <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  required placeholder="Your full name"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-green-500 text-sm text-gray-700 dark:text-white" />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Email Address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="email" value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  required placeholder="you@email.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-green-500 text-sm text-gray-700 dark:text-white" />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type={showPass ? 'text' : 'password'} value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  required placeholder="Min 6 characters"
                  className="w-full pl-10 pr-10 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-green-500 text-sm text-gray-700 dark:text-white" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Referral Code */}
            <div>
              <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block flex items-center gap-1">
                <Gift size={12} className="text-green-500" /> Referral Code
                <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <div className="relative">
                <Gift size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" value={refCode}
                  onChange={handleRefCodeChange}
                  placeholder="Enter referral code"
                  maxLength={12}
                  className={`w-full pl-10 pr-10 py-3 rounded-xl border-2 bg-transparent focus:outline-none text-sm text-gray-700 dark:text-white transition-colors ${
                    refStatus === 'valid'
                      ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                      : refStatus === 'invalid'
                        ? 'border-red-400 bg-red-50 dark:bg-red-900/20'
                        : 'border-gray-200 dark:border-gray-600 focus:border-green-500'
                  }`} />
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {refStatus === 'checking' && (
                    <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                  )}
                  {refStatus === 'valid' && <CheckCircle size={16} className="text-green-500" />}
                  {refStatus === 'invalid' && <X size={16} className="text-red-500" />}
                </div>
              </div>

              {/* Referral status messages */}
              {refStatus === 'valid' && (
                <div className="mt-2 flex items-center gap-2 p-2.5 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-xl">
                  <CheckCircle size={14} className="text-green-500 flex-shrink-0" />
                  <p className="text-xs text-green-700 dark:text-green-300 font-medium">
                    🎁 Referred by <strong>{refName}</strong>! You'll both get <strong>₹50 credit</strong> on your first order.
                  </p>
                </div>
              )}
              {refStatus === 'invalid' && (
                <p className="text-xs text-red-500 font-medium mt-1 ml-1">Invalid referral code</p>
              )}
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-70 text-white font-black py-3 rounded-xl transition-all shadow-lg hover:shadow-xl active:scale-[0.98] flex items-center justify-center gap-2">
              {loading
                ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-green-600 dark:text-green-400 font-black hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;