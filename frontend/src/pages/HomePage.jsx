// src/pages/HomePage.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Zap, Clock, Shield, Star, Store, Truck } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import RecentlyViewed from '../components/RecentlyViewed';
import { ProductGridSkeleton } from '../components/ProductSkeleton';
import { getProducts } from '../api/products';
import { getPublicStats } from '../api/stats';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import FlashSaleBadge from '../components/FlashSaleBadge';

import { useLanguage } from '../context/LanguageContext';

const CATEGORIES = [
  { name:'Fruits',        emoji:'🍎', bg:'bg-red-50 dark:bg-red-900/20',     border:'border-red-200 dark:border-red-700' },
  { name:'Vegetables',    emoji:'🥦', bg:'bg-green-50 dark:bg-green-900/20', border:'border-green-200 dark:border-green-700' },
  { name:'Dairy',         emoji:'🥛', bg:'bg-blue-50 dark:bg-blue-900/20',   border:'border-blue-200 dark:border-blue-700' },
  { name:'Snacks',        emoji:'🍿', bg:'bg-yellow-50 dark:bg-yellow-900/20',border:'border-yellow-200 dark:border-yellow-700' },
  { name:'Beverages',     emoji:'🧃', bg:'bg-purple-50 dark:bg-purple-900/20',border:'border-purple-200 dark:border-purple-700' },
  { name:'Bakery',        emoji:'🍞', bg:'bg-amber-50 dark:bg-amber-900/20', border:'border-amber-200 dark:border-amber-700' },
  { name:'Household',     emoji:'🧹', bg:'bg-teal-50 dark:bg-teal-900/20',   border:'border-teal-200 dark:border-teal-700' },
  { name:'Personal Care', emoji:'🧴', bg:'bg-pink-50 dark:bg-pink-900/20',   border:'border-pink-200 dark:border-pink-700' },
];

const BANNERS = [
  { title:'Fresh Fruits & Veggies',   subtitle:'Farm to doorstep in minutes',    discount:'Up to 40% OFF',       bg:'from-green-500 to-emerald-600', emoji:'🥬🍅🥝', cta:'Shop Now',  link:'/products/Vegetables' },
  { title:'Morning Dairy Essentials', subtitle:'Fresh milk, curd, paneer daily', discount:'FREE Delivery ₹299+', bg:'from-blue-400 to-cyan-500',     emoji:'🥛🧀🥚', cta:'Order Now', link:'/products/Dairy' },
  { title:'Snacks & Munchies',        subtitle:'Late night cravings sorted',     discount:'Buy 2 Get 1 FREE',    bg:'from-orange-400 to-yellow-500', emoji:'🍿🍫🥜', cta:'Explore',   link:'/products/Snacks' },
];

const FEATURES = [
  { icon:<Zap size={20}/>,    title:'10-Minute Delivery', desc:'Ultra-fast express delivery', color:'text-yellow-500', bg:'bg-yellow-50 dark:bg-yellow-900/20' },
  { icon:<Clock size={20}/>,  title:'Open 24/7',           desc:'We never close',              color:'text-green-500',  bg:'bg-green-50 dark:bg-green-900/20'  },
  { icon:<Shield size={20}/>, title:'100% Fresh',          desc:'Quality guaranteed',          color:'text-blue-500',   bg:'bg-blue-50 dark:bg-blue-900/20'    },
  { icon:<Star size={20}/>,   title:'Best Prices',         desc:'Guaranteed lowest',           color:'text-purple-500', bg:'bg-purple-50 dark:bg-purple-900/20'},
];

const HomePage = () => {
  const [products, setProducts]         = useState([]);
  const [loadingP, setLoadingP]         = useState(true);
  const [stats, setStats]               = useState(null);
  const [activeBanner, setActiveBanner] = useState(0);
  const navigate                        = useNavigate();
  const { addProduct }                  = useRecentlyViewed();

  const [flashProducts, setFlashProducts] = useState([]);

  const { t } = useLanguage();

useEffect(() => {
  getProducts({ limit: 10, isFeatured: true })
    .then(setProducts).catch(console.error).finally(() => setLoadingP(false));
  getPublicStats().then(setStats).catch(console.error);
  // Fetch flash sale products
  getProducts({ limit: 50 }).then(all => {
    const flash = all.filter(p =>
      p.flashSale?.active && p.flashSale?.endsAt && new Date(p.flashSale.endsAt) > new Date()
    );
    setFlashProducts(flash);
  }).catch(console.error);
}, []);

  useEffect(() => {
    const t = setInterval(() => setActiveBanner(p => (p + 1) % BANNERS.length), 4000);
    return () => clearInterval(t);
  }, []);

  const banner = BANNERS[activeBanner];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-10">

      {/* Hero Banner */}
      <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-r ${banner.bg} p-6 md:p-10 text-white transition-all duration-700`}>
        <div className="relative z-10 max-w-md">
          <span className="inline-block bg-white/20 backdrop-blur-sm text-white text-xs font-black px-3 py-1.5 rounded-full mb-3">
            🎉 {banner.discount}
          </span>
          <h1 className="text-2xl md:text-4xl font-black leading-tight mb-2">{banner.title}</h1>
          <p className="text-white/80 mb-5 text-sm md:text-base">{banner.subtitle}</p>
          <Link to={banner.link}
            className="inline-flex items-center gap-2 bg-white text-gray-900 font-black px-5 py-2.5 rounded-2xl hover:bg-gray-100 transition-all shadow-lg active:scale-95">
            {banner.cta} <ArrowRight size={16} />
          </Link>
        </div>
        <div className="absolute right-6 top-1/2 -translate-y-1/2 text-7xl md:text-9xl opacity-30 pointer-events-none">
          {banner.emoji}
        </div>
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
          {BANNERS.map((_, i) => (
            <button key={i} onClick={() => setActiveBanner(i)}
              className={`rounded-full transition-all ${i === activeBanner ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/50'}`} />
          ))}
        </div>
      </div>

      {/* Feature Highlights */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {FEATURES.map((f, i) => (
          <div key={i} className="flex items-center gap-3 bg-white dark:bg-gray-800 rounded-2xl p-3 border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className={`p-2 rounded-xl ${f.bg} ${f.color}`}>{f.icon}</div>
            <div>
              <p className="font-bold text-sm text-gray-800 dark:text-white">{f.title}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recently Viewed — shows only if user has viewed products */}
      <RecentlyViewed />

      {/* ── Flash Sales Section ── */}
{flashProducts.length > 0 && (
  <section className="bg-gradient-to-r from-orange-500 to-red-500 rounded-3xl p-5 md:p-6 overflow-hidden relative">
    <div className="absolute top-0 right-0 text-[120px] opacity-10 pointer-events-none leading-none">⚡</div>

    <div className="flex items-center justify-between mb-4">
      <div>
        <h2 className="text-xl font-black text-white flex items-center gap-2">
          ⚡ Flash Sales
        </h2>
        <p className="text-orange-100 text-sm">Limited time deals — grab them fast!</p>
      </div>
      <Link to="/products" className="text-white font-bold text-sm bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-xl transition-colors">
        View All →
      </Link>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
      {flashProducts.slice(0, 5).map(p => (
        <ProductCard key={p._id} product={p} onView={() => addProduct(p)} />
      ))}
    </div>
  </section>
)}

      {/* Categories */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-black text-gray-800 dark:text-white">Shop by Category</h2>
          <Link to="/products" className="text-green-600 dark:text-green-400 font-bold text-sm flex items-center gap-1 hover:gap-2 transition-all">
            View All <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
          {CATEGORIES.map(cat => (
            <button key={cat.name} onClick={() => navigate(`/products/${cat.name}`)}
              className={`flex flex-col items-center gap-2 p-3 rounded-2xl ${cat.bg} border ${cat.border} hover:scale-105 transition-all duration-200 active:scale-95 group`}>
              <span className="text-2xl md:text-3xl group-hover:scale-110 transition-transform">{cat.emoji}</span>
              <span className="text-[10px] md:text-xs font-bold text-gray-700 dark:text-gray-200 text-center leading-tight">{cat.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Promo Banners */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative bg-gradient-to-r from-orange-400 to-yellow-400 rounded-2xl p-5 overflow-hidden">
          <p className="text-xs font-black text-orange-900 uppercase tracking-wider">🔥 Hot Deal</p>
          <h3 className="text-lg font-black text-white mt-1">Fresh Fruits Combo</h3>
          <p className="text-sm text-white/80">Mango, Papaya, Pineapple</p>
          <Link to="/products/Fruits" className="inline-block mt-3 bg-white text-orange-600 text-xs font-black px-4 py-1.5 rounded-xl hover:bg-orange-50 transition-colors">
            Shop Now →
          </Link>
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-6xl opacity-40">🍋</span>
        </div>
        <div className="relative bg-gradient-to-r from-green-500 to-teal-500 rounded-2xl p-5 overflow-hidden">
          <p className="text-xs font-black text-green-900 uppercase tracking-wider">✨ Daily Fresh</p>
          <h3 className="text-lg font-black text-white mt-1">Farm Fresh Vegetables</h3>
          <p className="text-sm text-white/80">Delivered directly from farms</p>
          <Link to="/products/Vegetables" className="inline-block mt-3 bg-white text-green-600 text-xs font-black px-4 py-1.5 rounded-xl hover:bg-green-50 transition-colors">
            Order Now →
          </Link>
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-6xl opacity-40">🥕</span>
        </div>
      </div>

      {/* Featured Products */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-black text-gray-800 dark:text-white">⭐ Featured Products</h2>
          <Link to="/products" className="text-green-600 dark:text-green-400 font-bold text-sm flex items-center gap-1 hover:gap-2 transition-all">
            See All <ArrowRight size={14} />
          </Link>
        </div>
        {loadingP ? <ProductGridSkeleton count={10} /> : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {products.map(p => (
              <ProductCard
                key={p._id}
                product={p}
                onView={() => addProduct(p)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Stats */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-3xl p-6 text-center border border-green-100 dark:border-green-800">
        <p className="text-2xl font-black text-gray-800 dark:text-white mb-1">🛒 Why MithilaGrocery?</p>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">Trusted by our growing community</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { value: stats?.totalUsers,    label: 'Happy Customers'    },
            { value: stats?.totalProducts, label: 'Products Available' },
            { value: stats?.totalOrders,   label: 'Orders Delivered'   },
            { value: stats?.totalSellers,  label: 'Verified Sellers'   },
          ].map((s, i) => (
            <div key={i}>
              <p className="text-2xl font-black text-green-600">
                {s.value != null ? s.value.toLocaleString('en-IN') : '...'}
              </p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Sell CTA */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 dark:from-gray-700 dark:to-gray-800 rounded-3xl p-6 md:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-green-500 rounded-2xl flex items-center justify-center flex-shrink-0">
            <Store size={28} />
          </div>
          <div>
            <h3 className="text-xl font-black">Sell on MithilaGrocery</h3>
            <p className="text-gray-300 text-sm mt-0.5">Reach thousands of customers. Zero listing fees. Start today!</p>
          </div>
        </div>
        <Link to="/seller/register"
          className="flex-shrink-0 flex items-center gap-2 bg-green-500 hover:bg-green-400 text-white font-black px-6 py-3 rounded-2xl transition-all shadow-lg hover:shadow-xl active:scale-95 whitespace-nowrap">
          Become a Seller <ArrowRight size={16} />
        </Link>
      </div>

      {/* Delivery Partner CTA */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-700 dark:to-blue-800 rounded-3xl p-6 md:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0">
            <Truck size={28} />
          </div>
          <div>
            <h3 className="text-xl font-black">Join as Delivery Partner</h3>
            <p className="text-blue-100 text-sm mt-0.5">Earn on your own schedule. Flexible hours. Start delivering today!</p>
          </div>
        </div>
        <Link to="/delivery/register"
          className="flex-shrink-0 flex items-center gap-2 bg-white hover:bg-blue-50 text-blue-600 font-black px-6 py-3 rounded-2xl transition-all shadow-lg hover:shadow-xl active:scale-95 whitespace-nowrap">
          Apply Now <ArrowRight size={16} />
        </Link>
      </div>


    </div>
  );
};

export default HomePage;