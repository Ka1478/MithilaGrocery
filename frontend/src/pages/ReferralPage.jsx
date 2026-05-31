// frontend/src/pages/ReferralPage.jsx
import React, { useState, useEffect } from 'react';
import { Gift, Copy, Share2, Users, IndianRupee, CheckCircle, ArrowRight } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const ReferralPage = () => {
  const { user }   = useAuth();
  const navigate   = useNavigate();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied]   = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    axios.get('/api/referral/my-code')
      .then(res => setData(res.data))
      .catch(() => toast.error('Failed to load referral info'))
      .finally(() => setLoading(false));
  }, [user]);

  const copyCode = () => {
    navigator.clipboard.writeText(data.referralCode);
    setCopied(true);
    toast.success('Referral code copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(data.referralLink);
    toast.success('Referral link copied!');
  };

  const shareLink = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Join ApnaRation!',
        text: `Use my referral code ${data.referralCode} and we both get ₹50 credit! 🎁`,
        url:  data.referralLink,
      });
    } else {
      copyLink();
    }
  };

  const shareWhatsApp = () => {
    const msg = encodeURIComponent(
      `🛒 *ApnaRation* — Fresh groceries delivered in minutes!\n\nUse my referral code *${data.referralCode}* while registering and we BOTH get ₹50 credit on your first order! 🎁\n\n👉 ${data.referralLink}`
    );
    window.open(`https://wa.me/?text=${msg}`, '_blank');
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-green-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-xl">
          <Gift size={36} className="text-white" />
        </div>
        <h1 className="text-3xl font-black text-gray-800 dark:text-white">Refer & Earn</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">
          Share MithilaGrocery with friends. Both of you get <strong className="text-green-600">₹50 credit</strong> when they place their first order!
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 text-center shadow-sm">
          <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center mx-auto mb-2">
            <Users size={20} className="text-blue-500" />
          </div>
          <p className="text-3xl font-black text-gray-800 dark:text-white">{data?.referralCount || 0}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Friends Referred</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 text-center shadow-sm">
          <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 rounded-xl flex items-center justify-center mx-auto mb-2">
            <IndianRupee size={20} className="text-green-500" />
          </div>
          <p className="text-3xl font-black text-gray-800 dark:text-white">₹{data?.referralCredit || 0}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Credits Earned</p>
        </div>
      </div>

      {/* Referral Code */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 mb-4 shadow-sm">
        <p className="text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          Your Referral Code
        </p>
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-gray-50 dark:bg-gray-700 rounded-xl px-4 py-3 border-2 border-dashed border-gray-200 dark:border-gray-600">
            <p className="text-2xl font-black text-green-600 dark:text-green-400 tracking-widest text-center">
              {data?.referralCode}
            </p>
          </div>
          <button onClick={copyCode}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl font-bold text-sm transition-all ${
              copied
                ? 'bg-green-500 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'
            }`}>
            {copied ? <CheckCircle size={16} /> : <Copy size={16} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      {/* Share Buttons */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 mb-6 shadow-sm">
        <p className="text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          Share Your Link
        </p>

        {/* Link preview */}
        <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-700 rounded-xl px-3 py-2.5 mb-3 border border-gray-200 dark:border-gray-600">
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate flex-1 font-mono">
            {data?.referralLink}
          </p>
          <button onClick={copyLink}
            className="text-gray-400 hover:text-green-500 transition-colors flex-shrink-0">
            <Copy size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* WhatsApp */}
          <button onClick={shareWhatsApp}
            className="flex items-center justify-center gap-2 py-3 bg-green-500 hover:bg-green-600 text-white font-black rounded-xl transition-all active:scale-[0.98] shadow-sm">
            <span className="text-lg">📱</span> WhatsApp
          </button>

          {/* Share / Copy */}
          <button onClick={shareLink}
            className="flex items-center justify-center gap-2 py-3 bg-blue-500 hover:bg-blue-600 text-white font-black rounded-xl transition-all active:scale-[0.98] shadow-sm">
            <Share2 size={16} /> Share Link
          </button>
        </div>
      </div>

      {/* How it works */}
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl border border-green-100 dark:border-green-800 p-5">
        <h3 className="font-black text-gray-800 dark:text-white mb-4">How it works</h3>
        <div className="space-y-3">
          {[
            { step: '1', text: 'Share your referral code or link with a friend', icon: '📤' },
            { step: '2', text: 'Friend registers on ApnaRation using your code', icon: '👤' },
            { step: '3', text: 'Friend places their first order', icon: '🛒' },
            { step: '4', text: 'Both of you get ₹50 credit instantly!', icon: '🎁' },
          ].map(item => (
            <div key={item.step} className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center flex-shrink-0 font-black text-sm shadow-sm">
                {item.step}
              </div>
              <span className="text-sm text-gray-700 dark:text-gray-200 font-medium">{item.icon} {item.text}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 p-3 bg-white dark:bg-gray-800 rounded-xl border border-green-200 dark:border-green-700">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            💡 <strong>Credits</strong> can be used as discount on your next order. No expiry, no limits on how many friends you can refer!
          </p>
        </div>
      </div>

    </div>
  );
};

export default ReferralPage;