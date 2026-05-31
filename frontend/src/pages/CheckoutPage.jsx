// frontend/src/pages/CheckoutPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin, Phone, User, CreditCard, Banknote,
  CheckCircle, Navigation, Loader, X, Tag,
  Home, Briefcase, Star, Plus, ChevronDown
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { placeOrder } from '../api/orders';
import axios from 'axios';
import toast from 'react-hot-toast';

// ── Coupon Input ──────────────────────────────────────────────
const CouponInput = ({ orderAmount, onApply, onRemove, appliedCoupon }) => {
  const [code, setCode]       = useState('');
  const [loading, setLoading] = useState(false);

  const handleApply = async () => {
    if (!code.trim()) { toast.error('Enter a coupon code'); return; }
    setLoading(true);
    try {
      const res = await axios.post('/api/coupons/validate', {
        code: code.trim().toUpperCase(),
        orderAmount,
      });
      onApply(res.data.coupon.discount, res.data.coupon.code);
      toast.success(res.data.coupon.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
      <h2 className="font-black text-base text-gray-800 dark:text-white mb-3 flex items-center gap-2">
        <Tag size={16} className="text-green-500" /> Coupon Code
      </h2>
      {appliedCoupon ? (
        <div className="flex items-center justify-between bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-xl px-4 py-3">
          <div className="flex items-center gap-2">
            <CheckCircle size={16} className="text-green-500 flex-shrink-0" />
            <div>
              <p className="font-black text-green-700 dark:text-green-300 text-sm">{appliedCoupon.code}</p>
              <p className="text-xs text-green-600 dark:text-green-400">You save ₹{appliedCoupon.discount} 🎉</p>
            </div>
          </div>
          <button onClick={onRemove} className="text-red-500 hover:text-red-700 font-bold text-xs flex items-center gap-1 transition-colors">
            <X size={12} /> Remove
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <input type="text" value={code} onChange={e => setCode(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === 'Enter' && handleApply()}
            placeholder="Enter coupon code"
            className="flex-1 px-4 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm text-gray-800 dark:text-white focus:outline-none focus:border-green-500 font-mono tracking-widest uppercase placeholder-gray-400" />
          <button onClick={handleApply} disabled={loading}
            className="px-5 py-2.5 bg-green-500 hover:bg-green-600 disabled:opacity-70 text-white font-black rounded-xl transition-all text-sm flex items-center gap-1.5 active:scale-95">
            {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Apply'}
          </button>
        </div>
      )}
    </div>
  );
};

// ── Label icon ────────────────────────────────────────────────
const LabelIcon = ({ label, size = 13 }) => {
  if (label === 'Office') return <Briefcase size={size} />;
  if (label === 'Other')  return <Star size={size} />;
  return <Home size={size} />;
};

// ── Saved Address Picker ──────────────────────────────────────
const SavedAddressPicker = ({ addresses, selected, onSelect, onAddNew }) => {
  const [open, setOpen] = useState(false);
  const current = addresses.find(a => a._id === selected);

  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-bold text-gray-600 dark:text-gray-300">📍 Saved Addresses</p>
        <button onClick={onAddNew}
          className="flex items-center gap-1 text-xs font-bold text-green-600 dark:text-green-400 hover:underline">
          <Plus size={11} /> Add New
        </button>
      </div>

      {/* Dropdown trigger */}
      <button type="button" onClick={() => setOpen(!open)}
        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 transition-all text-left ${
          current
            ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
            : 'border-dashed border-gray-300 dark:border-gray-600'
        }`}>
        {current ? (
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-green-600 dark:text-green-400 flex-shrink-0"><LabelIcon label={current.label} size={15} /></span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-800 dark:text-white truncate">{current.label} — {current.street}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{current.city}, {current.pincode}</p>
            </div>
          </div>
        ) : (
          <span className="text-sm text-gray-500 dark:text-gray-400">Select a saved address</span>
        )}
        <ChevronDown size={16} className={`flex-shrink-0 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown list */}
      {open && (
        <div className="mt-1 border-2 border-gray-200 dark:border-gray-600 rounded-xl overflow-hidden shadow-lg bg-white dark:bg-gray-800 z-10 relative">
          {addresses.map(addr => (
            <button key={addr._id} type="button"
              onClick={() => { onSelect(addr); setOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors text-left border-b border-gray-100 dark:border-gray-700 last:border-0 ${
                selected === addr._id ? 'bg-green-50 dark:bg-green-900/20' : ''
              }`}>
              <span className={`flex-shrink-0 ${selected === addr._id ? 'text-green-500' : 'text-gray-400'}`}>
                <LabelIcon label={addr.label} size={16} />
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-gray-800 dark:text-white">{addr.label}</p>
                  {addr.isDefault && (
                    <span className="text-[9px] bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 font-black px-1.5 py-0.5 rounded-full">DEFAULT</span>
                  )}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{addr.street}, {addr.city} — {addr.pincode}</p>
              </div>
              {selected === addr._id && <CheckCircle size={16} className="text-green-500 flex-shrink-0" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ══════════════════════════════════════════════════════════════
// MAIN CHECKOUT PAGE
// ══════════════════════════════════════════════════════════════
const CheckoutPage = () => {
  const { cartItems, subtotal, deliveryFee, total, clearCart } = useCart();
  const { user }   = useAuth();
  const navigate   = useNavigate();

  // Saved addresses
  const [savedAddresses, setSavedAddresses]     = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [addressMode, setAddressMode]           = useState('saved'); // 'saved' | 'manual'

  const [form, setForm] = useState({
    name:          user?.name || '',
    phone:         '',
    address:       '',
    city:          '',
    pincode:       '',
    paymentMethod: 'cod',
  });
  const [loading, setLoading]             = useState(false);
  const [orderPlaced, setOrderPlaced]     = useState(false);
  const [locLoading, setLocLoading]       = useState(false);
  const [locDetected, setLocDetected]     = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // Load saved addresses
  useEffect(() => {
    if (user) {
      axios.get('/api/auth/addresses').then(res => {
        const addrs = res.data.addresses || [];
        setSavedAddresses(addrs);
        if (addrs.length > 0) {
          setAddressMode('saved');
          // Pre-select default address
          const def = addrs.find(a => a.isDefault) || addrs[0];
          setSelectedAddressId(def._id);
          setForm(prev => ({
            ...prev,
            address: def.street,
            city:    def.city,
            pincode: def.pincode,
          }));
        } else {
          setAddressMode('manual');
        }
      }).catch(() => {
        setAddressMode('manual');
      });
    }
  }, [user]);

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSelectSavedAddress = (addr) => {
    setSelectedAddressId(addr._id);
    setForm(prev => ({
      ...prev,
      address: addr.street,
      city:    addr.city,
      pincode: addr.pincode,
    }));
  };

  const discount    = appliedCoupon?.discount || 0;
  const finalAmount = Math.max(0, total + 2 - discount);

  // ── Live location ─────────────────────────────────────────
  const detectLocation = () => {
    if (!navigator.geolocation) { toast.error('Geolocation not supported'); return; }
    setLocLoading(true);
    toast('Detecting your location...', { icon: '📍' });
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res  = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
          const data = await res.json();
          const addr = data.address || {};
          const streetParts = [addr.house_number, addr.road || addr.pedestrian, addr.neighbourhood || addr.suburb].filter(Boolean);
          setForm(prev => ({
            ...prev,
            address: streetParts.join(', ') || addr.display_name?.split(',')[0] || '',
            city:    addr.city || addr.town || addr.village || '',
            pincode: addr.postcode || '',
          }));
          setLocDetected(true);
          setAddressMode('manual');
          setSelectedAddressId(null);
          toast.success('Location detected! Edit if needed.');
        } catch { toast.error('Could not fetch address. Enter manually.'); }
        finally { setLocLoading(false); }
      },
      () => { setLocLoading(false); toast.error('Location denied. Enter manually.'); },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // ── Razorpay ──────────────────────────────────────────────
  const loadRazorpay = () => new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return; }
    const script  = document.createElement('script');
    script.src    = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

  const handleOnlinePayment = async () => {
    const loaded = await loadRazorpay();
    if (!loaded) { toast.error('Payment gateway failed to load.'); setLoading(false); return; }

    let rzpOrder;
    try {
      const { data } = await axios.post('/api/orders/create-payment', { amount: finalAmount });
      if (!data.success) { toast.error(data.message || 'Could not initiate payment'); setLoading(false); return; }
      rzpOrder = data;
    } catch (err) { toast.error(err.response?.data?.message || 'Payment gateway error'); setLoading(false); return; }

    const options = {
      key: rzpOrder.key, amount: rzpOrder.amount, currency: rzpOrder.currency,
      name: 'ApnaRation', description: 'Grocery Order Payment', order_id: rzpOrder.orderId,
      prefill: { name: form.name, contact: form.phone, email: user?.email || '' },
      theme: { color: '#16a34a' },
      handler: async (response) => {
        try {
          const verify = await axios.post('/api/orders/verify-payment', {
            razorpay_order_id:   response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature:  response.razorpay_signature,
          });
          if (verify.data.success) {
            if (appliedCoupon?.code) await axios.post('/api/coupons/use', { code: appliedCoupon.code }).catch(() => {});
            await placeOrder({ items: cartItems, address: form, subtotal, deliveryFee, discount, total: finalAmount, paymentMethod: form.paymentMethod, paymentId: response.razorpay_payment_id, paymentStatus: 'paid', couponCode: appliedCoupon?.code || null });
            clearCart(); setOrderPlaced(true); toast.success('Payment successful! Order placed. 🎉');
          } else { toast.error('Payment verification failed'); }
        } catch (err) { toast.error(err.response?.data?.message || 'Order could not be placed after payment'); }
        finally { setLoading(false); }
      },
      modal: { ondismiss: () => { setLoading(false); toast('Payment cancelled', { icon: '⚠️' }); } },
    };
    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', (response) => { toast.error(`Payment failed: ${response.error.description}`); setLoading(false); });
    rzp.open();
  };

  // ── Submit ────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.phone || !form.address || !form.city || !form.pincode) {
      toast.error('Please fill all delivery fields'); return;
    }
    if (cartItems.length === 0) { toast.error('Your cart is empty'); return; }
    setLoading(true);
    try {
      if (form.paymentMethod === 'cod') {
        if (appliedCoupon?.code) await axios.post('/api/coupons/use', { code: appliedCoupon.code }).catch(() => {});
        await placeOrder({ items: cartItems, address: form, subtotal, deliveryFee, discount, total: finalAmount, paymentMethod: 'cod', paymentStatus: 'pending', couponCode: appliedCoupon?.code || null });
        clearCart(); setOrderPlaced(true);
      } else {
        await handleOnlinePayment();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
      setLoading(false);
    }
  };

  // ── Order placed screen ───────────────────────────────────
  if (orderPlaced) return (
    <div className="max-w-md mx-auto px-4 py-20 text-center">
      <div className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
        <CheckCircle size={48} className="text-green-500" />
      </div>
      <h2 className="text-3xl font-black text-gray-800 dark:text-white">Order Placed! 🎉</h2>
      <p className="text-gray-500 dark:text-gray-400 mt-2">
        Your order is being prepared. Expected delivery:{' '}
        <span className="font-bold text-green-600">10-20 minutes</span>
      </p>
      {discount > 0 && <p className="text-green-600 font-bold text-sm mt-2">You saved ₹{discount} with coupon! 🏷️</p>}
      <button onClick={() => navigate('/orders')} className="mt-6 w-full px-8 py-3 bg-green-500 text-white font-black rounded-2xl hover:bg-green-600 transition-all shadow-lg">Track Order</button>
      <button onClick={() => navigate('/')} className="mt-3 w-full px-8 py-3 border-2 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200 font-bold rounded-2xl hover:border-green-500 transition-all">Continue Shopping</button>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-black text-gray-800 dark:text-white mb-6">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ── Left: Delivery + Payment ── */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Delivery Address */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
            <h2 className="font-black text-base text-gray-800 dark:text-white mb-4 flex items-center gap-2">
              <MapPin size={16} className="text-green-500" /> Delivery Address
            </h2>

            {/* Address mode toggle */}
            {savedAddresses.length > 0 && (
              <div className="flex gap-1 bg-gray-100 dark:bg-gray-700 rounded-xl p-1 mb-4">
                <button type="button" onClick={() => setAddressMode('saved')}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                    addressMode === 'saved'
                      ? 'bg-white dark:bg-gray-600 text-green-600 shadow-sm'
                      : 'text-gray-500 dark:text-gray-400'
                  }`}>
                  📍 Saved Addresses
                </button>
                <button type="button" onClick={() => { setAddressMode('manual'); setSelectedAddressId(null); }}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                    addressMode === 'manual'
                      ? 'bg-white dark:bg-gray-600 text-green-600 shadow-sm'
                      : 'text-gray-500 dark:text-gray-400'
                  }`}>
                  ✏️ Enter Manually
                </button>
              </div>
            )}

            {/* Saved address picker */}
            {addressMode === 'saved' && savedAddresses.length > 0 && (
              <SavedAddressPicker
                addresses={savedAddresses}
                selected={selectedAddressId}
                onSelect={handleSelectSavedAddress}
                onAddNew={() => navigate('/profile')}
              />
            )}

            {/* Manual entry */}
            {addressMode === 'manual' && (
              <>
                {/* Live Location Button */}
                <button type="button" onClick={detectLocation} disabled={locLoading}
                  className={`w-full mb-4 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border-2 font-bold text-sm transition-all ${
                    locDetected
                      ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                      : 'border-dashed border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-green-400 hover:text-green-600'
                  }`}>
                  {locLoading
                    ? <><Loader size={15} className="animate-spin" /> Detecting location...</>
                    : locDetected
                      ? <><Navigation size={15} /> Re-detect My Location</>
                      : <><Navigation size={15} /> Use My Current Location</>}
                </button>

                <div className="flex items-center gap-3 mb-4">
                  <div className="flex-1 h-px bg-gray-200 dark:bg-gray-600" />
                  <span className="text-xs text-gray-400 font-bold">OR ENTER MANUALLY</span>
                  <div className="flex-1 h-px bg-gray-200 dark:bg-gray-600" />
                </div>
              </>
            )}

            {/* Name & Phone — always shown */}
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Full Name *</label>
                <div className="relative">
                  <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input name="name" value={form.name} onChange={handleChange} required placeholder="Enter your full name"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm focus:outline-none focus:border-green-500 text-gray-700 dark:text-white" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Phone Number *</label>
                <div className="relative">
                  <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input name="phone" value={form.phone} onChange={handleChange} required placeholder="10-digit mobile number" maxLength={10}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm focus:outline-none focus:border-green-500 text-gray-700 dark:text-white" />
                </div>
              </div>

              {/* Address fields — shown for manual OR as read-only preview for saved */}
              {addressMode === 'manual' && (
                <>
                  <div>
                    <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">
                      Street Address *
                      {locDetected && <span className="ml-2 text-green-500 font-normal">📍 Auto-filled</span>}
                    </label>
                    <textarea name="address" value={form.address} onChange={handleChange} required
                      placeholder="House no, Street, Area" rows={2}
                      className={`w-full px-4 py-2.5 rounded-xl border-2 bg-transparent text-sm focus:outline-none focus:border-green-500 text-gray-700 dark:text-white resize-none ${
                        locDetected ? 'border-green-400 dark:border-green-600' : 'border-gray-200 dark:border-gray-600'
                      }`} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">
                        City *{locDetected && <span className="ml-1 text-green-500">📍</span>}
                      </label>
                      <input name="city" value={form.city} onChange={handleChange} required placeholder="City"
                        className={`w-full px-4 py-2.5 rounded-xl border-2 bg-transparent text-sm focus:outline-none focus:border-green-500 text-gray-700 dark:text-white ${
                          locDetected ? 'border-green-400 dark:border-green-600' : 'border-gray-200 dark:border-gray-600'
                        }`} />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">
                        Pincode *{locDetected && <span className="ml-1 text-green-500">📍</span>}
                      </label>
                      <input name="pincode" value={form.pincode} onChange={handleChange} required placeholder="6-digit pincode" maxLength={6}
                        className={`w-full px-4 py-2.5 rounded-xl border-2 bg-transparent text-sm focus:outline-none focus:border-green-500 text-gray-700 dark:text-white ${
                          locDetected ? 'border-green-400 dark:border-green-600' : 'border-gray-200 dark:border-gray-600'
                        }`} />
                    </div>
                  </div>
                </>
              )}

              {/* Show selected address preview in saved mode */}
              {addressMode === 'saved' && selectedAddressId && (() => {
                const addr = savedAddresses.find(a => a._id === selectedAddressId);
                if (!addr) return null;
                return (
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3 text-sm text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600">
                    <p className="font-bold text-gray-800 dark:text-white text-xs mb-1">Delivering to:</p>
                    <p>{addr.street}</p>
                    <p>{addr.city}{addr.state ? `, ${addr.state}` : ''} — {addr.pincode}</p>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Coupon */}
          <CouponInput
            orderAmount={subtotal}
            appliedCoupon={appliedCoupon}
            onApply={(disc, code) => setAppliedCoupon({ discount: disc, code })}
            onRemove={() => setAppliedCoupon(null)}
          />

          {/* Payment Method */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
            <h2 className="font-black text-base text-gray-800 dark:text-white mb-4 flex items-center gap-2">
              <CreditCard size={16} className="text-green-500" /> Payment Method
            </h2>
            <div className="space-y-2">
              {[
                { value: 'cod',  label: 'Cash on Delivery',    icon: <Banknote size={16} />,                        desc: 'Pay when order arrives'              },
                { value: 'upi',  label: 'UPI / QR Code',       icon: <span className="font-black text-xs">₹</span>, desc: 'PhonePe, GPay, Paytm — via Razorpay' },
                { value: 'card', label: 'Credit / Debit Card', icon: <CreditCard size={16} />,                      desc: 'Visa, Mastercard — via Razorpay'     },
              ].map(opt => (
                <label key={opt.value}
                  className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                    form.paymentMethod === opt.value
                      ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                      : 'border-gray-200 dark:border-gray-600 hover:border-green-300'
                  }`}>
                  <input type="radio" name="paymentMethod" value={opt.value}
                    checked={form.paymentMethod === opt.value} onChange={handleChange} className="accent-green-500" />
                  <div className={`p-1.5 rounded-lg ${form.paymentMethod === opt.value ? 'bg-green-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>
                    {opt.icon}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-gray-800 dark:text-white">{opt.label}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>
            {(form.paymentMethod === 'upi' || form.paymentMethod === 'card') && (
              <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl">
                <p className="text-xs text-blue-700 dark:text-blue-300 font-medium">🔒 Secure payment via Razorpay.</p>
              </div>
            )}
          </div>

          {/* Submit */}
          <button type="submit" disabled={loading}
            className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-70 text-white font-black py-4 rounded-2xl transition-all shadow-lg hover:shadow-xl active:scale-[0.98] flex items-center justify-center gap-2">
            {loading
              ? <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processing...</>
              : form.paymentMethod === 'cod'
                ? <>Place Order · ₹{finalAmount.toFixed(0)}</>
                : <>Pay Now · ₹{finalAmount.toFixed(0)}</>}
          </button>
        </form>

        {/* ── Right: Order Summary ── */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 lg:sticky lg:top-24">
            <h2 className="font-black text-base text-gray-800 dark:text-white mb-4">
              Order Summary ({cartItems.length} item{cartItems.length !== 1 ? 's' : ''})
            </h2>
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {cartItems.map(item => (
                <div key={item._id} className="flex items-center gap-3">
                  <img src={item.image} alt={item.name}
                    className="w-12 h-12 rounded-xl object-contain bg-gray-50 dark:bg-gray-700 p-1 flex-shrink-0"
                    onError={e => { e.target.src = 'https://via.placeholder.com/48/f0fdf4/16a34a?text=?'; }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 truncate">{item.name}</p>
                    <p className="text-xs text-gray-400">x{item.quantity}</p>
                  </div>
                  <p className="font-bold text-sm text-gray-800 dark:text-white flex-shrink-0">
                    ₹{((item.discountedPrice || item.price) * item.quantity).toFixed(0)}
                  </p>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 dark:border-gray-700 mt-4 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-300"><span>Subtotal</span><span>₹{subtotal.toFixed(0)}</span></div>
              <div className="flex justify-between text-gray-600 dark:text-gray-300">
                <span>Delivery</span>
                <span className={deliveryFee === 0 ? 'text-green-600 font-bold' : ''}>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-300"><span>Platform Fee</span><span>₹2</span></div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600 dark:text-green-400 font-bold">
                  <span>🏷️ Coupon ({appliedCoupon?.code})</span><span>-₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between font-black text-base text-gray-900 dark:text-white border-t border-gray-100 dark:border-gray-700 pt-2 mt-1">
                <span>Total</span><span>₹{finalAmount.toFixed(0)}</span>
              </div>
              {discount > 0 && (
                <p className="text-xs text-green-600 dark:text-green-400 font-bold text-center bg-green-50 dark:bg-green-900/20 rounded-lg py-1.5">
                  🎉 You're saving ₹{discount} on this order!
                </p>
              )}
            </div>
            {deliveryFee > 0 && (
              <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-xl">
                <p className="text-xs text-yellow-700 dark:text-yellow-300 font-medium">
                  🚚 Add ₹{(499 - subtotal).toFixed(0)} more for FREE delivery!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
