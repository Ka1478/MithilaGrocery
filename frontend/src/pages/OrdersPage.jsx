import React, { useEffect, useState } from 'react';
import {
  Package, Clock, CheckCircle, Truck, XCircle,
  ChevronDown, ChevronUp, MapPin, Phone, CreditCard,
  ShoppingBag, RotateCcw, X, AlertTriangle
} from 'lucide-react';
import { getOrders, cancelOrder } from '../api/orders';
import { useCart } from '../context/CartContext';
import { generateInvoice } from '../utils/generateInvoice';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

// ── Timeline steps ─────────────────────────────────────────────
const TIMELINE_STEPS = [
  { key:'pending',          label:'Order Placed',     desc:'Your order has been received',    icon:<ShoppingBag size={14}/>, time:'0 min'     },
  { key:'confirmed',        label:'Confirmed',        desc:'Store is preparing your order',   icon:<CheckCircle size={14}/>, time:'2 min'     },
  { key:'packed',           label:'Packed',           desc:'Order packed and ready',          icon:<Package size={14}/>,     time:'5 min'     },
  { key:'out_for_delivery', label:'Out for Delivery', desc:'Delivery partner on the way',     icon:<Truck size={14}/>,       time:'8 min'     },
  { key:'delivered',        label:'Delivered',        desc:'Order delivered successfully ✓',  icon:<CheckCircle size={14}/>, time:'10-20 min' },
];

const STATUS_ORDER = ['pending','confirmed','packed','out_for_delivery','delivered'];

const STATUS_CONFIG = {
  pending:          { color:'text-yellow-600',  bg:'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200',  label:'Order Placed',     dot:'bg-yellow-400'  },
  confirmed:        { color:'text-blue-600',    bg:'bg-blue-50 dark:bg-blue-900/20 border-blue-200',        label:'Confirmed',        dot:'bg-blue-400'    },
  packed:           { color:'text-indigo-600',  bg:'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200',  label:'Packed',           dot:'bg-indigo-400'  },
  out_for_delivery: { color:'text-orange-600',  bg:'bg-orange-50 dark:bg-orange-900/20 border-orange-200',  label:'Out for Delivery', dot:'bg-orange-400'  },
  delivered:        { color:'text-green-600',   bg:'bg-green-50 dark:bg-green-900/20 border-green-200',     label:'Delivered',        dot:'bg-green-500'   },
  cancelled:        { color:'text-red-600',     bg:'bg-red-50 dark:bg-red-900/20 border-red-200',           label:'Cancelled',        dot:'bg-red-500'     },
};

// ── Progress bar ───────────────────────────────────────────────
const ProgressBar = ({ status }) => {
  if (status === 'cancelled') return null;
  const idx = STATUS_ORDER.indexOf(status);
  const pct = Math.round(((idx + 1) / STATUS_ORDER.length) * 100);
  return (
    <div className="px-4 pt-3">
      <div className="flex justify-between text-[10px] text-gray-400 mb-1">
        <span>Order Placed</span>
        <span className="font-bold text-green-600">{pct}% complete</span>
        <span>Delivered</span>
      </div>
      <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-green-400 to-green-600 rounded-full transition-all duration-700"
          style={{ width:`${pct}%` }}/>
      </div>
    </div>
  );
};

// ── Timeline ───────────────────────────────────────────────────
const OrderTimeline = ({ status }) => {
  if (status === 'cancelled') return (
    <div className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-xl">
      <XCircle size={18} className="text-red-500 flex-shrink-0"/>
      <p className="text-sm font-bold text-red-600">This order was cancelled</p>
    </div>
  );
  const currentIdx = STATUS_ORDER.indexOf(status);
  return (
    <div className="relative mt-2">
      {TIMELINE_STEPS.map((step, i) => {
        const isDone    = i <= currentIdx;
        const isCurrent = i === currentIdx;
        const isLast    = i === TIMELINE_STEPS.length - 1;
        return (
          <div key={step.key} className="flex gap-3 relative">
            {!isLast && (
              <div className="absolute left-3.5 top-7 bottom-0 w-0.5 z-0"
                style={{ backgroundColor: i < currentIdx ? '#22c55e' : '#e5e7eb' }}/>
            )}
            <div className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${
              isDone ? 'bg-green-500 text-white shadow-sm' : 'bg-gray-100 dark:bg-gray-700 text-gray-400'
            } ${isCurrent ? 'ring-4 ring-green-100 dark:ring-green-900/40' : ''}`}>
              {isDone ? <CheckCircle size={14}/> : step.icon}
            </div>
            <div className={`pb-4 flex-1 ${isLast ? 'pb-0' : ''}`}>
              <div className="flex items-center justify-between">
                <p className={`text-sm font-black ${isDone ? 'text-gray-800 dark:text-white' : 'text-gray-400'}`}>
                  {step.label}
                  {isCurrent && (
                    <span className="ml-2 text-[10px] font-black bg-green-500 text-white px-1.5 py-0.5 rounded-full animate-pulse">
                      LIVE
                    </span>
                  )}
                </p>
                <span className={`text-[10px] font-bold ${isDone ? 'text-green-600' : 'text-gray-300'}`}>
                  ~{step.time}
                </span>
              </div>
              <p className={`text-xs mt-0.5 ${isDone ? 'text-gray-500' : 'text-gray-300'}`}>{step.desc}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ── Cancel Modal ───────────────────────────────────────────────
const CancelModal = ({ order, onClose, onConfirm, loading }) => {
  const [reason, setReason] = useState('');
  const REASONS = [
    'Changed my mind',
    'Ordered by mistake',
    'Found better price elsewhere',
    'Delivery taking too long',
    'Other',
  ];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-red-100 dark:bg-red-900/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <AlertTriangle size={20} className="text-red-500"/>
          </div>
          <div>
            <h3 className="font-black text-gray-800 dark:text-white">Cancel Order?</h3>
            <p className="text-xs text-gray-500">#{order._id?.slice(-8).toUpperCase()}</p>
          </div>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
          This cannot be undone. Stock will be restored automatically.
        </p>
        <div className="mb-4">
          <p className="text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Reason *</p>
          <div className="space-y-2">
            {REASONS.map(r => (
              <label key={r} className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition-all ${
                reason === r
                  ? 'border-red-400 bg-red-50 dark:bg-red-900/20'
                  : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
              }`}>
                <input type="radio" name="reason" value={r}
                  checked={reason === r} onChange={() => setReason(r)}
                  className="accent-red-500"/>
                <span className="text-sm text-gray-700 dark:text-gray-300">{r}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 py-2.5 border-2 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 font-bold rounded-xl hover:bg-gray-50 transition-colors">
            Keep Order
          </button>
          <button onClick={() => onConfirm(reason)} disabled={!reason || loading}
            className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white font-black rounded-xl transition-colors flex items-center justify-center gap-2">
            {loading
              ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>
              : <><X size={14}/> Cancel Order</>}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Single Order Card ──────────────────────────────────────────
const OrderCard = ({ order, onCancelled }) => {
  const [expanded, setExpanded]     = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const { addToCart }               = useCart();
  const status = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
  const canCancel = ['pending','confirmed'].includes(order.status);

  const handleCancel = async (reason) => {
    setCancelling(true);
    try {
      await cancelOrder(order._id, reason);
      toast.success('Order cancelled successfully');
      setShowCancel(false);
      onCancelled(order._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel order');
    } finally { setCancelling(false); }
  };

  const handleReorder = () => {
    order.items?.forEach(item => {
      addToCart({
        _id:             item.product,
        name:            item.name,
        image:           item.image,
        price:           item.price,
        discountedPrice: item.discountedPrice,
        category:        item.category,
        quantity:        1,
      });
    });
    toast.success('Items added to cart! 🛒');
  };

  return (
    <>
      {showCancel && (
        <CancelModal
          order={order}
          onClose={() => setShowCancel(false)}
          onConfirm={handleCancel}
          loading={cancelling}
        />
      )}

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">

        {/* Header */}
        <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between gap-2 flex-wrap">
          <div>
            <p className="text-xs text-gray-400">Order ID</p>
            <p className="font-black text-sm text-gray-800 dark:text-white">
              #{order._id?.slice(-8).toUpperCase()}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold ${status.bg} ${status.color}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${status.dot} ${
                !['delivered','cancelled'].includes(order.status) ? 'animate-pulse' : ''
              }`}/>
              {status.label}
            </div>
            {canCancel && (
              <button onClick={() => setShowCancel(true)}
                className="flex items-center gap-1 px-3 py-1.5 bg-red-50 dark:bg-red-900/20 text-red-500 border border-red-200 dark:border-red-700 rounded-full text-xs font-bold hover:bg-red-100 transition-colors">
                <X size={11}/> Cancel
              </button>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <ProgressBar status={order.status}/>

        {/* Items preview */}
        <div className="p-4">
          <div className="flex gap-2 overflow-x-auto pb-1 mb-3" style={{ scrollbarWidth:'none' }}>
            {order.items?.map((item, idx) => (
              <div key={idx} className="flex-shrink-0 text-center">
                <img src={item.image} alt={item.name}
                  className="w-12 h-12 rounded-xl object-contain bg-gray-50 dark:bg-gray-700 p-1"
                  onError={e => { e.target.src = 'https://via.placeholder.com/48/f0fdf4/16a34a?text=?'; }}/>
                <p className="text-[9px] text-gray-400 mt-0.5 w-12 truncate">{item.name}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <p className="text-xs text-gray-400">
                {order.items?.length} item{order.items?.length !== 1 ? 's' : ''} ·{' '}
                {new Date(order.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
              </p>
              <p className="font-black text-gray-800 dark:text-white">₹{order.total?.toFixed(0)}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2.5 py-1.5 rounded-xl font-semibold">
                {order.paymentMethod === 'cod' ? '💵 COD' : '💳 Prepaid'}
              </span>
              <button onClick={() => setExpanded(!expanded)}
                className="flex items-center gap-1 text-xs font-bold text-green-600 dark:text-green-400 hover:underline">
                {expanded ? <><ChevronUp size={14}/> Less</> : <><ChevronDown size={14}/> Details</>}
              </button>
            </div>
          </div>
        </div>

        {/* Expanded details */}
        {expanded && (
          <div className="border-t border-gray-100 dark:border-gray-700 p-4 space-y-4 bg-gray-50 dark:bg-gray-800/50">

            {/* Timeline */}
            <div>
              <p className="text-xs font-black text-gray-400 uppercase tracking-wider mb-1">Tracking</p>
              <OrderTimeline status={order.status}/>
            </div>

            {/* Items detail */}
            <div>
              <p className="text-xs font-black text-gray-400 uppercase tracking-wider mb-2">Items</p>
              <div className="space-y-2">
                {order.items?.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 bg-white dark:bg-gray-800 rounded-xl p-2.5">
                    <img src={item.image} alt={item.name}
                      className="w-10 h-10 rounded-lg object-contain bg-gray-50 dark:bg-gray-700 p-1 flex-shrink-0"
                      onError={e => { e.target.src = 'https://via.placeholder.com/40/f0fdf4/16a34a?text=?'; }}/>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-800 dark:text-white truncate">{item.name}</p>
                      <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-black text-sm text-gray-800 dark:text-white flex-shrink-0">
                      ₹{((item.discountedPrice || item.price) * item.quantity).toFixed(0)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Address */}
            {order.address && (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-3">
                <p className="text-xs font-black text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <MapPin size={10}/> Delivery Address
                </p>
                <p className="text-sm font-bold text-gray-800 dark:text-white">{order.address.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {order.address.address}, {order.address.city} — {order.address.pincode}
                </p>
                {order.address.phone && (
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                    <Phone size={10}/> {order.address.phone}
                  </p>
                )}
              </div>
            )}

            {/* Bill */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-3">
              <p className="text-xs font-black text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                <CreditCard size={10}/> Bill Summary
              </p>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between text-gray-600 dark:text-gray-300">
                  <span>Subtotal</span><span>₹{order.subtotal?.toFixed(0)}</span>
                </div>
                <div className="flex justify-between text-gray-600 dark:text-gray-300">
                  <span>Delivery</span>
                  <span className={order.deliveryFee === 0 ? 'text-green-600 font-bold' : ''}>
                    {order.deliveryFee === 0 ? 'FREE' : `₹${order.deliveryFee}`}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600 dark:text-gray-300">
                  <span>Platform fee</span><span>₹2</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-green-600 dark:text-green-400 font-bold">
                    <span>Coupon discount</span><span>-₹{order.discount}</span>
                  </div>
                )}
                <div className="flex justify-between font-black text-gray-900 dark:text-white border-t border-gray-100 dark:border-gray-700 pt-1 mt-1">
                  <span>Total Paid</span><span>₹{order.total?.toFixed(0)}</span>
                </div>
              </div>
            </div>

            {/* Cancel reason */}
            {order.status === 'cancelled' && order.cancelReason && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-xl p-3">
                <p className="text-xs font-black text-red-500 mb-1">Cancellation Reason</p>
                <p className="text-sm text-red-600 dark:text-red-400">{order.cancelReason}</p>
              </div>
            )}

            {/* Download Invoice */}
            {order.status === 'delivered' && (
              <button onClick={() => generateInvoice(order)}
                className="w-full flex items-center justify-center gap-2 py-3 bg-blue-500 hover:bg-blue-600 text-white font-black rounded-xl transition-all active:scale-[0.98] text-sm">
                📄 Download Invoice PDF
              </button>
            )}

            {/* Action Buttons - Add this before closing expanded div */}
            <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
              {order.status === 'delivered' && (
                <>
                  <button onClick={handleReorder}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-xl font-black hover:bg-green-100 transition-colors text-sm">
                    <RotateCcw size={14}/> Reorder
                  </button>
                  <button onClick={() => generateInvoice(order)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-xl font-black hover:bg-blue-100 transition-colors text-sm">
                    📄 Invoice
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

// ── Main Page ──────────────────────────────────────────────────
const OrdersPage = () => {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState('all');

  useEffect(() => {
    getOrders().then(setOrders).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleCancelled = (orderId) => {
    setOrders(prev => prev.map(o =>
      o._id === orderId ? { ...o, status: 'cancelled' } : o
    ));
  };

  const FILTERS = [
    { key:'all',              label:'All'          },
    { key:'pending',          label:'Placed'       },
    { key:'confirmed',        label:'Confirmed'    },
    { key:'packed',           label:'Packed'       },
    { key:'out_for_delivery', label:'On the Way'   },
    { key:'delivered',        label:'Delivered'    },
    { key:'cancelled',        label:'Cancelled'    },
  ];

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin"/>
    </div>
  );

  if (!orders.length) return (
    <div className="max-w-md mx-auto px-4 py-20 text-center">
      <Package size={60} className="text-gray-300 dark:text-gray-600 mx-auto mb-4"/>
      <h2 className="text-xl font-black text-gray-800 dark:text-white">No orders yet</h2>
      <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 mb-4">Start shopping to see your orders here!</p>
      <a href="/products"
        className="inline-flex items-center gap-2 px-6 py-3 bg-green-500 text-white font-black rounded-2xl hover:bg-green-600 transition-colors">
        <ShoppingBag size={18}/> Browse Products
      </a>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-black text-gray-800 dark:text-white mb-1 flex items-center gap-2">
        <Package size={24} className="text-green-500"/> My Orders
      </h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
        {orders.length} order{orders.length !== 1 ? 's' : ''} total
      </p>

      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-5" style={{ scrollbarWidth:'none' }}>
        {FILTERS.map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              filter === f.key
                ? 'bg-green-500 text-white shadow-md'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:border-green-400'
            }`}>
            {f.label}
            {f.key !== 'all' && orders.filter(o => o.status === f.key).length > 0 && (
              <span className="ml-1.5 bg-white/30 px-1.5 py-0.5 rounded-full text-[9px]">
                {orders.filter(o => o.status === f.key).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12">
          <RotateCcw size={40} className="text-gray-300 mx-auto mb-3"/>
          <p className="text-gray-500 font-bold">No {filter} orders</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(order => (
            <OrderCard key={order._id} order={order} onCancelled={handleCancelled}/>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;