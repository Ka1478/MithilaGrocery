// frontend/src/pages/ProductDetailPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Star, ShoppingCart, Plus, Minus, ArrowLeft,
  Zap, Shield, Truck, RotateCcw, Heart, Share2,
  ChevronLeft, ChevronRight, Package
} from 'lucide-react';
import { getProductById, getProducts } from '../api/products';
import { useCart } from '../context/CartContext';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import ProductCard from '../components/ProductCard';
import toast from 'react-hot-toast';

const ProductDetailPage = () => {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const { addToCart, updateQuantity, getItemQuantity } = useCart();
  const { addProduct } = useRecentlyViewed();

  const [product, setProduct]         = useState(null);
  const [related, setRelated]         = useState([]);
  const [loading, setLoading]         = useState(true);
  const [activeImg, setActiveImg]     = useState(0);
  const [wishlisted, setWishlisted]   = useState(false);
  const [imgError, setImgError]       = useState(false);

  const quantity = product ? getItemQuantity(product._id) : 0;

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    setActiveImg(0);
    setImgError(false);

    getProductById(id)
      .then(data => {
        setProduct(data);
        addProduct(data);
        // Check wishlist
        const wl = JSON.parse(localStorage.getItem('apnaration_wishlist') || '[]');
        setWishlisted(wl.includes(data._id));
        // Fetch related products
        return getProducts({ category: data.category, limit: 8 });
      })
      .then(rel => setRelated(rel.filter(p => p._id !== id).slice(0, 6)))
      .catch(() => toast.error('Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const toggleWishlist = () => {
    const wl = JSON.parse(localStorage.getItem('apnaration_wishlist') || '[]');
    const updated = wishlisted
      ? wl.filter(i => i !== product._id)
      : [...wl, product._id];
    localStorage.setItem('apnaration_wishlist', JSON.stringify(updated));
    setWishlisted(!wishlisted);
    toast(wishlisted ? 'Removed from wishlist' : '❤️ Added to wishlist');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: product.name, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied!');
    }
  };

  if (loading) return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-pulse">
        <div className="bg-gray-200 dark:bg-gray-700 rounded-3xl h-96" />
        <div className="space-y-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-xl w-1/3" />
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-xl w-2/3" />
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-xl w-1/2" />
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-xl w-full" />
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-xl w-4/5" />
          <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded-2xl w-full mt-6" />
        </div>
      </div>
    </div>
  );

  if (!product) return (
    <div className="text-center py-20">
      <Package size={60} className="text-gray-300 mx-auto mb-4" />
      <h2 className="text-xl font-black text-gray-800 dark:text-white">Product not found</h2>
      <button onClick={() => navigate('/products')}
        className="mt-4 px-6 py-2 bg-green-500 text-white rounded-xl font-bold">
        Browse Products
      </button>
    </div>
  );

  // Build images array
  const images = product.images?.length > 0
    ? product.images
    : product.image
      ? [product.image]
      : [`https://via.placeholder.com/400/f0fdf4/16a34a?text=${encodeURIComponent(product.name)}`];

  const discount = product.price && product.discountedPrice
    ? Math.round(((product.price - product.discountedPrice) / product.price) * 100)
    : 0;

  const finalPrice = product.discountedPrice || product.price;

  const PERKS = [
    { icon: <Truck size={15} className="text-green-500" />,    text: 'Free delivery above ₹499' },
    { icon: <Zap size={15} className="text-yellow-500" />,     text: '10-min express available' },
    { icon: <Shield size={15} className="text-blue-500" />,    text: '100% fresh guaranteed'   },
    { icon: <RotateCcw size={15} className="text-purple-500" />, text: 'Easy returns'           },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-6">
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-1 hover:text-green-600 transition-colors font-medium">
          <ArrowLeft size={14} /> Back
        </button>
        <span>/</span>
        <Link to="/products" className="hover:text-green-600 transition-colors">Products</Link>
        <span>/</span>
        <Link to={`/products/${product.category}`} className="hover:text-green-600 transition-colors">
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-gray-800 dark:text-white font-medium truncate max-w-[200px]">
          {product.name}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">

        {/* ── Left: Images ─────────────────────────────────────── */}
        <div className="space-y-3">

          {/* Main Image */}
          <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-3xl overflow-hidden aspect-square">

            {/* Badges */}
            {discount > 0 && (
              <div className="absolute top-4 left-4 z-10 bg-green-500 text-white text-sm font-black px-3 py-1 rounded-full flex items-center gap-1">
                <Zap size={12} fill="white" /> {discount}% OFF
              </div>
            )}
            {product.isExpress && (
              <div className="absolute top-4 right-4 z-10 bg-yellow-400 text-gray-900 text-sm font-black px-3 py-1 rounded-full">
                ⚡ 10 min
              </div>
            )}
            {product.stock === 0 && (
              <div className="absolute inset-0 bg-black/40 z-10 flex items-center justify-center rounded-3xl">
                <span className="bg-red-500 text-white font-black px-6 py-2 rounded-full text-lg">OUT OF STOCK</span>
              </div>
            )}

            <img
              src={imgError ? images[0] : images[activeImg]}
              alt={product.name}
              className="w-full h-full object-contain p-8"
              onError={() => setImgError(true)}
            />

            {/* Prev/Next arrows for multiple images */}
            {images.length > 1 && (
              <>
                <button
                  onClick={() => setActiveImg(i => (i - 1 + images.length) % images.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white dark:bg-gray-800 rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors z-10">
                  <ChevronLeft size={18} className="text-gray-600" />
                </button>
                <button
                  onClick={() => setActiveImg(i => (i + 1) % images.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white dark:bg-gray-800 rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors z-10">
                  <ChevronRight size={18} className="text-gray-600" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnail Strip */}
          {images.length > 1 && (
            <div className="flex gap-2 justify-center">
              {images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)}
                  className={`w-14 h-14 rounded-xl border-2 overflow-hidden bg-gray-50 dark:bg-gray-700 transition-all ${
                    activeImg === i
                      ? 'border-green-500 shadow-md scale-105'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-400'
                  }`}>
                  <img src={img} alt="" className="w-full h-full object-contain p-1"
                    onError={e => e.target.src = images[0]} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Right: Info ──────────────────────────────────────── */}
        <div className="flex flex-col gap-4">

          {/* Category + Actions */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-green-600 dark:text-green-400 uppercase tracking-wider bg-green-50 dark:bg-green-900/30 px-3 py-1 rounded-full">
              {product.category}
            </span>
            <div className="flex items-center gap-2">
              <button onClick={toggleWishlist}
                className={`p-2 rounded-xl transition-all ${
                  wishlisted
                    ? 'bg-red-50 dark:bg-red-900/20 text-red-500'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-400 hover:text-red-500'
                }`}>
                <Heart size={18} fill={wishlisted ? 'currentColor' : 'none'} />
              </button>
              <button onClick={handleShare}
                className="p-2 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-400 hover:text-green-500 transition-all">
                <Share2 size={18} />
              </button>
            </div>
          </div>

          {/* Name */}
          <h1 className="text-2xl font-black text-gray-800 dark:text-white leading-tight">
            {product.name}
          </h1>

          {/* Unit + Seller */}
          <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
            <span className="bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full font-semibold">
              {product.unit}
            </span>
            <span>Sold by <strong className="text-gray-700 dark:text-gray-200">{product.sellerName || 'ApnaRation'}</strong></span>
          </div>

          {/* Rating */}
          {product.rating > 0 && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-yellow-50 dark:bg-yellow-900/20 px-3 py-1.5 rounded-xl">
                <Star size={14} fill="#f59e0b" color="#f59e0b" />
                <span className="font-black text-sm text-gray-800 dark:text-white">{product.rating}</span>
              </div>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                ({product.reviews || 0} reviews)
              </span>
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                product.stock > 10
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                  : product.stock > 0
                    ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                    : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              }`}>
                {product.stock > 10 ? '✓ In Stock' : product.stock > 0 ? `Only ${product.stock} left!` : 'Out of Stock'}
              </span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-end gap-3">
            <span className="text-4xl font-black text-gray-900 dark:text-white">₹{finalPrice}</span>
            {discount > 0 && (
              <>
                <span className="text-xl text-gray-400 line-through mb-1">₹{product.price}</span>
                <span className="text-sm font-black text-green-600 bg-green-50 dark:bg-green-900/30 px-2 py-1 rounded-lg mb-1">
                  Save ₹{product.price - finalPrice}
                </span>
              </>
            )}
          </div>

          {/* Description */}
          {product.description && (
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-4">
              <p className="text-sm font-bold text-gray-700 dark:text-gray-200 mb-1">About this product</p>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                {product.description}
              </p>
            </div>
          )}

          {/* Add to Cart */}
          {product.stock > 0 ? (
            quantity === 0 ? (
              <button
                onClick={() => { addToCart(product); toast.success(`${product.name} added to cart!`); }}
                className="flex items-center justify-center gap-2 w-full bg-green-500 hover:bg-green-600 text-white font-black py-4 rounded-2xl transition-all shadow-lg hover:shadow-xl active:scale-[0.98] text-base">
                <ShoppingCart size={20} /> Add to Cart
              </button>
            ) : (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3 bg-green-50 dark:bg-green-900/30 border-2 border-green-500 rounded-2xl overflow-hidden flex-1">
                  <button
                    onClick={() => updateQuantity(product._id, quantity - 1)}
                    className="w-12 h-12 flex items-center justify-center hover:bg-green-500 hover:text-white transition-colors text-green-600 font-black text-xl">
                    <Minus size={18} />
                  </button>
                  <span className="flex-1 text-center text-xl font-black text-green-700 dark:text-green-400">
                    {quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(product._id, quantity + 1)}
                    className="w-12 h-12 flex items-center justify-center hover:bg-green-500 hover:text-white transition-colors text-green-600 font-black text-xl">
                    <Plus size={18} />
                  </button>
                </div>
                <span className="text-sm font-bold text-gray-500 dark:text-gray-400">
                  ₹{(finalPrice * quantity).toFixed(0)} total
                </span>
              </div>
            )
          ) : (
            <button disabled
              className="w-full bg-gray-200 dark:bg-gray-700 text-gray-400 font-black py-4 rounded-2xl cursor-not-allowed text-base">
              Out of Stock
            </button>
          )}

          {/* Perks */}
          <div className="grid grid-cols-2 gap-2">
            {PERKS.map((p, i) => (
              <div key={i} className="flex items-center gap-2 bg-gray-50 dark:bg-gray-700/50 rounded-xl p-2.5">
                {p.icon}
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">{p.text}</span>
              </div>
            ))}
          </div>

          {/* Tags */}
          {product.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {product.tags.map(tag => (
                <span key={tag}
                  className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 px-2.5 py-1 rounded-full">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-black text-gray-800 dark:text-white">
              More from {product.category}
            </h2>
            <Link to={`/products/${product.category}`}
              className="text-green-600 dark:text-green-400 font-bold text-sm hover:underline">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {related.map(p => (
              <ProductCard key={p._id} product={p} onView={() => addProduct(p)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetailPage;