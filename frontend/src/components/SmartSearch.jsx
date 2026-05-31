// frontend/src/components/SmartSearch.jsx
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Clock, TrendingUp, Star, Filter } from 'lucide-react';
import { searchProducts } from '../api/products';
import { useSearchHistory } from '../hooks/useSearchHistory';

const PRICE_RANGES = [
  { label: 'Under ₹50',    min: 0,   max: 50   },
  { label: '₹50–₹100',    min: 50,  max: 100  },
  { label: '₹100–₹200',   min: 100, max: 200  },
  { label: '₹200–₹500',   min: 200, max: 500  },
  { label: 'Above ₹500',  min: 500, max: 99999},
];

const SORT_OPTIONS = [
  { label: 'Relevance',       value: ''           },
  { label: 'Price: Low–High', value: 'price_asc'  },
  { label: 'Price: High–Low', value: 'price_desc' },
  { label: 'Top Rated',       value: 'rating'     },
  { label: 'Newest',          value: 'newest'     },
];

const TRENDING = ['Mangoes', 'Milk', 'Chips', 'Paneer', 'Bread', 'Eggs', 'Butter', 'Juice'];

const SmartSearch = ({ className = '' }) => {
  const navigate = useNavigate();
  const { history, addSearch, removeSearch, clearHistory } = useSearchHistory();

  const [query, setQuery]             = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen]               = useState(false);
  const [loading, setLoading]         = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange]   = useState(null);
  const [minRating, setMinRating]     = useState(0);
  const [sortBy, setSortBy]           = useState('');

  const wrapRef  = useRef();
  const inputRef = useRef();
  const timer    = useRef();

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
        setShowFilters(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Debounced suggestions
  useEffect(() => {
    clearTimeout(timer.current);
    if (query.trim().length < 2) { setSuggestions([]); setLoading(false); return; }
    setLoading(true);
    timer.current = setTimeout(async () => {
      try {
        const results = await searchProducts(query);
        setSuggestions(results.slice(0, 6));
      } catch { setSuggestions([]); }
      finally { setLoading(false); }
    }, 300);
  }, [query]);

  const buildParams = (q) => {
    const p = new URLSearchParams();
    if (q)            p.set('search', q);
    if (priceRange) { p.set('minPrice', priceRange.min); p.set('maxPrice', priceRange.max); }
    if (minRating > 0) p.set('minRating', minRating);
    if (sortBy)       p.set('sort', sortBy);
    return p.toString();
  };

  const handleSearch = (q = query) => {
    const term = q.trim();
    if (!term) return;
    addSearch(term);
    setOpen(false);
    setShowFilters(false);
    navigate(`/products?${buildParams(term)}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter')  handleSearch();
    if (e.key === 'Escape') { setOpen(false); inputRef.current?.blur(); }
  };

  const activeFilters = (priceRange ? 1 : 0) + (minRating > 0 ? 1 : 0) + (sortBy ? 1 : 0);

  return (
    <div ref={wrapRef} className={`relative ${className}`}>

      {/* Input Bar */}
      <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 bg-gray-50 dark:bg-gray-800 transition-all ${
        open ? 'border-green-500 shadow-lg' : 'border-gray-200 dark:border-gray-700'
      }`}>

        {loading
          ? <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
          : <Search size={15} className="text-gray-400 flex-shrink-0" />
        }

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search groceries, fruits, snacks..."
          className="flex-1 bg-transparent text-sm text-gray-800 dark:text-white placeholder-gray-400 focus:outline-none font-medium"
        />

        {query && (
          <button onClick={() => { setQuery(''); setSuggestions([]); inputRef.current?.focus(); }}
            className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0">
            <X size={14} />
          </button>
        )}

        {/* Filter toggle */}
        <button
          onClick={() => { setShowFilters(!showFilters); setOpen(true); }}
          className={`relative flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold transition-colors flex-shrink-0 ${
            showFilters || activeFilters > 0
              ? 'bg-green-500 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-300'
          }`}
        >
          <Filter size={11} />
          <span className="hidden sm:block">Filter</span>
          {activeFilters > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-red-500 text-white text-[8px] font-black rounded-full flex items-center justify-center">
              {activeFilters}
            </span>
          )}
        </button>

        <button
          onClick={() => handleSearch()}
          className="px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-xs font-black rounded-lg transition-colors active:scale-95 flex-shrink-0">
          Search
        </button>
      </div>

      {/* Dropdown */}
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden z-[100]">

          {/* Filters */}
          {showFilters && (
            <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/80 space-y-3">

              {/* Price */}
              <div>
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-wider mb-1.5">Price Range</p>
                <div className="flex flex-wrap gap-1.5">
                  {PRICE_RANGES.map(r => (
                    <button key={r.label}
                      onClick={() => setPriceRange(priceRange?.label === r.label ? null : r)}
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg border transition-all ${
                        priceRange?.label === r.label
                          ? 'bg-green-500 text-white border-green-500'
                          : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-green-400'
                      }`}>
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rating */}
              <div>
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-wider mb-1.5">Min Rating</p>
                <div className="flex gap-1.5">
                  {[0, 3, 3.5, 4, 4.5].map(r => (
                    <button key={r}
                      onClick={() => setMinRating(r)}
                      className={`flex items-center gap-0.5 text-xs font-bold px-2.5 py-1 rounded-lg border transition-all ${
                        minRating === r
                          ? 'bg-yellow-400 text-gray-900 border-yellow-400'
                          : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-yellow-400'
                      }`}>
                      {r === 0 ? 'Any' : <><Star size={9} className="fill-current" /> {r}+</>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort */}
              <div>
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-wider mb-1.5">Sort By</p>
                <div className="flex flex-wrap gap-1.5">
                  {SORT_OPTIONS.map(opt => (
                    <button key={opt.value}
                      onClick={() => setSortBy(opt.value)}
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg border transition-all ${
                        sortBy === opt.value
                          ? 'bg-green-500 text-white border-green-500'
                          : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-green-400'
                      }`}>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {activeFilters > 0 && (
                <button
                  onClick={() => { setPriceRange(null); setMinRating(0); setSortBy(''); }}
                  className="text-xs text-red-500 font-bold hover:underline">
                  Clear all filters
                </button>
              )}
            </div>
          )}

          {/* Live Suggestions */}
          {suggestions.length > 0 && (
            <div>
              <p className="px-4 pt-3 pb-1 text-[10px] font-black text-gray-400 uppercase tracking-wider">
                Suggestions
              </p>
              {suggestions.map(product => (
                <button key={product._id}
                  onClick={() => { setQuery(product.name); handleSearch(product.name); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors text-left">
                  <img src={product.image} alt={product.name}
                    className="w-9 h-9 rounded-xl object-contain bg-gray-100 dark:bg-gray-700 p-1 flex-shrink-0"
                    onError={e => e.target.src = 'https://via.placeholder.com/36/f0fdf4/16a34a?text=?'} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 dark:text-white truncate">{product.name}</p>
                    <p className="text-xs text-gray-400">{product.category}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-black text-gray-800 dark:text-white">
                      ₹{product.discountedPrice || product.price}
                    </p>
                    {product.discountedPrice && (
                      <p className="text-xs text-gray-400 line-through">₹{product.price}</p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Trending — shown when no query */}
          {!query && (
            <div className="p-4">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                <TrendingUp size={10} /> Trending
              </p>
              <div className="flex flex-wrap gap-1.5">
                {TRENDING.map(t => (
                  <button key={t}
                    onClick={() => { setQuery(t); handleSearch(t); }}
                    className="text-xs font-bold px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-xl hover:bg-green-100 dark:hover:bg-green-900/30 hover:text-green-700 transition-colors">
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Search History — shown when no query */}
          {!query && history.length > 0 && (
            <div className="px-4 pb-4 border-t border-gray-100 dark:border-gray-700 pt-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                  <Clock size={10} /> Recent Searches
                </p>
                <button onClick={clearHistory}
                  className="text-[10px] text-red-400 hover:text-red-600 font-bold">
                  Clear All
                </button>
              </div>
              <div className="space-y-1">
                {history.map(h => (
                  <div key={h} className="flex items-center justify-between group">
                    <button
                      onClick={() => { setQuery(h); handleSearch(h); }}
                      className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 hover:text-green-600 transition-colors font-medium">
                      <Clock size={11} className="text-gray-300 dark:text-gray-500 flex-shrink-0" />
                      {h}
                    </button>
                    <button onClick={() => removeSearch(h)}
                      className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all">
                      <X size={11} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* No results */}
          {query.length >= 2 && !loading && suggestions.length === 0 && (
            <div className="p-6 text-center">
              <p className="text-3xl mb-2">🔍</p>
              <p className="text-sm font-bold text-gray-600 dark:text-gray-300">
                No results for "{query}"
              </p>
              <p className="text-xs text-gray-400 mt-1 mb-3">Try a different spelling or browse below</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {TRENDING.slice(0, 4).map(t => (
                  <button key={t}
                    onClick={() => { setQuery(t); handleSearch(t); }}
                    className="text-xs font-bold px-3 py-1.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-xl hover:bg-green-100 transition-colors">
                    Try "{t}"
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SmartSearch;