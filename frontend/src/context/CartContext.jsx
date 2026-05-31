import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('apnaration_cart');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('apnaration_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product) => {
    setCartItems(prev => {
      const exists = prev.find(item => item._id === product._id);
      const stock  = product.stock ?? 99999;

      if (exists) {
        // ── Check stock limit ──────────────────────────────────
        if (exists.quantity >= stock) {
          toast.error(`Only ${stock} unit${stock !== 1 ? 's' : ''} available!`);
          return prev;
        }
        toast.success('Quantity updated!');
        return prev.map(item =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      if (stock === 0) {
        toast.error('This product is out of stock!');
        return prev;
      }

      toast.success(`${product.name} added to cart! 🛒`);
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCartItems(prev => prev.filter(item => item._id !== productId));
    toast.success('Item removed from cart');
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) {
      removeFromCart(productId);
      return;
    }
    setCartItems(prev => {
      const item  = prev.find(i => i._id === productId);
      const stock = item?.stock ?? 99999;

      // ── Enforce stock limit ────────────────────────────────
      if (quantity > stock) {
        toast.error(`Only ${stock} unit${stock !== 1 ? 's' : ''} available!`);
        return prev;
      }

      return prev.map(i =>
        i._id === productId ? { ...i, quantity } : i
      );
    });
  };

  const clearCart = () => setCartItems([]);

  const getItemQuantity = (productId) => {
    const item = cartItems.find(i => i._id === productId);
    return item ? item.quantity : 0;
  };

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal   = cartItems.reduce((sum, item) => sum + (item.discountedPrice || item.price) * item.quantity, 0);
  const deliveryFee = subtotal > 499 ? 0 : 30;
  const total      = subtotal + deliveryFee;

  return (
    <CartContext.Provider value={{
      cartItems, addToCart, removeFromCart, updateQuantity,
      clearCart, getItemQuantity, totalItems, subtotal, deliveryFee, total
    }}>
      {children}
    </CartContext.Provider>
  );
};