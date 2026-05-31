import React, { useState } from 'react';
import { Plus, Minus, Star, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import FlashSaleBadge from './FlashSaleBadge';

const ProductCard = ({ product, onView }) => {
  const { addToCart, updateQuantity, getItemQuantity } = useCart();
  const [imgError, setImgError] = useState(false);
  const navigate  = useNavigate();
  const quantity  = getItemQuantity(product._id);
  const stock     = product.stock ?? 0;

  // Check if flash sale is still active
  const isFlashActive = product.flashSale?.active &&
    product.flashSale?.endsAt &&
    new Date(product.flashSale.endsAt) > new Date();

  const discount = product.price && product.discountedPrice
    ? Math.round(((product.price - product.discountedPrice) / product.price) * 100)
    : 0;

  const finalPrice   = product.discountedPrice || product.price;
  const isOutOfStock = stock === 0;
  const isLowStock   = stock > 0 && stock <= 5;

  const handleCardClick = () => {
    if (onView) onView();
    navigate(`/product/${product._id}`);
  };

  return (
    <div
      onClick={handleCardClick}
      className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-700 overflow-hidden hover:-translate-y-1 cursor-pointer"
    >
      {/* Flash sale banner */}
      {isFlashActive && (
        <div className="bg-gradient-to-r from-orange-400 to-red-500 px-2 py-1 flex items-center justify-center gap-1">
          <Zap size={10} fill="white" className="text-white" />
          <span className="text-[10px] font-black text-white tracking-wide">
            {product.flashSale.label || '🔥 FLASH SALE'}
          </span>
        </div>
      )}

      {/* Discount badge */}
      {discount > 0 && !isOutOfStock && !isFlashActive && (
        <div className="absolute top-2 left-2 z-10 bg-green-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-0.5">
          <Zap size={9} fill="white" /> {discount}% OFF
        </div>
      )}

      {/* Flash sale discount badge */}
      {discount > 0 && isFlashActive && (
        <div className="absolute top-8 left-2 z-10 bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-0.5">
          <Zap size={9} fill="white" /> {discount}% OFF
        </div>
      )}

      {/* Out of stock */}
      {isOutOfStock && (
        <div className="absolute top-2 left-2 z-10 bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
          Out of Stock
        </div>
      )}

      {/* Low stock */}
      {isLowStock && !isFlashActive && (
        <div className="absolute top-2 right-2 z-10 bg-orange-400 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
          Only {stock} left!
        </div>
      )}

      {/* Express badge */}
      {product.isExpress && !isOutOfStock && !isLowStock && !isFlashActive && (
        <div className="absolute top-2 right-2 z-10 bg-yellow-400 text-gray-900 text-[10px] font-black px-2 py-0.5 rounded-full">
          ⚡ 10 min
        </div>
      )}

      {/* Image */}
      <div className={`relative h-36 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 overflow-hidden ${isOutOfStock ? 'opacity-50' : ''}`}>
        <img
          src={imgError
            ? `https://via.placeholder.com/200x144/f0fdf4/16a34a?text=${encodeURIComponent(product.name)}`
            : product.image}
          alt={product.name}
          className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-300"
          onError={() => setImgError(true)}
          loading="lazy"
        />
      </div>

      {/* Content */}
      <div className="p-3">
        <span className="text-[10px] font-bold text-green-600 dark:text-green-400 uppercase tracking-wider">
          {product.category}
        </span>

        <h3 className="text-sm font-bold text-gray-800 dark:text-white mt-0.5 line-clamp-2 leading-tight">
          {product.name}
        </h3>

        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{product.unit || '1 unit'}</p>

        {product.rating > 0 && (
          <div className="flex items-center gap-1 mt-1">
            <Star size={10} fill="#f59e0b" color="#f59e0b" />
            <span className="text-[10px] font-semibold text-gray-600 dark:text-gray-300">{product.rating}</span>
            <span className="text-[10px] text-gray-400">({product.reviews || 0})</span>
          </div>
        )}

        {/* Countdown timer */}
        {isFlashActive && (
          <div className="mt-1.5">
            <FlashSaleBadge endsAt={product.flashSale.endsAt} compact={true} />
          </div>
        )}

        {/* Low stock indicator */}
        {!isOutOfStock && stock <= 10 && !isFlashActive && (
          <p className="text-[10px] font-bold text-orange-500 mt-0.5">{stock} left in stock</p>
        )}

        <div className="flex items-center justify-between mt-2">
          <div>
            <span className={`text-base font-black ${isFlashActive ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
              ₹{finalPrice}
            </span>
            {discount > 0 && (
              <span className="text-xs text-gray-400 line-through ml-1.5">₹{product.price}</span>
            )}
          </div>

          {isOutOfStock ? (
            <span className="text-[10px] font-bold text-red-400 bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded-lg">
              Unavailable
            </span>
          ) : quantity === 0 ? (
            <button
              onClick={e => { e.stopPropagation(); addToCart(product); }}
              className={`flex items-center gap-1 active:scale-95 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-md hover:shadow-lg ${
                isFlashActive
                  ? 'bg-red-500 hover:bg-red-600'
                  : 'bg-green-500 hover:bg-green-600'
              }`}>
              <Plus size={12} /> Add
            </button>
          ) : (
            <div
              onClick={e => e.stopPropagation()}
              className={`flex items-center gap-1 border-2 rounded-xl overflow-hidden ${
                isFlashActive
                  ? 'bg-red-50 dark:bg-red-900/20 border-red-400'
                  : 'bg-green-50 dark:bg-green-900/30 border-green-500'
              }`}>
              <button
                onClick={() => updateQuantity(product._id, quantity - 1)}
                className={`w-7 h-7 flex items-center justify-center transition-colors font-bold ${
                  isFlashActive
                    ? 'hover:bg-red-500 hover:text-white text-red-600'
                    : 'hover:bg-green-500 hover:text-white text-green-600 dark:text-green-400'
                }`}>
                <Minus size={12} />
              </button>
              <span className={`text-sm font-black min-w-[16px] text-center ${
                isFlashActive ? 'text-red-700 dark:text-red-400' : 'text-green-700 dark:text-green-400'
              }`}>
                {quantity}
              </span>
              <button
                onClick={() => quantity < stock && updateQuantity(product._id, quantity + 1)}
                disabled={quantity >= stock}
                className={`w-7 h-7 flex items-center justify-center transition-colors font-bold ${
                  quantity >= stock
                    ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
                    : isFlashActive
                      ? 'hover:bg-red-500 hover:text-white text-red-600'
                      : 'hover:bg-green-500 hover:text-white text-green-600 dark:text-green-400'
                }`}>
                <Plus size={12} />
              </button>
            </div>
          )}
        </div>

        {quantity > 0 && quantity >= stock && (
          <p className="text-[10px] text-orange-500 font-bold mt-1 text-right">Max available qty</p>
        )}
      </div>
    </div>
  );
};

export default ProductCard;