// frontend/src/components/ReviewSection.jsx
import React, { useState, useEffect } from 'react';
import { Star, ThumbsUp, Trash2, Edit3, CheckCircle, AlertCircle } from 'lucide-react';
import { getReviews, addReview, deleteReview } from '../api/reviews';
import { getOrders } from '../api/orders';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

// ── Star Rating Input ─────────────────────────────────────────
const StarInput = ({ value, onChange, size = 24 }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map(star => (
      <button key={star} type="button" onClick={() => onChange(star)}
        className="transition-transform hover:scale-110 active:scale-95">
        <Star
          size={size}
          fill={star <= value ? '#f59e0b' : 'none'}
          color={star <= value ? '#f59e0b' : '#d1d5db'}
        />
      </button>
    ))}
  </div>
);

// ── Star Display (read-only) ──────────────────────────────────
const StarDisplay = ({ value, size = 14 }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map(star => (
      <Star key={star} size={size}
        fill={star <= Math.round(value) ? '#f59e0b' : 'none'}
        color={star <= Math.round(value) ? '#f59e0b' : '#d1d5db'} />
    ))}
  </div>
);

// ── Rating Summary Bar ────────────────────────────────────────
const RatingBar = ({ label, count, total }) => {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-4 text-right text-gray-500 dark:text-gray-400 font-bold">{label}</span>
      <Star size={10} fill="#f59e0b" color="#f59e0b" />
      <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
        <div className="h-full bg-yellow-400 rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }} />
      </div>
      <span className="w-6 text-gray-400">{count}</span>
    </div>
  );
};

// ── Main ReviewSection ────────────────────────────────────────
const ReviewSection = ({ productId }) => {
  const { user } = useAuth();

  const [reviews, setReviews]           = useState([]);
  const [loading, setLoading]           = useState(true);
  const [deliveredOrders, setDeliveredOrders] = useState([]);
  const [showForm, setShowForm]         = useState(false);
  const [submitting, setSubmitting]     = useState(false);
  const [myReview, setMyReview]         = useState(null);

  const [form, setForm] = useState({
    rating:  0,
    title:   '',
    comment: '',
    orderId: '',
  });

  useEffect(() => {
    fetchReviews();
    if (user) fetchDeliveredOrders();
  }, [productId, user]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const data = await getReviews(productId);
      setReviews(data);
      if (user) {
        const mine = data.find(r => r.user?._id === user._id || r.user === user._id);
        setMyReview(mine || null);
      }
    } catch { toast.error('Failed to load reviews'); }
    finally { setLoading(false); }
  };

  const fetchDeliveredOrders = async () => {
    try {
      const orders = await getOrders();
      const eligible = orders.filter(o =>
        o.status === 'delivered' &&
        o.items?.some(i => i.product?.toString() === productId || i.product === productId)
      );
      setDeliveredOrders(eligible);
    } catch {}
  };

  const canReview = user && deliveredOrders.length > 0 && !myReview;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.rating === 0) { toast.error('Please select a star rating'); return; }
    if (!form.orderId) { toast.error('Please select an order'); return; }
    setSubmitting(true);
    try {
      const review = await addReview({
        productId,
        orderId:  form.orderId,
        rating:   form.rating,
        title:    form.title,
        comment:  form.comment,
      });
      setReviews(prev => [review, ...prev]);
      setMyReview(review);
      setShowForm(false);
      setForm({ rating: 0, title: '', comment: '', orderId: '' });
      toast.success('Review submitted! Thank you 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm('Delete your review?')) return;
    try {
      await deleteReview(reviewId);
      setReviews(prev => prev.filter(r => r._id !== reviewId));
      setMyReview(null);
      toast.success('Review deleted');
    } catch { toast.error('Failed to delete review'); }
  };

  // ── Rating stats ──────────────────────────────────────────
  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  const ratingCounts = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
  }));

  return (
    <div className="mt-10">
      <h2 className="text-xl font-black text-gray-800 dark:text-white mb-6 flex items-center gap-2">
        <Star size={20} className="text-yellow-400" fill="#facc15" />
        Customer Reviews
        {reviews.length > 0 && (
          <span className="text-sm font-bold text-gray-400">({reviews.length})</span>
        )}
      </h2>

      {/* ── Rating Summary ── */}
      {reviews.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 mb-6">
          <div className="flex gap-8 items-center">
            {/* Big number */}
            <div className="text-center flex-shrink-0">
              <p className="text-6xl font-black text-gray-900 dark:text-white">{avgRating}</p>
              <StarDisplay value={Number(avgRating)} size={16} />
              <p className="text-xs text-gray-400 mt-1">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</p>
            </div>
            {/* Bars */}
            <div className="flex-1 space-y-1.5">
              {ratingCounts.map(({ star, count }) => (
                <RatingBar key={star} label={star} count={count} total={reviews.length} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Write Review Button / Status ── */}
      {!user && (
        <div className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-2xl mb-6">
          <AlertCircle size={18} className="text-blue-500 flex-shrink-0" />
          <p className="text-sm text-blue-700 dark:text-blue-300 font-medium">
            <a href="/login" className="font-black underline">Login</a> to write a review
          </p>
        </div>
      )}

      {user && myReview && (
        <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-2xl mb-6">
          <CheckCircle size={18} className="text-green-500 flex-shrink-0" />
          <p className="text-sm text-green-700 dark:text-green-300 font-medium">
            You have already reviewed this product
          </p>
        </div>
      )}

      {user && !myReview && deliveredOrders.length === 0 && (
        <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-2xl mb-6">
          <AlertCircle size={18} className="text-gray-400 flex-shrink-0" />
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
            You can only review products you have purchased and received
          </p>
        </div>
      )}

      {canReview && !showForm && (
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-5 py-3 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-black rounded-2xl transition-all shadow-md hover:shadow-lg active:scale-[0.98] mb-6">
          <Edit3 size={16} /> Write a Review
        </button>
      )}

      {/* ── Review Form ── */}
      {showForm && (
        <form onSubmit={handleSubmit}
          className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 mb-6 shadow-sm">
          <h3 className="font-black text-gray-800 dark:text-white mb-4">Your Review</h3>

          {/* Star Rating */}
          <div className="mb-4">
            <label className="text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">
              Rating *
            </label>
            <StarInput value={form.rating} onChange={v => setForm(p => ({ ...p, rating: v }))} size={28} />
            {form.rating > 0 && (
              <p className="text-xs text-yellow-600 font-bold mt-1">
                {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][form.rating]}
              </p>
            )}
          </div>

          {/* Order Select */}
          <div className="mb-4">
            <label className="text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">
              Select Order *
            </label>
            <select value={form.orderId} onChange={e => setForm(p => ({ ...p, orderId: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm text-gray-700 dark:text-white focus:outline-none focus:border-green-500">
              <option value="">Select the order you received</option>
              {deliveredOrders.map(o => (
                <option key={o._id} value={o._id}>
                  Order #{o._id.slice(-6).toUpperCase()} — {new Date(o.createdAt).toLocaleDateString('en-IN')}
                </option>
              ))}
            </select>
          </div>

          {/* Title */}
          <div className="mb-3">
            <label className="text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">
              Title (optional)
            </label>
            <input type="text" value={form.title}
              onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
              placeholder="Summarize your review in one line"
              maxLength={80}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm text-gray-700 dark:text-white focus:outline-none focus:border-green-500" />
          </div>

          {/* Comment */}
          <div className="mb-5">
            <label className="text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">
              Review (optional)
            </label>
            <textarea value={form.comment}
              onChange={e => setForm(p => ({ ...p, comment: e.target.value }))}
              placeholder="Share your experience with this product..."
              rows={3} maxLength={500}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm text-gray-700 dark:text-white focus:outline-none focus:border-green-500 resize-none" />
            <p className="text-right text-xs text-gray-400 mt-1">{form.comment.length}/500</p>
          </div>

          <div className="flex gap-3">
            <button type="submit" disabled={submitting}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-green-500 hover:bg-green-600 disabled:opacity-70 text-white font-black rounded-xl transition-all active:scale-[0.98]">
              {submitting
                ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <><Star size={15} /> Submit Review</>}
            </button>
            <button type="button" onClick={() => setShowForm(false)}
              className="px-5 py-3 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 font-bold rounded-xl hover:bg-gray-200 transition-colors">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* ── Reviews List ── */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 animate-pulse">
              <div className="flex gap-3">
                <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
          <Star size={40} className="text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="font-bold text-gray-500 dark:text-gray-400">No reviews yet</p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Be the first to review this product!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map(review => (
            <div key={review._id}
              className={`bg-white dark:bg-gray-800 rounded-2xl border p-5 shadow-sm transition-all ${
                review._id === myReview?._id
                  ? 'border-yellow-300 dark:border-yellow-700 bg-yellow-50/30 dark:bg-yellow-900/10'
                  : 'border-gray-100 dark:border-gray-700'
              }`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  {/* Avatar */}
                  <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                    <span className="text-white font-black text-sm">
                      {review.user?.name?.[0]?.toUpperCase() || '?'}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-black text-sm text-gray-800 dark:text-white">
                        {review.user?.name || 'Anonymous'}
                      </p>
                      {review._id === myReview?._id && (
                        <span className="text-[10px] bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 px-2 py-0.5 rounded-full font-bold">
                          Your Review
                        </span>
                      )}
                      {review.isVerifiedPurchase && (
                        <span className="flex items-center gap-0.5 text-[10px] text-green-600 dark:text-green-400 font-bold">
                          <CheckCircle size={10} /> Verified Purchase
                        </span>
                      )}
                    </div>
                    <StarDisplay value={review.rating} size={13} />
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(review.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'long', year: 'numeric'
                      })}
                    </p>
                  </div>
                </div>

                {/* Delete own review */}
                {review._id === myReview?._id && (
                  <button onClick={() => handleDelete(review._id)}
                    className="p-1.5 text-gray-300 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
                    <Trash2 size={15} />
                  </button>
                )}
              </div>

              {/* Title */}
              {review.title && (
                <p className="font-black text-gray-800 dark:text-white mt-3">{review.title}</p>
              )}

              {/* Comment */}
              {review.comment && (
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1.5 leading-relaxed">
                  {review.comment}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReviewSection;