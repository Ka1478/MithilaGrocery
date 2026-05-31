// src/pages/CartPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight, Tag, Truck, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { validateCoupon } from '../api/coupons';
import { getLoyalty } from '../api/loyalty';
import toast from 'react-hot-toast';

const CartPage = () => {
  const { cartItems, updateQuantity, removeFromCart, subtotal, deliveryFee, total, totalItems } = useCart();
  const { user } = useAuth();

  const [couponCode, setCouponCode]       = useState('');
  const [couponData, setCouponData]       = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const [loyalty, setLoyalty]             = useState(null);
  const [usePoints, setUsePoints]         = useState(false);
  const [pointsToRedeem, setPointsToRedeem] = useState(0);

  useEffect(() => {
    if (user) {
      getLoyalty().then(setLoyalty).catch(() => {});
    }
  }, [user]);

  const couponDiscount  = couponData?.discount || 0;
  const loyaltyDiscount = usePoints ? Math.min(pointsToRedeem / 10, subtotal * 0.2) : 0; // max 20% off
  const grandTotal      = Math.max((total + 2) - couponDiscount - loyaltyDiscount, 0);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) { toast.error('Enter a coupon code'); return; }
    setCouponLoading(true);
    try {
      const res = await validateCoupon(couponCode, subtotal);
      setCouponData(res);
      toast.success(res.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
      setCouponData(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponData(null);
    setCouponCode('');
    toast.success('Coupon removed');
  };

  const handleTogglePoints = () => {
    if (!loyalty?.canRedeem) {
      toast.error(`You need at least ${loyalty?.minRedeem} points to redeem`);
      return;
    }
    setUsePoints(!usePoints);
    if (!usePoints) {
      setPointsToRedeem(Math.min(loyalty.points, 1000)); // max 1000 pts per order
      toast.success(`Using ${Math.min(loyalty.points, 1000)} points for ₹${Math.floor(Math.min(loyalty.points, 1000) / 10)} off`);
    } else {
      setPointsToRedeem(0);
    }
  };

  const savings = cartItems.reduce((sum, item) => {
    if (item.price && item.discountedPrice)
      return sum + (item.price - item.discountedPrice) * item.quantity;
    return sum;
  }, 0);

  if (cartItems.length === 0) return (
    <div className="max-w-md mx-auto px-4 py-20 text-center">
      <div className="bg-green-50 dark:bg-green-900/20 rounded-full w-28 h-28 flex items-center justify-center mx-auto mb-6">
        <ShoppingBag size={50} className="text-green-400"/>
      </div>
      <h2 className="text-2xl font-black text-gray-800 dark:text-white">Your cart is empty!</h2>
      <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">Add items to get started.</p>
      <Link to="/" className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-green-500 text-white font-black rounded-2xl hover:bg-green-600 transition-all shadow-lg">
        Start Shopping <ArrowRight size={16}/>
      </Link>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-black text-gray-800 dark:text-white mb-6">
        🛒 My Cart <span className="text-green-500">({totalItems} items)</span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-3">
          {/* Delivery banner */}
          {deliveryFee > 0 ? (
            <div className="flex items-center gap-2 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-2xl px-4 py-3">
              <Truck size={16} className="text-yellow-600"/>
              <p className="text-sm font-semibold text-yellow-800 dark:text-yellow-200">
                Add <span className="font-black text-yellow-600">₹{499 - subtotal}</span> more for FREE delivery!
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-2xl px-4 py-3">
              <Truck size={16} className="text-green-600"/>
              <p className="text-sm font-bold text-green-700 dark:text-green-300">🎉 You've unlocked FREE delivery!</p>
            </div>
          )}

          {cartItems.map(item => (
            <div key={item._id} className="flex items-center gap-4 bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
              <img src={item.image} alt={item.name}
                className="w-16 h-16 object-contain rounded-xl bg-gray-50 dark:bg-gray-700 p-1 flex-shrink-0"
                onError={e => { e.target.src = 'https://via.placeholder.com/64/f0fdf4/16a34a?text=?'; }}/>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-green-600 dark:text-green-400">{item.category}</p>
                <h3 className="font-bold text-gray-800 dark:text-white text-sm truncate">{item.name}</h3>
                <p className="text-xs text-gray-400">{item.unit || '1 unit'}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-black text-gray-900 dark:text-white">₹{item.discountedPrice || item.price}</span>
                  {item.discountedPrice && item.price > item.discountedPrice && (
                    <span className="text-xs text-gray-400 line-through">₹{item.price}</span>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center gap-1 border-2 border-green-500 rounded-xl overflow-hidden">
                  <button onClick={() => updateQuantity(item._id, item.quantity - 1)} className="w-8 h-8 flex items-center justify-center hover:bg-green-500 hover:text-white transition-colors text-green-600 dark:text-green-400">
                    <Minus size={13}/>
                  </button>
                  <span className="w-8 text-center font-black text-sm text-gray-800 dark:text-white">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item._id, item.quantity + 1)} className="w-8 h-8 flex items-center justify-center hover:bg-green-500 hover:text-white transition-colors text-green-600 dark:text-green-400">
                    <Plus size={13}/>
                  </button>
                </div>
                <p className="text-sm font-black text-gray-700 dark:text-gray-200">
                  ₹{((item.discountedPrice || item.price) * item.quantity).toFixed(0)}
                </p>
                <button onClick={() => removeFromCart(item._id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400 hover:text-red-600 transition-colors">
                  <Trash2 size={14}/>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="space-y-4">

          {/* Coupon */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4">
            <h3 className="font-black text-sm text-gray-800 dark:text-white mb-3 flex items-center gap-2">
              <Tag size={14}/> Apply Coupon
            </h3>
            {couponData ? (
              <div className="flex items-center justify-between bg-green-50 dark:bg-green-900/20 border border-green-300 dark:border-green-700 rounded-xl px-3 py-2">
                <div>
                  <p className="font-black text-green-700 dark:text-green-300 text-sm">{couponData.coupon.code}</p>
                  <p className="text-xs text-green-600 dark:text-green-400">Saving ₹{couponDiscount}!</p>
                </div>
                <button onClick={handleRemoveCoupon} className="text-red-500 hover:text-red-700 text-xs font-bold">Remove</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code"
                  className="flex-1 px-3 py-2 text-sm rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-green-500 text-gray-700 dark:text-white uppercase font-bold tracking-wider"/>
                <button onClick={handleApplyCoupon} disabled={couponLoading}
                  className="px-3 py-2 bg-green-500 text-white text-sm font-bold rounded-xl hover:bg-green-600 transition-colors disabled:opacity-60">
                  {couponLoading ? '...' : 'Apply'}
                </button>
              </div>
            )}
          </div>

          {/* Loyalty Points */}
          {user && loyalty && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4">
              <h3 className="font-black text-sm text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                <Star size={14} className="text-yellow-500"/> Loyalty Points
              </h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-gray-700 dark:text-gray-200">
                    {loyalty.points} points = ₹{loyalty.redeemValue} off
                  </p>
                  <p className="text-xs text-gray-400">
                    {loyalty.canRedeem ? 'Tap to use your points' : `Need ${loyalty.minRedeem} pts to redeem`}
                  </p>
                </div>
                <button
                  onClick={handleTogglePoints}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                    usePoints
                      ? 'bg-purple-500 text-white'
                      : loyalty.canRedeem
                      ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 border border-purple-200'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {usePoints ? '✓ Applied' : 'Use Points'}
                </button>
              </div>
              {usePoints && (
                <p className="text-xs text-purple-600 dark:text-purple-400 font-bold mt-2">
                  🎉 Using {pointsToRedeem} points → ₹{Math.floor(loyaltyDiscount)} discount!
                </p>
              )}
            </div>
          )}

          {/* Bill Details */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4">
            <h3 className="font-black text-sm text-gray-800 dark:text-white mb-4">Bill Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-300">
                <span>Items Total ({totalItems})</span><span>₹{subtotal.toFixed(0)}</span>
              </div>
              {savings > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Product Savings</span><span>-₹{savings.toFixed(0)}</span>
                </div>
              )}
              {couponDiscount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Coupon ({couponData?.coupon?.code})</span><span>-₹{couponDiscount}</span>
                </div>
              )}
              {usePoints && loyaltyDiscount > 0 && (
                <div className="flex justify-between text-purple-600">
                  <span>Points Discount</span><span>-₹{Math.floor(loyaltyDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600 dark:text-gray-300">
                <span>Delivery Fee</span>
                {deliveryFee === 0
                  ? <span className="text-green-600 font-bold">FREE</span>
                  : <span>₹{deliveryFee}</span>
                }
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-300">
                <span>Platform Fee</span><span>₹2</span>
              </div>
              <div className="border-t border-gray-100 dark:border-gray-700 pt-3 flex justify-between font-black text-base text-gray-900 dark:text-white">
                <span>Grand Total</span>
                <span>₹{grandTotal.toFixed(0)}</span>
              </div>
              {(savings > 0 || couponDiscount > 0 || loyaltyDiscount > 0) && (
                <p className="text-center text-xs text-green-600 font-bold bg-green-50 dark:bg-green-900/20 py-1.5 rounded-xl">
                  🎉 You're saving ₹{(savings + couponDiscount + Math.floor(loyaltyDiscount)).toFixed(0)} on this order!
                </p>
              )}
            </div>
          </div>

          {/* Checkout Button */}
          <Link
            to="/checkout"
            state={{
              couponCode: couponData?.coupon?.code || null,
              couponDiscount,
              loyaltyPointsUsed: usePoints ? pointsToRedeem : 0,
              loyaltyDiscount: Math.floor(loyaltyDiscount),
              grandTotal,
            }}
            className="flex items-center justify-center gap-2 w-full bg-green-500 hover:bg-green-600 text-white font-black py-4 rounded-2xl transition-all shadow-lg hover:shadow-xl active:scale-[0.98] text-base"
          >
            Proceed to Checkout <ArrowRight size={18}/>
          </Link>
          <p className="text-center text-xs text-gray-400 dark:text-gray-500">🔒 Safe & Secure Checkout</p>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
