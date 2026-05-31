import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

const BottomCartBar = () => {
  const { totalItems, subtotal } = useCart();

  if (totalItems === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden px-4 pb-4">
      <Link
        to="/cart"
        className="flex items-center justify-between bg-green-600 text-white px-4 py-3.5 rounded-2xl shadow-2xl hover:bg-green-700 transition-all active:scale-[0.98]"
      >
        <div className="flex items-center gap-3">
          <div className="bg-green-500 rounded-xl p-1.5">
            <ShoppingCart size={18} />
          </div>
          <div>
            <p className="text-xs font-semibold opacity-90">{totalItems} item{totalItems > 1 ? 's' : ''} added</p>
            <p className="font-black text-sm">View Cart</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <span className="font-black text-base">₹{subtotal.toFixed(0)}</span>
          <ChevronRight size={18} />
        </div>
      </Link>
    </div>
  );
};

export default BottomCartBar;
