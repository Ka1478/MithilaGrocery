// frontend/src/pages/WishlistPage.jsx
import React, { useState, useEffect } from 'react';
import { Heart, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { getProductById } from '../api/products';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

const WISHLIST_KEY = 'apnaration_wishlist';

const WishlistPage = () => {
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const { addToCart }             = useCart();
  const navigate                  = useNavigate();

  useEffect(() => {
    loadWishlist();
  }, []);

  const loadWishlist = async () => {
    setLoading(true);
    try {
      const ids = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
      if (ids.length === 0) { setProducts([]); setLoading(false); return; }
      const results = await Promise.allSettled(ids.map(id => getProductById(id)));
      const loaded  = results
        .filter(r => r.status === 'fulfilled')
        .map(r => r.value);
      setProducts(loaded);
    } catch { toast.error('Failed to load wishlist'); }
    finally { setLoading(false); }
  };

  const removeFromWishlist = (productId) => {
    const ids     = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
    const updated = ids.filter(id => id !== productId);
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(updated));
    setProducts(prev => prev.filter(p => p._id !== productId));
    toast.success('Removed from wishlist');
  };

  const handleAddToCart = (product) => {
    addToCart(product);
    toast.success(`${product.name} added to cart!`);
  };

  const clearWishlist = () => {
    localStorage.removeItem(WISHLIST_KEY);
    setProducts([]);
    toast.success('Wishlist cleared');
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-50 dark:bg-red-900/20 rounded-2xl flex items-center justify-center">
            <Heart size={20} className="text-red-500" fill="#ef4444" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-800 dark:text-white">My Wishlist</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {products.length} saved item{products.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        {products.length > 0 && (
          <button onClick={clearWishlist}
            className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-700 font-bold transition-colors">
            <Trash2 size={14} /> Clear All
          </button>
        )}
      </div>

      {/* Empty state */}
      {products.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-24 h-24 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-5">
            <Heart size={44} className="text-red-300" />
          </div>
          <h2 className="text-xl font-black text-gray-700 dark:text-white mb-2">Your wishlist is empty</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
            Click the ❤️ on any product to save it here
          </p>
          <Link to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-black rounded-2xl transition-all shadow-lg">
            Browse Products <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <>
          {/* Add all to cart */}
          <div className="flex justify-end mb-4">
            <button
              onClick={() => {
                products.forEach(p => { if (p.stock > 0) addToCart(p); });
                toast.success('All available items added to cart!');
              }}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-bold text-sm rounded-xl transition-all">
              <ShoppingCart size={15} /> Add All to Cart
            </button>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map(product => {
              const discount = product.price && product.discountedPrice
                ? Math.round(((product.price - product.discountedPrice) / product.price) * 100)
                : 0;
              const finalPrice  = product.discountedPrice || product.price;
              const isOutOfStock = product.stock === 0;

              return (
                <div key={product._id}
                  className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all overflow-hidden group">

                  {/* Image */}
                  <div
                    className="relative h-36 bg-gray-50 dark:bg-gray-700 cursor-pointer overflow-hidden"
                    onClick={() => navigate(`/product/${product._id}`)}>
                    <img src={product.image} alt={product.name}
                      className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-300"
                      onError={e => { e.target.src = `https://via.placeholder.com/200x144/f0fdf4/16a34a?text=${encodeURIComponent(product.name)}`; }} />
                    {discount > 0 && (
                      <span className="absolute top-2 left-2 bg-green-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                        {discount}% OFF
                      </span>
                    )}
                    {isOutOfStock && (
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <span className="bg-red-500 text-white text-xs font-black px-3 py-1 rounded-full">Out of Stock</span>
                      </div>
                    )}
                    {/* Remove button */}
                    <button
                      onClick={e => { e.stopPropagation(); removeFromWishlist(product._id); }}
                      className="absolute top-2 right-2 w-7 h-7 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center shadow-md hover:bg-red-50 transition-colors">
                      <Heart size={14} className="text-red-500" fill="#ef4444" />
                    </button>
                  </div>

                  {/* Info */}
                  <div className="p-3">
                    <p className="text-[10px] font-bold text-green-600 dark:text-green-400 uppercase">{product.category}</p>
                    <h3 className="text-sm font-bold text-gray-800 dark:text-white mt-0.5 line-clamp-2 leading-tight cursor-pointer hover:text-green-600 transition-colors"
                      onClick={() => navigate(`/product/${product._id}`)}>
                      {product.name}
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5">{product.unit}</p>

                    <div className="flex items-center justify-between mt-2">
                      <div>
                        <span className="font-black text-gray-900 dark:text-white">₹{finalPrice}</span>
                        {discount > 0 && (
                          <span className="text-xs text-gray-400 line-through ml-1">₹{product.price}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => handleAddToCart(product)}
                        disabled={isOutOfStock}
                        className={`flex-1 flex items-center justify-center gap-1 py-2 text-xs font-bold rounded-xl transition-all ${
                          isOutOfStock
                            ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                            : 'bg-green-500 hover:bg-green-600 text-white active:scale-95'
                        }`}>
                        <ShoppingCart size={12} />
                        {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                      </button>
                      <button
                        onClick={() => removeFromWishlist(product._id)}
                        className="w-9 h-9 flex items-center justify-center bg-red-50 dark:bg-red-900/20 text-red-500 rounded-xl hover:bg-red-100 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default WishlistPage;