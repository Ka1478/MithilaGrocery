// src/pages/SellerRegisterPage.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Store, User, Mail, Lock, Phone, MapPin, FileText, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { registerSeller } from '../api/seller';
import toast from 'react-hot-toast';

const CATEGORIES = ['Fruits','Vegetables','Dairy','Snacks','Beverages','Bakery','Household','Personal Care','Mixed'];

const Field = ({ label, icon, error, ...props }) => (
  <div>
    <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">{label}</label>
    <div className="relative">
      {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{icon}</span>}
      <input
        {...props}
        className={`w-full ${icon ? 'pl-9' : 'pl-4'} pr-4 py-2.5 rounded-xl border-2 ${error ? 'border-red-400' : 'border-gray-200 dark:border-gray-600'} bg-transparent focus:outline-none focus:border-green-500 text-sm text-gray-700 dark:text-white`}
      />
    </div>
    {error && <p className="text-red-500 text-xs mt-0.5">{error}</p>}
  </div>
);

const SellerRegisterPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=personal, 2=shop, 3=business
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({
    name:'', email:'', password:'', phone:'',
    shopName:'', shopDescription:'', shopCategory:'Mixed',
    shopAddress:'', shopCity:'', shopPincode:'',
    gstNumber:'', panNumber:'',
  });
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const validateStep = () => {
    const e = {};
    if (step === 1) {
      if (!form.name)     e.name     = 'Required';
      if (!form.email)    e.email    = 'Required';
      if (!form.password || form.password.length < 6) e.password = 'Min 6 characters';
      if (!form.phone || form.phone.length < 10) e.phone = 'Valid phone required';
    }
    if (step === 2) {
      if (!form.shopName)    e.shopName    = 'Required';
      if (!form.shopAddress) e.shopAddress = 'Required';
      if (!form.shopCity)    e.shopCity    = 'Required';
      if (!form.shopPincode || form.shopPincode.length !== 6) e.shopPincode = '6-digit pincode required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => { if (validateStep()) setStep(s => s + 1); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await registerSeller(form);
      setSuccess(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={40} className="text-green-500" />
        </div>
        <h2 className="text-2xl font-black text-gray-800 dark:text-white">Application Submitted!</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">
          Your seller application has been received. Our team will review it within <strong>24 hours</strong> and send approval to <strong>{form.email}</strong>.
        </p>
        <div className="mt-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 rounded-2xl p-4 text-left">
          <p className="text-sm font-bold text-yellow-800 dark:text-yellow-200 mb-2">What happens next?</p>
          <ul className="text-xs text-yellow-700 dark:text-yellow-300 space-y-1">
            <li>✅ Admin reviews your application</li>
            <li>✅ You get an approval email</li>
            <li>✅ Login to your seller dashboard</li>
            <li>✅ Start adding products & selling!</li>
          </ul>
        </div>
        <Link to="/seller/login" className="inline-block mt-6 px-8 py-3 bg-green-500 text-white font-black rounded-2xl hover:bg-green-600 transition-all">
          Go to Seller Login
        </Link>
      </div>
    </div>
  );

  const steps = ['Personal Info', 'Shop Details', 'Business Info'];

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-700 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
          <Store size={28} className="text-white" />
        </div>
        <h1 className="text-2xl font-black text-gray-800 dark:text-white">Become a Seller</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Sell your products to thousands of customers</p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center justify-center gap-2 mb-8">
        {steps.map((s, i) => (
          <React.Fragment key={i}>
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                step > i + 1 ? 'bg-green-500 text-white' :
                step === i + 1 ? 'bg-green-500 text-white ring-4 ring-green-200' :
                'bg-gray-200 dark:bg-gray-700 text-gray-500'
              }`}>
                {step > i + 1 ? '✓' : i + 1}
              </div>
              <span className={`text-xs font-bold hidden sm:block ${step === i + 1 ? 'text-green-600' : 'text-gray-400'}`}>{s}</span>
            </div>
            {i < steps.length - 1 && <div className={`flex-1 h-1 max-w-[40px] rounded-full ${step > i + 1 ? 'bg-green-500' : 'bg-gray-200'}`} />}
          </React.Fragment>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-xl p-6">

        {/* Step 1 — Personal Info */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-black text-lg text-gray-800 dark:text-white mb-4">👤 Personal Information</h2>
            <Field label="Full Name *" icon={<User size={14}/>} value={form.name} onChange={e=>set('name',e.target.value)} placeholder="Your full name" error={errors.name} />
            <Field label="Email Address *" icon={<Mail size={14}/>} type="email" value={form.email} onChange={e=>set('email',e.target.value)} placeholder="your@email.com" error={errors.email} />
            <div>
              <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Password *</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type={showPass?'text':'password'} value={form.password} onChange={e=>set('password',e.target.value)} placeholder="Min 6 characters"
                  className={`w-full pl-9 pr-10 py-2.5 rounded-xl border-2 ${errors.password?'border-red-400':'border-gray-200 dark:border-gray-600'} bg-transparent focus:outline-none focus:border-green-500 text-sm text-gray-700 dark:text-white`} />
                <button type="button" onClick={()=>setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff size={14}/> : <Eye size={14}/>}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-0.5">{errors.password}</p>}
            </div>
            <Field label="Phone Number *" icon={<Phone size={14}/>} value={form.phone} onChange={e=>set('phone',e.target.value)} placeholder="10-digit mobile" maxLength={10} error={errors.phone} />
          </div>
        )}

        {/* Step 2 — Shop Details */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-black text-lg text-gray-800 dark:text-white mb-4">🏪 Shop Details</h2>
            <Field label="Shop Name *" icon={<Store size={14}/>} value={form.shopName} onChange={e=>set('shopName',e.target.value)} placeholder="e.g. Fresh Farm Store" error={errors.shopName} />
            <div>
              <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Shop Description</label>
              <textarea value={form.shopDescription} onChange={e=>set('shopDescription',e.target.value)} placeholder="Tell customers about your shop..." rows={3}
                className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-green-500 text-sm text-gray-700 dark:text-white resize-none" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Main Category *</label>
              <select value={form.shopCategory} onChange={e=>set('shopCategory',e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:border-green-500 text-gray-700 dark:text-white">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <Field label="Shop Address *" icon={<MapPin size={14}/>} value={form.shopAddress} onChange={e=>set('shopAddress',e.target.value)} placeholder="Street, Area" error={errors.shopAddress} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="City *" value={form.shopCity} onChange={e=>set('shopCity',e.target.value)} placeholder="City" error={errors.shopCity} />
              <Field label="Pincode *" value={form.shopPincode} onChange={e=>set('shopPincode',e.target.value)} placeholder="6-digit pincode" maxLength={6} error={errors.shopPincode} />
            </div>
          </div>
        )}

        {/* Step 3 — Business Info */}
        {step === 3 && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="font-black text-lg text-gray-800 dark:text-white mb-4">📄 Business Information <span className="text-gray-400 font-normal text-sm">(Optional)</span></h2>
            <Field label="GST Number" icon={<FileText size={14}/>} value={form.gstNumber} onChange={e=>set('gstNumber',e.target.value)} placeholder="22AAAAA0000A1Z5" />
            <Field label="PAN Number" icon={<FileText size={14}/>} value={form.panNumber} onChange={e=>set('panNumber',e.target.value)} placeholder="ABCDE1234F" />
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-2xl p-4">
              <p className="text-xs text-blue-700 dark:text-blue-300">
                <strong>ℹ️ Note:</strong> GST and PAN are optional for now but required for payouts above ₹50,000/month as per Indian tax law.
              </p>
            </div>
            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-green-500 hover:bg-green-600 text-white font-black rounded-xl transition-all shadow-lg disabled:opacity-70">
              {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"/> : '🚀 Submit Application'}
            </button>
          </form>
        )}

        {/* Navigation Buttons */}
        {step < 3 && (
          <div className="flex gap-3 mt-6">
            {step > 1 && (
              <button onClick={() => setStep(s => s - 1)}
                className="flex-1 py-2.5 border-2 border-gray-200 dark:border-gray-600 rounded-xl font-bold text-gray-700 dark:text-gray-200 hover:border-green-500 transition-colors">
                ← Back
              </button>
            )}
            <button onClick={handleNext}
              className="flex-1 py-2.5 bg-green-500 hover:bg-green-600 text-white font-black rounded-xl transition-all shadow-md">
              Next →
            </button>
          </div>
        )}

        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-4">
          Already a seller?{' '}
          <Link to="/seller/login" className="text-green-600 dark:text-green-400 font-black hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default SellerRegisterPage;
