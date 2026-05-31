// frontend/src/pages/PhoneLoginPage.jsx
import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Phone, ArrowLeft, CheckCircle, RefreshCw } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const PhoneLoginPage = () => {
  const navigate         = useNavigate();
  const { user }         = useAuth();
  const [step, setStep]  = useState('phone'); // 'phone' | 'otp'
  const [phone, setPhone]   = useState('');
  const [otp, setOtp]       = useState(['','','','','','']);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [isNewUser, setIsNewUser] = useState(false);
  const [name, setName]     = useState('');
  const otpRefs = useRef([]);

  useEffect(() => {
    if (user) navigate('/');
  }, [user]);

  useEffect(() => {
    if (resendTimer > 0) {
      const t = setTimeout(() => setResendTimer(r => r - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [resendTimer]);

  const handleSendOTP = async () => {
    if (phone.length !== 10 || !/^\d+$/.test(phone)) {
      toast.error('Enter a valid 10-digit phone number');
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post('/api/phone/send-otp', { phone });
      toast.success(res.data.message);
      setIsNewUser(res.data.isNewUser);
      setStep('otp');
      setResendTimer(30);
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally { setLoading(false); }
  };

  const handleOTPInput = (val, idx) => {
    if (!/^\d*$/.test(val)) return;
    const updated = [...otp];
    updated[idx]  = val.slice(-1);
    setOtp(updated);
    if (val && idx < 5) otpRefs.current[idx + 1]?.focus();
  };

  const handleOTPKeyDown = (e, idx) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const paste = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (paste.length === 6) {
      setOtp(paste.split(''));
      otpRefs.current[5]?.focus();
    }
  };

  const handleVerifyOTP = async () => {
    const otpString = otp.join('');
    if (otpString.length !== 6) { toast.error('Enter the complete 6-digit OTP'); return; }
    setLoading(true);
    try {
      const res = await axios.post('/api/phone/verify-otp', {
        phone,
        otp: otpString,
        name: isNewUser ? name : undefined,
      });
      // Store token and user like normal login
      localStorage.setItem('apnaration_token', res.data.token);
      localStorage.setItem('apnaration_user', JSON.stringify(res.data.user));
      axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
      toast.success(`Welcome${isNewUser ? ' to ApnaRation' : ' back'}! 🎉`);
      window.location.href = '/'; // full reload to update auth context
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally { setLoading(false); }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;
    setOtp(['','','','','','']);
    await handleSendOTP();
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-700 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xl">
            <Phone size={28} className="text-white"/>
          </div>
          <h1 className="text-2xl font-black text-gray-800 dark:text-white">
            {step === 'phone' ? 'Login with Phone' : 'Verify OTP'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            {step === 'phone'
              ? 'Enter your mobile number to continue'
              : `OTP sent to +91 ${phone}`}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-2xl p-8">

          {/* Step 1: Phone Input */}
          {step === 'phone' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">
                  Mobile Number
                </label>
                <div className="flex gap-2">
                  <div className="flex items-center px-3 bg-gray-100 dark:bg-gray-700 rounded-xl border-2 border-gray-200 dark:border-gray-600 text-sm font-bold text-gray-600 dark:text-gray-300 flex-shrink-0">
                    🇮🇳 +91
                  </div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value.replace(/\D/g,'').slice(0,10))}
                    onKeyDown={e => e.key === 'Enter' && handleSendOTP()}
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    className="flex-1 px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm text-gray-800 dark:text-white focus:outline-none focus:border-green-500 font-medium tracking-wider"
                    autoFocus
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1.5">
                  We'll send a 6-digit OTP to verify your number
                </p>
              </div>

              <button onClick={handleSendOTP} disabled={loading || phone.length !== 10}
                className="w-full flex items-center justify-center gap-2 py-3 bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white font-black rounded-xl transition-all active:scale-[0.98]">
                {loading
                  ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                  : <><Phone size={16}/> Send OTP</>}
              </button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200 dark:border-gray-600"/>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-3 bg-white dark:bg-gray-800 text-gray-400 font-bold">OR</span>
                </div>
              </div>

              <Link to="/login"
                className="w-full flex items-center justify-center gap-2 py-3 border-2 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 font-bold rounded-xl hover:border-green-400 transition-colors text-sm">
                Login with Email & Password
              </Link>
            </div>
          )}

          {/* Step 2: OTP Input */}
          {step === 'otp' && (
            <div className="space-y-5">
              {/* New user name */}
              {isNewUser && (
                <div>
                  <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">
                    Your Name (for new account)
                  </label>
                  <input type="text" value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm text-gray-800 dark:text-white focus:outline-none focus:border-green-500"/>
                </div>
              )}

              {/* OTP boxes */}
              <div>
                <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-3 block text-center">
                  Enter 6-digit OTP
                </label>
                <div className="flex gap-2 justify-center" onPaste={handlePaste}>
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={el => otpRefs.current[idx] = el}
                      type="tel"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleOTPInput(e.target.value, idx)}
                      onKeyDown={e => handleOTPKeyDown(e, idx)}
                      className={`w-12 h-12 text-center text-xl font-black rounded-xl border-2 bg-transparent focus:outline-none transition-all text-gray-800 dark:text-white ${
                        digit
                          ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                          : 'border-gray-200 dark:border-gray-600 focus:border-green-400'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <button onClick={handleVerifyOTP}
                disabled={loading || otp.join('').length !== 6}
                className="w-full flex items-center justify-center gap-2 py-3 bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white font-black rounded-xl transition-all active:scale-[0.98]">
                {loading
                  ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                  : <><CheckCircle size={16}/> Verify & Login</>}
              </button>

              {/* Resend */}
              <div className="text-center">
                {resendTimer > 0 ? (
                  <p className="text-sm text-gray-400">
                    Resend OTP in <span className="font-bold text-green-600">{resendTimer}s</span>
                  </p>
                ) : (
                  <button onClick={handleResend}
                    className="flex items-center gap-1.5 text-sm text-green-600 dark:text-green-400 font-bold hover:underline mx-auto">
                    <RefreshCw size={13}/> Resend OTP
                  </button>
                )}
              </div>

              {/* Back */}
              <button onClick={() => { setStep('phone'); setOtp(['','','','','','']); }}
                className="w-full flex items-center justify-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 font-bold transition-colors">
                <ArrowLeft size={14}/> Change Number
              </button>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          By continuing you agree to our Terms of Service
        </p>
      </div>
    </div>
  );
};

export default PhoneLoginPage;