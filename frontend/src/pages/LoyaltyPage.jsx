// src/pages/LoyaltyPage.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Gift, ArrowRight } from 'lucide-react';

const LoyaltyPage = () => {
  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <h1 className="text-2xl font-black text-gray-800 dark:text-white flex items-center gap-2">
        <Star size={24} className="text-yellow-500 fill-yellow-500"/> Loyalty & Rewards
      </h1>

      {/* Coming Soon Card */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl p-8 text-white text-center shadow-xl">
        <div className="text-6xl mb-4">🏆</div>
        <h2 className="text-2xl font-black mb-2">Coming Soon!</h2>
        <p className="text-green-100 text-sm">
          Earn points on every order and redeem them for discounts.
          Stay tuned!
        </p>
      </div>

      {/* How it will work */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
        <h2 className="font-black text-gray-800 dark:text-white mb-4 flex items-center gap-2">
          <Gift size={18} className="text-green-500"/> How it will work
        </h2>
        <div className="space-y-3">
          {[
            { icon:'🛒', title:'Shop & Earn',    desc:'Get 1 point for every ₹10 you spend' },
            { icon:'👥', title:'Refer Friends',  desc:'Both you and friend get 500 points (₹50 value)' },
            { icon:'🎁', title:'Redeem Points',  desc:'100 points = ₹10 discount on your order' },
            { icon:'🎂', title:'Birthday Bonus', desc:'Double points during your birthday month' },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
              <span className="text-2xl">{item.icon}</span>
              <div>
                <p className="font-bold text-sm text-gray-800 dark:text-white">{item.title}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Link to="/" className="flex items-center justify-center gap-2 w-full py-3 bg-green-500 hover:bg-green-600 text-white font-black rounded-2xl transition-all shadow-lg">
        Continue Shopping <ArrowRight size={16}/>
      </Link>
    </div>
  );
};

export default LoyaltyPage;