// frontend/src/hooks/useSearchHistory.js
import { useState } from 'react';

const KEY = 'apnaration_search_history';
const MAX = 8;

export const useSearchHistory = () => {
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch { return []; }
  });

  const addSearch = (query) => {
    if (!query?.trim()) return;
    const q = query.trim();
    setHistory(prev => {
      const updated = [q, ...prev.filter(h => h !== q)].slice(0, MAX);
      localStorage.setItem(KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const removeSearch = (query) => {
    setHistory(prev => {
      const updated = prev.filter(h => h !== query);
      localStorage.setItem(KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const clearHistory = () => {
    localStorage.removeItem(KEY);
    setHistory([]);
  };

  return { history, addSearch, removeSearch, clearHistory };
};