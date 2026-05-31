// frontend/src/hooks/useRecentlyViewed.js
import { useState, useEffect } from 'react';

const KEY       = 'apnaration_recently_viewed';
const MAX_ITEMS = 10;

export const useRecentlyViewed = () => {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch { return []; }
  });

  const addProduct = (product) => {
    if (!product?._id) return;
    setItems(prev => {
      const filtered = prev.filter(p => p._id !== product._id);
      const updated  = [
        {
          _id:             product._id,
          name:            product.name,
          image:           product.image,
          price:           product.price,
          discountedPrice: product.discountedPrice,
          category:        product.category,
          rating:          product.rating,
          unit:            product.unit,
          viewedAt:        Date.now(),
        },
        ...filtered,
      ].slice(0, MAX_ITEMS);
      localStorage.setItem(KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const clearAll = () => {
    localStorage.removeItem(KEY);
    setItems([]);
  };

  return { items, addProduct, clearAll };
};