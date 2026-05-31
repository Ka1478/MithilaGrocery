// frontend/src/components/RecentlyViewed.jsx
import React, { useRef } from 'react';
import { Eye, ChevronLeft, ChevronRight, X, ShoppingCart } from 'lucide-react';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

const RecentlyViewed = () => {
  const { items, clearAll } = useRecentlyViewed();
  const { addToCart }       = useCart();
  const scrollRef           = useRef();

  if (items.length === 0) return null;

  const scroll = (dir) => {
    if (scrollRef.current)
      scrollRef.current.scrollBy({ left: dir * 220, behavior: 'smooth' });
  };

  return (
    <section className="max-w-7xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
            <Eye size={16} className="text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h2 className="font-black text-gray-800 dark:text-white text-lg">
              Continue Shopping
            </h2>
            <p className="text-xs text-gray-400">Your recently viewed products</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => scroll(-1)}
            className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center transition-colors">
            <ChevronLeft size={16} className="text-gray-600 dark:text-gray-300" />
          </button>
          <button onClick={() => scroll(1)}
            className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center transition-colors">
            <ChevronRight size={16} className="text-gray-600 dark:text-gray-300" />
          </button>
          <button onClick={clearAll}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-500 transition-colors font-bold ml-1">
            <X size={12} /> Clear
          </button>
        </div>
      </div>

      {/* Horizontal Scroll Row */}
      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto pb-2"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {items.map((product) => (
          <div key={product._id}
            className="flex-shrink-0 w-44 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 overflow-hidden group">

            {/* Image */}
            <div className="relative h-32 bg-gray-50 dark:bg-gray-700 overflow-hidden">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                onError={e => {
                  e.target.src = `https://via.placeholder.com/176x128/f0fdf4/16a34a?text=${encodeURIComponent(product.name)}`;
                }}
              />
              <span className="absolute top-1.5 left-1.5 text-[9px] font-black bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-1.5 py-0.5 rounded-full shadow">
                {product.category}
              </span>
              {product.discountedPrice && (
                <span className="absolute top-1.5 right-1.5 text-[9px] font-black bg-green-500 text-white px-1.5 py-0.5 rounded-full">
                  {Math.round(((product.price - product.discountedPrice) / product.price) * 100)}% OFF
                </span>
              )}
            </div>

            {/* Info */}
            <div className="p-3">
              <p className="text-xs font-bold text-gray-800 dark:text-white truncate">
                {product.name}
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5">{product.unit}</p>

              <div className="flex items-center gap-1 mt-1">
                <span className="font-black text-sm text-gray-900 dark:text-white">
                  ₹{product.discountedPrice || product.price}
                </span>
                {product.discountedPrice && (
                  <span className="text-[10px] text-gray-400 line-through">
                    ₹{product.price}
                  </span>
                )}
              </div>

              <button
                onClick={() => { addToCart(product); toast.success(`${product.name} added!`); }}
                className="mt-2 w-full flex items-center justify-center gap-1 py-1.5 bg-green-500 hover:bg-green-600 text-white text-xs font-black rounded-xl transition-colors active:scale-95">
                <ShoppingCart size={11} /> Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default RecentlyViewed;