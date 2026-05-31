import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import {
  Star, X, SlidersHorizontal, ChevronDown, ChevronRight,
  Tag, Zap, Package, Leaf, Truck, BadgePercent
} from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/ProductSkeleton';
import { getProducts } from '../api/products';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';

// ─── Nested Category Tree ─────────────────────────────────────────────────────
const CATEGORY_TREE = [
  { label: 'All Products', value: 'All', icon: '🛒', sub: [] },
  {
    label: 'Fruits & Vegetables', value: null, icon: '🥦',
    sub: [
      { label: 'Fresh Fruits',       category: 'Fruits',     subCategory: 'Fresh Fruits'     },
      { label: 'Fresh Vegetables',   category: 'Vegetables', subCategory: 'Fresh Vegetables' },
      { label: 'Herbs & Seasonings', category: 'Vegetables', subCategory: 'Herbs'            },
      { label: 'Organic Produce',    category: 'Fruits',     subCategory: 'Organic'          },
    ],
  },
  {
    label: 'Snacks & Beverages', value: null, icon: '🥤',
    sub: [
      { label: 'Chips & Namkeen',   category: 'Snacks',    subCategory: 'Chips'      },
      { label: 'Dry Fruits & Nuts', category: 'Snacks',    subCategory: 'Dry Fruits' },
      { label: 'Chocolates',        category: 'Snacks',    subCategory: 'Chocolates' },
      { label: 'Energy Drinks',     category: 'Beverages', subCategory: 'Energy'     },
      { label: 'Juices',            category: 'Beverages', subCategory: 'Juice'      },
      { label: 'Tea & Coffee',      category: 'Beverages', subCategory: 'Tea Coffee' },
      { label: 'Water & Soda',      category: 'Beverages', subCategory: 'Water'      },
    ],
  },
  {
    label: 'Dairy & Bakery', value: null, icon: '🥛',
    sub: [
      { label: 'Milk',           category: 'Dairy',  subCategory: 'Milk'     },
      { label: 'Curd & Yogurt',  category: 'Dairy',  subCategory: 'Curd'     },
      { label: 'Cheese',         category: 'Dairy',  subCategory: 'Cheese'   },
      { label: 'Butter & Ghee',  category: 'Dairy',  subCategory: 'Butter'   },
      { label: 'Bread',          category: 'Bakery', subCategory: 'Bread'    },
      { label: 'Cakes & Pastry', category: 'Bakery', subCategory: 'Cakes'    },
      { label: 'Biscuits',       category: 'Bakery', subCategory: 'Biscuits' },
    ],
  },
  {
    label: 'Breakfast & Gourmet', value: null, icon: '🥣',
    sub: [
      { label: 'Cereals & Oats',  category: 'Snacks', subCategory: 'Cereals' },
      { label: 'Honey & Spreads', category: 'Snacks', subCategory: 'Honey'   },
      { label: 'Edible Oils',     category: 'Snacks', subCategory: 'Oil'     },
      { label: 'Pulses & Grains', category: 'Snacks', subCategory: 'Pulses'  },
      { label: 'Masala & Spices', category: 'Snacks', subCategory: 'Spices'  },
    ],
  },
  {
    label: 'Home & Personal', value: null, icon: '🏠',
    sub: [
      { label: 'Cleaning Supplies', category: 'Household',     subCategory: 'Cleaning' },
      { label: 'Laundry',           category: 'Household',     subCategory: 'Laundry'  },
      { label: 'Skincare',          category: 'Personal Care', subCategory: 'Skincare' },
      { label: 'Hair Care',         category: 'Personal Care', subCategory: 'Hair'     },
      { label: 'Oral Care',         category: 'Personal Care', subCategory: 'Oral'     },
    ],
  },
];

const ALL_CATEGORIES = [
  'All','Fruits','Vegetables','Dairy','Snacks',
  'Beverages','Bakery','Household','Personal Care',
];

const SORT_OPTIONS = [
  { label: 'Relevance',          value: 'relevance'  },
  { label: 'Price: Low to High', value: 'price_asc'  },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Top Rated',          value: 'rating'     },
  { label: 'Most Discount',      value: 'discount'   },
  { label: 'Newest First',       value: 'newest'     },
];

const PRICE_PRESETS = [
  { label: 'Under ₹50',    min: 0,   max: 50    },
  { label: '₹50 – ₹100',  min: 50,  max: 100   },
  { label: '₹100 – ₹200', min: 100, max: 200   },
  { label: '₹200 – ₹500', min: 200, max: 500   },
  { label: 'Above ₹500',  min: 500, max: 99999 },
];

const DISCOUNT_OPTIONS = [
  { label: '10% or more', value: 10 },
  { label: '25% or more', value: 25 },
  { label: '40% or more', value: 40 },
  { label: '50% or more', value: 50 },
  { label: '70% or more', value: 70 },
];

const RATING_OPTIONS = [
  { label: '4★ & above', value: 4 },
  { label: '3★ & above', value: 3 },
  { label: '2★ & above', value: 2 },
];

// ─── FilterSection ────────────────────────────────────────────────────────────
const FilterSection = ({ title, icon, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-100 dark:border-gray-700 last:border-0">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between py-3 px-1 text-left">
        <span className="flex items-center gap-2 text-sm font-bold text-gray-800 dark:text-white">
          {icon} {title}
        </span>
        <ChevronDown size={14} className={`text-gray-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="pb-3 px-1">{children}</div>}
    </div>
  );
};

// ─── Chip ─────────────────────────────────────────────────────────────────────
const Chip = ({ label, onRemove }) => (
  <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs font-bold rounded-full">
    {label}
    <button onClick={onRemove} className="ml-0.5 hover:text-red-500 transition-colors"><X size={10} /></button>
  </span>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const ProductsPage = () => {
  const { category: routeCategory } = useParams();
  const [searchParams]              = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  const urlSort     = searchParams.get('sort')   || 'relevance';

  const [products, setProducts]                       = useState([]);
  const [loading, setLoading]                         = useState(true);
  const [selectedCategory, setSelectedCategory]       = useState(routeCategory || 'All');
  const [selectedSubCategory, setSelectedSubCategory] = useState('');
  const [sortBy, setSortBy]                           = useState(urlSort);
  const [showMobileFilter, setShowMobileFilter]       = useState(false);
  const [pricePreset, setPricePreset]                 = useState(null);
  const [priceMin, setPriceMin]                       = useState('');
  const [priceMax, setPriceMax]                       = useState('');
  const [minRating, setMinRating]                     = useState(0);
  const [minDiscount, setMinDiscount]                 = useState(0);
  const [inStockOnly, setInStockOnly]                 = useState(false);
  const [expressOnly, setExpressOnly]                 = useState(false);
  const [onSaleOnly, setOnSaleOnly]                   = useState(false);
  const [openGroups, setOpenGroups]                   = useState({
    'Fruits & Vegetables': true, 'Snacks & Beverages': true,
    'Dairy & Bakery': false, 'Breakfast & Gourmet': false, 'Home & Personal': false,
  });

  const { addProduct } = useRecentlyViewed();

  useEffect(() => {
    if (routeCategory) { setSelectedCategory(routeCategory); setSelectedSubCategory(''); }
    else { setSelectedCategory('All'); setSelectedSubCategory(''); }
  }, [routeCategory]);

  useEffect(() => { if (urlSort) setSortBy(urlSort); }, [urlSort]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {};
        if (selectedCategory !== 'All') params.category    = selectedCategory;
        if (selectedSubCategory)        params.subCategory = selectedSubCategory;
        if (searchQuery)                params.search      = searchQuery;
        if (sortBy !== 'relevance')     params.sort        = sortBy;
        if (pricePreset) {
          params.minPrice = pricePreset.min;
          params.maxPrice = pricePreset.max;
        } else {
          if (priceMin !== '') params.minPrice = Number(priceMin);
          if (priceMax !== '') params.maxPrice = Number(priceMax);
        }
        setProducts(await getProducts(params));
      } catch (err) {
        console.error('Products fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [selectedCategory, selectedSubCategory, sortBy, searchQuery, pricePreset, priceMin, priceMax]);

  const displayedProducts = products
    .filter(p => {
      if (minRating > 0 && (p.rating || 0) < minRating) return false;
      if (inStockOnly && (p.stock || 0) <= 0) return false;
      if (expressOnly && !p.isExpress) return false;
      if (onSaleOnly && !p.discountedPrice) return false;
      if (minDiscount > 0) {
        const disc = p.price && p.discountedPrice
          ? Math.round(((p.price - p.discountedPrice) / p.price) * 100) : 0;
        if (disc < minDiscount) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc')  return (a.discountedPrice || a.price) - (b.discountedPrice || b.price);
      if (sortBy === 'price_desc') return (b.discountedPrice || b.price) - (a.discountedPrice || a.price);
      if (sortBy === 'rating')     return (b.rating || 0) - (a.rating || 0);
      if (sortBy === 'newest')     return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'discount') {
        const da = a.price ? Math.round(((a.price - (a.discountedPrice || a.price)) / a.price) * 100) : 0;
        const db = b.price ? Math.round(((b.price - (b.discountedPrice || b.price)) / b.price) * 100) : 0;
        return db - da;
      }
      return 0;
    });

  const activeFilterCount =
    (pricePreset ? 1 : 0) + ((priceMin !== '' || priceMax !== '') ? 1 : 0) +
    (minRating > 0 ? 1 : 0) + (minDiscount > 0 ? 1 : 0) +
    (inStockOnly ? 1 : 0) + (expressOnly ? 1 : 0) + (onSaleOnly ? 1 : 0);

  const clearAllFilters = () => {
    setPricePreset(null); setPriceMin(''); setPriceMax('');
    setMinRating(0); setMinDiscount(0);
    setInStockOnly(false); setExpressOnly(false); setOnSaleOnly(false);
  };

  const selectCategory = (cat, subCat = '') => {
    setSelectedCategory(cat || 'All');
    setSelectedSubCategory(subCat);
  };

  const toggleGroup = (label) => setOpenGroups(prev => ({ ...prev, [label]: !prev[label] }));

  const pageTitle = searchQuery
    ? `Results for "${searchQuery}"`
    : selectedSubCategory || (selectedCategory === 'All' ? 'All Products' : selectedCategory);

  // ── Sidebar ────────────────────────────────────────────────────────────────
  const Sidebar = () => (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
      <div className="px-4 py-3 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
        <h3 className="text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">Categories</h3>
      </div>
      <ul className="py-2 px-2">
        <li>
          <button
            onClick={() => selectCategory('All')}
            className={`w-full flex items-center gap-2 text-left px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
              selectedCategory === 'All' ? 'bg-green-500 text-white' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <span>🛒</span> All Products
          </button>
        </li>
        {CATEGORY_TREE.slice(1).map(group => (
          <li key={group.label} className="mt-1">
            <button
              onClick={() => toggleGroup(group.label)}
              className="w-full flex items-center justify-between px-3 py-2 text-sm font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition-all"
            >
              <span className="flex items-center gap-2"><span>{group.icon}</span> {group.label}</span>
              <ChevronRight size={13} className={`text-gray-400 transition-transform duration-200 ${openGroups[group.label] ? 'rotate-90' : ''}`} />
            </button>
            {openGroups[group.label] && (
              <ul className="ml-5 mt-0.5 mb-1 border-l-2 border-gray-100 dark:border-gray-600 pl-2 space-y-0.5">
                {group.sub.map(sub => {
                  const isActive = selectedCategory === sub.category && selectedSubCategory === sub.subCategory;
                  return (
                    <li key={sub.label}>
                      <button
                        onClick={() => selectCategory(sub.category, sub.subCategory)}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                          isActive
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 font-bold'
                            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-800 dark:hover:text-gray-200'
                        }`}
                      >
                        {isActive ? '› ' : ''}{sub.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        ))}
      </ul>

      <div className="px-4 py-1 border-t border-gray-100 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
        <FilterSection title="Price Range" icon={<Tag size={13} className="text-green-500" />}>
          <div className="space-y-1.5 mb-3">
            {PRICE_PRESETS.map(p => (
              <label key={p.label} className="flex items-center gap-2 cursor-pointer group">
                <input type="radio" name="price" checked={pricePreset?.label === p.label}
                  onChange={() => { setPricePreset(p); setPriceMin(''); setPriceMax(''); }}
                  className="accent-green-500 w-3.5 h-3.5" />
                <span className={`text-xs font-semibold ${pricePreset?.label === p.label ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'}`}>
                  {p.label}
                </span>
              </label>
            ))}
            {pricePreset && <button onClick={() => setPricePreset(null)} className="text-xs text-red-400 hover:text-red-600 font-semibold">✕ Clear</button>}
          </div>
          <p className="text-xs text-gray-400 font-semibold mb-1.5">Custom Range (₹)</p>
          <div className="flex items-center gap-2">
            <input type="number" placeholder="Min" value={priceMin}
              onChange={e => { setPriceMin(e.target.value); setPricePreset(null); }}
              className="w-full px-2.5 py-1.5 text-xs border border-gray-200 dark:border-gray-600 rounded-lg bg-transparent text-gray-700 dark:text-gray-300 focus:outline-none focus:border-green-400" />
            <span className="text-gray-400 text-xs">–</span>
            <input type="number" placeholder="Max" value={priceMax}
              onChange={e => { setPriceMax(e.target.value); setPricePreset(null); }}
              className="w-full px-2.5 py-1.5 text-xs border border-gray-200 dark:border-gray-600 rounded-lg bg-transparent text-gray-700 dark:text-gray-300 focus:outline-none focus:border-green-400" />
          </div>
        </FilterSection>

        <FilterSection title="Customer Rating" icon={<Star size={13} className="text-yellow-400 fill-yellow-400" />}>
          <div className="space-y-1.5">
            {RATING_OPTIONS.map(opt => (
              <label key={opt.value} className="flex items-center gap-2 cursor-pointer group">
                <input type="radio" name="rating" checked={minRating === opt.value}
                  onChange={() => setMinRating(opt.value)} className="accent-yellow-400 w-3.5 h-3.5" />
                <span className={`flex items-center gap-1 text-xs font-semibold ${minRating === opt.value ? 'text-yellow-600 dark:text-yellow-400' : 'text-gray-600 dark:text-gray-400'}`}>
                  {'★'.repeat(opt.value)}{'☆'.repeat(5 - opt.value)}
                  <span className="text-gray-400 ml-1">& above</span>
                </span>
              </label>
            ))}
            {minRating > 0 && <button onClick={() => setMinRating(0)} className="text-xs text-red-400 hover:text-red-600 font-semibold">✕ Clear</button>}
          </div>
        </FilterSection>

        <FilterSection title="Discount" icon={<BadgePercent size={13} className="text-orange-500" />}>
          <div className="space-y-1.5">
            {DISCOUNT_OPTIONS.map(opt => (
              <label key={opt.value} className="flex items-center gap-2 cursor-pointer group">
                <input type="radio" name="discount" checked={minDiscount === opt.value}
                  onChange={() => setMinDiscount(opt.value)} className="accent-orange-500 w-3.5 h-3.5" />
                <span className={`text-xs font-semibold ${minDiscount === opt.value ? 'text-orange-600 dark:text-orange-400' : 'text-gray-600 dark:text-gray-400'}`}>
                  {opt.label}
                </span>
              </label>
            ))}
            {minDiscount > 0 && <button onClick={() => setMinDiscount(0)} className="text-xs text-red-400 hover:text-red-600 font-semibold">✕ Clear</button>}
          </div>
        </FilterSection>

        <FilterSection title="Availability" icon={<Zap size={13} className="text-blue-500" />} defaultOpen={false}>
          <div className="space-y-2">
            {[
              { label: 'In Stock Only',    state: inStockOnly, setter: setInStockOnly, icon: <Package size={12} className="text-green-500" /> },
              { label: 'Express Delivery', state: expressOnly, setter: setExpressOnly, icon: <Truck size={12} className="text-blue-500" />   },
              { label: 'On Sale',          state: onSaleOnly,  setter: setOnSaleOnly,  icon: <Leaf size={12} className="text-orange-500" />   },
            ].map(item => (
              <label key={item.label} className="flex items-center gap-2 cursor-pointer group">
                <input type="checkbox" checked={item.state} onChange={e => item.setter(e.target.checked)} className="accent-green-500 w-3.5 h-3.5 rounded" />
                <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-400 group-hover:text-gray-800 dark:group-hover:text-gray-200 transition-colors">
                  {item.icon} {item.label}
                </span>
              </label>
            ))}
          </div>
        </FilterSection>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Mobile category chips */}
      <div className="md:hidden mb-4">
        <div className="flex gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
          {ALL_CATEGORIES.map(cat => (
            <button key={cat} onClick={() => selectCategory(cat)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                selectedCategory === cat && !selectedSubCategory
                  ? 'bg-green-500 text-white shadow-md'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-600'
              }`}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-5">
        {/* Sidebar desktop */}
        <aside className="hidden md:block w-56 flex-shrink-0">
          <div className="sticky top-24">
            {activeFilterCount > 0 && (
              <div className="flex items-center justify-between mb-2 px-1">
                <span className="text-xs font-bold text-gray-500">{activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''} applied</span>
                <button onClick={clearAllFilters} className="text-xs text-red-500 font-bold hover:underline flex items-center gap-1">
                  <X size={10} /> Clear all
                </button>
              </div>
            )}
            <Sidebar />
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div>
              <h1 className="text-xl font-black text-gray-800 dark:text-white">{pageTitle}</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {loading ? 'Loading…' : `${displayedProducts.length} product${displayedProducts.length !== 1 ? 's' : ''} found`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setShowMobileFilter(true)}
                className={`md:hidden relative flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 text-sm font-bold transition-colors ${
                  activeFilterCount > 0 ? 'border-green-500 bg-green-50 text-green-600' : 'border-gray-200 bg-white text-gray-700'
                }`}>
                <SlidersHorizontal size={14} /> Filters
                {activeFilterCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>
              <div className="relative">
                <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                  className="appearance-none pl-3 pr-8 py-2 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-semibold text-gray-700 dark:text-gray-200 focus:outline-none focus:border-green-500 cursor-pointer">
                  {SORT_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
                <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400" />
              </div>
            </div>
          </div>

          {/* Active chips */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {pricePreset && <Chip label={`💰 ${pricePreset.label}`} onRemove={() => setPricePreset(null)} />}
              {(priceMin !== '' || priceMax !== '') && <Chip label={`💰 ₹${priceMin || 0} – ₹${priceMax || '∞'}`} onRemove={() => { setPriceMin(''); setPriceMax(''); }} />}
              {minRating > 0   && <Chip label={`⭐ ${minRating}+ stars`}  onRemove={() => setMinRating(0)}        />}
              {minDiscount > 0 && <Chip label={`🏷 ${minDiscount}%+ off`} onRemove={() => setMinDiscount(0)}      />}
              {inStockOnly     && <Chip label="📦 In Stock"               onRemove={() => setInStockOnly(false)}   />}
              {expressOnly     && <Chip label="⚡ Express"                onRemove={() => setExpressOnly(false)}   />}
              {onSaleOnly      && <Chip label="🔖 On Sale"                onRemove={() => setOnSaleOnly(false)}    />}
            </div>
          )}

          {loading ? (
            <ProductGridSkeleton count={12} />
          ) : displayedProducts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-5xl mb-4">🔍</p>
              <h3 className="text-lg font-black text-gray-800 dark:text-white">No products found</h3>
              <p className="text-gray-500 dark:text-gray-400 mt-1 mb-4">
                {activeFilterCount > 0 ? 'Try removing some filters' : 'Try a different category or search'}
              </p>
              <div className="flex justify-center gap-3 flex-wrap">
                {activeFilterCount > 0 && (
                  <button onClick={clearAllFilters} className="px-5 py-2 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 text-sm">Clear Filters</button>
                )}
                <button onClick={() => selectCategory('All')} className="px-5 py-2 bg-green-500 text-white rounded-xl font-bold hover:bg-green-600 text-sm">Browse All</button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {displayedProducts.map(product => (
                <ProductCard key={product._id} product={product} onView={() => addProduct(product)} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {showMobileFilter && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowMobileFilter(false)} />
          <div className="relative ml-auto w-72 bg-white dark:bg-gray-800 h-full overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-700">
              <h2 className="font-black text-gray-800 dark:text-white">Filters</h2>
              <button onClick={() => setShowMobileFilter(false)}><X size={20} className="text-gray-500" /></button>
            </div>
            <div className="p-3"><Sidebar /></div>
            <div className="sticky bottom-0 p-4 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 flex gap-3">
              <button onClick={clearAllFilters} className="flex-1 py-2.5 border-2 border-gray-200 rounded-xl text-sm font-bold text-gray-600 dark:text-gray-300">Clear All</button>
              <button onClick={() => setShowMobileFilter(false)} className="flex-1 py-2.5 bg-green-500 rounded-xl text-sm font-bold text-white">Apply</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
