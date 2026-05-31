// src/pages/RoleSelectPage.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Store, ArrowRight } from 'lucide-react';

const RoleSelectPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-green-700 rounded-3xl flex items-center justify-center mx-auto mb-5 shadow-2xl">
            <span className="text-white font-black text-4xl">A</span>
          </div>
          <h1 className="text-3xl font-black text-gray-800 dark:text-white">
            Welcome to MithilaGrocery
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">
            How would you like to continue?
          </p>
        </div>

        {/* Cards */}
        <div className="space-y-4">

          {/* Customer */}
          <button
            onClick={() => navigate('/login')}
            className="w-full group bg-white dark:bg-gray-800 hover:bg-green-50 dark:hover:bg-green-900/20 border-2 border-gray-200 dark:border-gray-700 hover:border-green-500 rounded-2xl p-6 text-left transition-all duration-200 shadow-sm hover:shadow-lg active:scale-[0.98]"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-green-100 dark:bg-green-900/40 group-hover:bg-green-500 rounded-2xl flex items-center justify-center transition-colors duration-200">
                  <ShoppingBag size={26} className="text-green-600 group-hover:text-white transition-colors duration-200"/>
                </div>
                <div>
                  <p className="font-black text-lg text-gray-800 dark:text-white">
                    I'm a Customer
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                    Browse & order groceries
                  </p>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {['🛒 Shop', '📦 Track', '💳 Pay'].map(tag => (
                      <span key={tag} className="text-[10px] bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-2 py-0.5 rounded-full font-bold">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <ArrowRight size={20} className="text-gray-400 group-hover:text-green-500 group-hover:translate-x-1 transition-all duration-200 flex-shrink-0"/>
            </div>
          </button>

          {/* Seller */}
          <button
            onClick={() => navigate('/seller/login')}
            className="w-full group bg-white dark:bg-gray-800 hover:bg-blue-50 dark:hover:bg-blue-900/20 border-2 border-gray-200 dark:border-gray-700 hover:border-blue-500 rounded-2xl p-6 text-left transition-all duration-200 shadow-sm hover:shadow-lg active:scale-[0.98]"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/40 group-hover:bg-blue-500 rounded-2xl flex items-center justify-center transition-colors duration-200">
                  <Store size={26} className="text-blue-600 group-hover:text-white transition-colors duration-200"/>
                </div>
                <div>
                  <p className="font-black text-lg text-gray-800 dark:text-white">
                    I'm a Seller
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                    Manage my shop & products
                  </p>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {['📈 Sell', '📦 Stock', '💰 Earn'].map(tag => (
                      <span key={tag} className="text-[10px] bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full font-bold">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <ArrowRight size={20} className="text-gray-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all duration-200 flex-shrink-0"/>
            </div>
          </button>
        </div>

        {/* Register links */}
        <div className="mt-8 text-center space-y-2">
          <p className="text-xs text-gray-400 font-medium">Don't have an account?</p>
          <div className="flex gap-4 justify-center">
            <button onClick={() => navigate('/register')}
              className="text-sm font-bold text-green-600 dark:text-green-400 hover:underline">
              Register as Customer
            </button>
            <span className="text-gray-300 dark:text-gray-600">|</span>
            <button onClick={() => navigate('/seller/register')}
              className="text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline">
              Register as Seller
            </button>
          </div>
        </div>

        {/* Continue without login */}
        <div className="mt-4 text-center">
          <button onClick={() => navigate('/')}
            className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors underline underline-offset-2">
            Continue browsing without login
          </button>
        </div>
      </div>
    </div>
  );
};

export default RoleSelectPage;
