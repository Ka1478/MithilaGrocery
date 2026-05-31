import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart, Search, MapPin, Sun, Moon, User, LogOut,
  Package, ChevronDown, Menu, X, Store, Gift, Heart
} from 'lucide-react';
import { useCart }     from '../context/CartContext';
import { useAuth }     from '../context/AuthContext';
import { useSeller }   from '../context/SellerContext';
import { useTheme }    from '../context/ThemeContext';
import { searchProducts } from '../api/products';
import { useLanguage } from '../context/LanguageContext';

// ── Brand Logo (reused in both navbars) ───────────────────────
const BrandLogo = ({ to = '/', subtitle = 'मिथिला का भरोसा, हर घर तक' }) => (
  <Link to={to} className="flex items-center gap-2 flex-shrink-0">
    <img src="/logo.png" alt="MithilaGrocery" className="h-12 w-auto object-contain drop-shadow-md" />
    <div className="hidden sm:flex flex-col" style={{ lineHeight: 1 }}>
      {/* Brand name */}
      <div className="flex items-baseline">
        <span style={{
          fontSize: '1.7rem',
          fontWeight: 900,
          color: '#9dff25',
          WebkitTextStroke: '1px #06ad44',
          textShadow: '2px 2px 0px #0ca143, 3px 3px 6px rgba(0,0,0,0.3)',
          fontFamily: 'Georgia, serif',
          letterSpacing: '-0.5px',
          lineHeight: 1,
        }}>Mithila</span>
        <span style={{
          fontSize: '1.7rem',
          fontWeight: 900,
          color: '#f9cb16',
          WebkitTextStroke: '1px #c2270c',
          textShadow: '2px 2px 0px #c2270c, 3px 3px 6px rgba(0,0,0,0.3)',
          fontFamily: 'Georgia, serif',
          letterSpacing: '-0.5px',
          lineHeight: 1,
        }}>Grocery</span>
      </div>
      {/* Slogan */}
      <span style={{
        fontSize: '0.95rem',
        fontWeight: 800,
        color: '#f98f16',
        textShadow: '1px 1px 3px rgba(0,0,0,0.25)',
        letterSpacing: '0.3px',
        fontFamily: 'sans-serif',
        marginTop: '3px',
        whiteSpace: 'nowrap',
      }}>{subtitle}</span>
    </div>
  </Link>
);

// ─────────────────────────────────────────────────────────────
const Navbar = () => {
  const { totalItems }           = useCart();
  const { user, logout }         = useAuth();
  const { seller, sellerLogout } = useSeller();
  const { isDark, toggleTheme }  = useTheme();
  const navigate                 = useNavigate();

  const [searchQuery, setSearchQuery]         = useState('');
  const [suggestions, setSuggestions]         = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showUserMenu, setShowUserMenu]       = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen]   = useState(false);
  const [location, setLocation]               = useState('Detecting...');

  const searchRef   = useRef(null);
  const userMenuRef = useRef(null);

  const { lang, toggleLang, t } = useLanguage();

  // ── Auto-detect location ──────────────────────────────────
  useEffect(() => {
    if (!navigator.geolocation) { setLocation('Select Location'); return; }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res  = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&format=json`);
          const data = await res.json();
          const addr = data.address || {};
          const city    = addr.city || addr.town || addr.village || 'Unknown';
          const pincode = addr.postcode || '';
          setLocation(pincode ? `${city}, ${pincode}` : city);
        } catch { setLocation('Select Location'); }
      },
      () => setLocation('Select Location'),
      { timeout: 8000 }
    );
  }, []);

  // ── Search suggestions ────────────────────────────────────
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.trim().length > 1) {
        try {
          const results = await searchProducts(searchQuery);
          setSuggestions(results.slice(0, 5));
          setShowSuggestions(true);
        } catch { setSuggestions([]); }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // ── Close on outside click ────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current   && !searchRef.current.contains(e.target))   setShowSuggestions(false);
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) { navigate(`/products?search=${encodeURIComponent(searchQuery)}`); setShowSuggestions(false); }
  };

  const handleSuggestionClick = (product) => {
    navigate(`/product/${product._id}`); setSearchQuery(''); setShowSuggestions(false);
  };

  const handleLocationClick = () => {
    setLocation('Detecting...');
    if (!navigator.geolocation) { setLocation('Select Location'); return; }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res  = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&format=json`);
          const data = await res.json();
          const addr = data.address || {};
          const city    = addr.city || addr.town || addr.village || 'Unknown';
          const pincode = addr.postcode || '';
          setLocation(pincode ? `${city}, ${pincode}` : city);
        } catch { setLocation('Select Location'); }
      },
      () => setLocation('Select Location'),
      { timeout: 8000 }
    );
  };

  const handleSellerLogout = () => { sellerLogout(); navigate('/'); setShowUserMenu(false); };
  const handleUserLogout   = () => { logout(); setShowUserMenu(false); };

  // ── SELLER NAVBAR ─────────────────────────────────────────
  if (seller) {
    return (
      <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 shadow-md transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 py-2">
          <div className="flex items-center gap-4">

            <BrandLogo to="/seller/dashboard" subtitle="Seller Dashboard" />

            {/* Shop badge */}
            <div className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-700">
              <Store size={14} className="text-green-600 dark:text-green-400" />
              <div className="text-left">
                <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">Seller Account</p>
                <p className="text-xs font-bold text-gray-800 dark:text-white truncate max-w-[120px]">{seller.shopName}</p>
              </div>
            </div>

            <div className="flex-1" />

            {/* Nav links */}
            <div className="hidden md:flex items-center gap-1">
              <Link to="/seller/dashboard" className="px-3 py-2 rounded-xl text-sm font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">Dashboard</Link>
              <Link to="/seller/products"  className="px-3 py-2 rounded-xl text-sm font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">My Products</Link>
            </div>

            {/* Theme */}
            <button onClick={toggleTheme} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              {isDark ? <Sun size={18} className="text-yellow-400" /> : <Moon size={18} className="text-gray-600" />}
            </button>

            {/* Language */}
            <button onClick={toggleLang} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-xs font-black"
              title={lang === 'en' ? 'हिंदी में बदलें' : 'Switch to English'}>
              {lang === 'en' ? '🇮🇳 हिं' : '🇬🇧 EN'}
            </button>

            {/* Seller menu */}
            <div ref={userMenuRef} className="relative">
              <button onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <div className="w-7 h-7 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-black">{seller.name?.[0]?.toUpperCase()}</span>
                </div>
                <ChevronDown size={14} className="text-gray-500 hidden sm:block" />
              </button>
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                    <p className="font-bold text-sm text-gray-800 dark:text-white">{seller.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{seller.email}</p>
                    <span className="inline-block mt-1 text-[10px] bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 px-2 py-0.5 rounded-full font-bold">SELLER</span>
                  </div>
                  <Link to="/seller/dashboard" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm text-gray-700 dark:text-gray-300"><Store size={15} /> Dashboard</Link>
                  <Link to="/seller/products"  onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm text-gray-700 dark:text-gray-300"><Package size={15} /> My Products</Link>
                  <div className="border-t border-gray-100 dark:border-gray-700">
                    <button onClick={handleSellerLogout} className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-red-50 dark:hover:bg-red-900/20 text-sm text-red-600">
                      <LogOut size={15} /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </header>
    );
  }

  // ── CUSTOMER NAVBAR ───────────────────────────────────────
  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 shadow-md transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 py-2">
        <div className="flex items-center gap-3">

          <BrandLogo to="/" subtitle="मिथिला का भरोसा, हर घर तक" />

          {/* Location */}
          <button onClick={handleLocationClick}
            className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-700 hover:bg-green-100 transition-colors flex-shrink-0">
            <MapPin size={14} className="text-green-600 dark:text-green-400 flex-shrink-0" />
            <div className="text-left">
              <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">Deliver to</p>
              <p className="text-xs font-bold text-gray-800 dark:text-white truncate max-w-[100px]">
                {location === 'Detecting...' ? '...' : location}
              </p>
            </div>
            <ChevronDown size={12} className="text-gray-500 flex-shrink-0" />
          </button>

          {/* Search */}
          <div ref={searchRef} className="flex-1 relative min-w-0">
            <form onSubmit={handleSearch} className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search groceries, fruits, snacks..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 focus:outline-none focus:border-green-500 transition-all text-sm font-medium"
              />
            </form>
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden z-50">
                {suggestions.map(product => (
                  <button key={product._id} onClick={() => handleSuggestionClick(product)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors text-left">
                    <img src={product.image} alt={product.name} className="w-8 h-8 rounded-lg object-contain bg-gray-100 dark:bg-gray-700 p-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 dark:text-white truncate">{product.name}</p>
                      <p className="text-xs text-green-600 dark:text-green-400">₹{product.discountedPrice || product.price}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1.5 flex-shrink-0">

            <button onClick={toggleTheme} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              {isDark ? <Sun size={18} className="text-yellow-400" /> : <Moon size={18} className="text-gray-600" />}
            </button>

            <button onClick={toggleLang} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-xs font-black"
              title={lang === 'en' ? 'हिंदी में बदलें' : 'Switch to English'}>
              {lang === 'en' ? '🇮🇳 हिं' : '🇬🇧 EN'}
            </button>

            <Link to="/cart" className="relative flex items-center gap-1.5 px-3 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl font-bold text-sm transition-all shadow-md hover:shadow-lg active:scale-95">
              <ShoppingCart size={17} />
              <span className="hidden sm:block">Cart</span>
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-yellow-400 text-gray-900 rounded-full text-xs font-black flex items-center justify-center animate-bounce">
                  {totalItems}
                </span>
              )}
            </Link>

            {user ? (
              <div ref={userMenuRef} className="relative">
                <button onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 px-2 py-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <div className="w-7 h-7 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-black">{user.name?.[0]?.toUpperCase()}</span>
                  </div>
                  <ChevronDown size={13} className="text-gray-500 hidden sm:block" />
                </button>
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                      <p className="font-bold text-sm text-gray-800 dark:text-white truncate">{user.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
                    </div>
                    <Link to="/profile"  onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm text-gray-700 dark:text-gray-300 transition-colors"><User size={15} /> My Profile</Link>
                    <Link to="/orders"   onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm text-gray-700 dark:text-gray-300 transition-colors"><Package size={15} /> My Orders</Link>
                    <Link to="/wishlist" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm text-gray-700 dark:text-gray-300 transition-colors"><Heart size={15} className="text-red-400" /> My Wishlist</Link>
                    <Link to="/referral" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm text-gray-700 dark:text-gray-300 transition-colors">
                      <Gift size={15} className="text-green-500" /> Refer & Earn
                      <span className="ml-auto text-[10px] bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-1.5 py-0.5 rounded-full font-bold">₹50</span>
                    </Link>
                    {user.isAdmin && (
                      <Link to="/admin" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm text-gray-700 dark:text-gray-300 transition-colors">
                        <span className="text-xs bg-red-500 text-white px-1.5 py-0.5 rounded-full font-black">ADMIN</span> Admin Panel
                      </Link>
                    )}
                    <div className="border-t border-gray-100 dark:border-gray-700">
                      <button onClick={handleUserLogout} className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-red-50 dark:hover:bg-red-900/20 text-sm text-red-600 transition-colors">
                        <LogOut size={15} /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-green-500 text-green-600 dark:text-green-400 font-bold text-sm hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors">
                <User size={15} /> Login
              </Link>
            )}

            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 space-y-1">
            <button onClick={handleLocationClick} className="flex items-center gap-2 w-full text-sm text-gray-700 dark:text-gray-300 py-2 px-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800">
              <MapPin size={14} className="text-green-600" />
              {location === 'Detecting...' ? 'Detecting location...' : location}
            </button>
            {user ? (
              <>
                <Link to="/profile"  onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 w-full text-sm text-gray-700 dark:text-gray-300 py-2 px-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800"><User size={14} /> My Profile</Link>
                <Link to="/orders"   onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 w-full text-sm text-gray-700 dark:text-gray-300 py-2 px-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800"><Package size={14} /> My Orders</Link>
                <Link to="/wishlist" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 w-full text-sm text-gray-700 dark:text-gray-300 py-2 px-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800"><Heart size={14} className="text-red-400" /> My Wishlist</Link>
                <Link to="/referral" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 w-full text-sm text-gray-700 dark:text-gray-300 py-2 px-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800"><Gift size={14} className="text-green-500" /> Refer & Earn ₹50</Link>
                {user.isAdmin && (
                  <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 w-full text-sm text-gray-700 dark:text-gray-300 py-2 px-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800">
                    <span className="text-xs bg-red-500 text-white px-1.5 py-0.5 rounded-full font-black">ADMIN</span> Panel
                  </Link>
                )}
                <button onClick={() => { handleUserLogout(); setMobileMenuOpen(false); }} className="flex items-center gap-2 w-full text-sm text-red-600 py-2 px-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20">
                  <LogOut size={14} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login"    onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 w-full text-sm font-bold text-green-600 py-2 px-2 rounded-xl hover:bg-green-50"><User size={14} /> Login</Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 w-full text-sm font-bold text-gray-600 dark:text-gray-300 py-2 px-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800">Register Free</Link>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
