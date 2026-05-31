// src/context/LanguageContext.jsx
import React, { createContext, useContext, useState } from 'react';

const LanguageContext = createContext();
export const useLanguage = () => useContext(LanguageContext);

export const TRANSLATIONS = {
  en: {
    // Navbar
    deliverTo: 'Deliver to', search: 'Search groceries, fruits, snacks...', cart: 'Cart',
    login: 'Login', myProfile: 'My Profile', myOrders: 'My Orders',
    myWishlist: 'My Wishlist', referEarn: 'Refer & Earn', adminPanel: 'Admin Panel', logout: 'Logout',
    // Home
    shopByCategory: 'Shop by Category', viewAll: 'View All →',
    featuredProducts: '⭐ Featured Products', seeAll: 'See All →',
    flashSales: '⚡ Flash Sales', flashSalesDesc: 'Limited time — grab them fast!',
    whyUs: '🛒 Why MithilaGrocery?', happyCustomers: 'Happy Customers',
    productsAvailable: 'Products', ordersDelivered: 'Orders Delivered', verifiedSellers: 'Sellers',
    sellWithUs: 'Sell on MithilaGrocery', sellDesc: 'Reach thousands. Zero listing fees.',
    becomeSeller: 'Become a Seller →', minuteDelivery: '20-min delivery',
    freshProducts: 'Fresh products', bestPrices: 'Best prices', easyReturns: 'Easy returns',
    // Products
    allProducts: 'All Products', resultsFor: 'Results for',
    productsFound: 'products found', filters: 'Filters', sortBy: 'Sort By',
    priceRange: 'Price Range', minRating: 'Minimum Rating',
    noProducts: 'No products found', tryFilters: 'Try removing some filters',
    browseAll: 'Browse All', clearFilters: 'Clear Filters',
    addToCart: 'Add', outOfStock: 'Out of Stock', onlyLeft: 'left',
    // Cart
    myCart: 'My Cart', emptyCart: 'Your cart is empty',
    emptyCartDesc: 'Add items to get started', continueShopping: 'Continue Shopping',
    subtotal: 'Subtotal', delivery: 'Delivery', platformFee: 'Platform Fee',
    total: 'Total', freeDelivery: 'FREE', proceedCheckout: 'Proceed to Checkout',
    freeDeliveryMsg: 'Add ₹{amount} more for FREE delivery!',
    // Checkout
    checkout: 'Checkout', deliveryAddress: 'Delivery Address',
    useMyLocation: 'Use My Current Location', reDetect: 'Re-detect My Location',
    detecting: 'Detecting...', orEnterManually: 'OR ENTER MANUALLY',
    fullName: 'Full Name', phoneNumber: 'Phone Number',
    streetAddress: 'Street Address', city: 'City', pincode: 'Pincode',
    couponCode: 'Coupon Code', enterCoupon: 'Enter coupon code', applyCoupon: 'Apply',
    paymentMethod: 'Payment Method', cashOnDelivery: 'Cash on Delivery',
    payWhenArrives: 'Pay when order arrives', upiQR: 'UPI / QR Code',
    creditDebitCard: 'Credit / Debit Card', placeOrder: 'Place Order', payNow: 'Pay Now',
    orderPlaced: 'Order Placed! 🎉', trackOrder: 'Track Order',
    // Orders
    myOrdersTitle: 'My Orders', noOrders: 'No orders yet',
    noOrdersDesc: 'Start shopping to see your orders!', browseProducts: 'Browse Products',
    cancelOrder: 'Cancel', reorder: 'Reorder', invoice: 'Invoice',
    // General
    loading: 'Loading...', save: 'Save', cancel: 'Cancel',
    signOut: 'Sign Out', hi: 'Hi',
  },
  hi: {
    // Navbar
    deliverTo: 'डिलीवरी', search: 'किराना, फल, स्नैक्स खोजें...',
    cart: 'कार्ट', login: 'लॉगिन', myProfile: 'मेरी प्रोफाइल',
    myOrders: 'मेरे ऑर्डर', myWishlist: 'मेरी विशलिस्ट',
    referEarn: 'रेफर करें और कमाएं', adminPanel: 'एडमिन पैनल', logout: 'लॉगआउट',
    // Home
    shopByCategory: 'श्रेणी से खरीदें', viewAll: 'सभी देखें →',
    featuredProducts: '⭐ फीचर्ड प्रोडक्ट', seeAll: 'सभी देखें →',
    flashSales: '⚡ फ्लैश सेल', flashSalesDesc: 'सीमित समय — जल्दी करें!',
    whyUs: '🛒 MithilaGrocery क्यों?', happyCustomers: 'खुश ग्राहक',
    productsAvailable: 'प्रोडक्ट', ordersDelivered: 'ऑर्डर डिलीवर', verifiedSellers: 'विक्रेता',
    sellWithUs: 'MithilaGrocery पर बेचें', sellDesc: 'हजारों ग्राहकों तक पहुंचें। कोई शुल्क नहीं।',
    becomeSeller: 'विक्रेता बनें →', minuteDelivery: '20 मिनट डिलीवरी',
    freshProducts: 'ताजे प्रोडक्ट', bestPrices: 'सबसे अच्छे दाम', easyReturns: 'आसान वापसी',
    // Products
    allProducts: 'सभी प्रोडक्ट', resultsFor: 'के लिए परिणाम',
    productsFound: 'प्रोडक्ट मिले', filters: 'फ़िल्टर', sortBy: 'क्रमबद्ध करें',
    priceRange: 'मूल्य सीमा', minRating: 'न्यूनतम रेटिंग',
    noProducts: 'कोई प्रोडक्ट नहीं मिला', tryFilters: 'फ़िल्टर हटाने का प्रयास करें',
    browseAll: 'सभी देखें', clearFilters: 'फ़िल्टर साफ़ करें',
    addToCart: 'जोड़ें', outOfStock: 'स्टॉक नहीं', onlyLeft: 'बचे',
    // Cart
    myCart: 'मेरा कार्ट', emptyCart: 'आपका कार्ट खाली है',
    emptyCartDesc: 'शुरू करने के लिए आइटम जोड़ें', continueShopping: 'खरीदारी जारी रखें',
    subtotal: 'उप-कुल', delivery: 'डिलीवरी', platformFee: 'प्लेटफॉर्म शुल्क',
    total: 'कुल', freeDelivery: 'मुफ़्त', proceedCheckout: 'चेकआउट करें',
    freeDeliveryMsg: 'मुफ्त डिलीवरी के लिए ₹{amount} और जोड़ें!',
    // Checkout
    checkout: 'चेकआउट', deliveryAddress: 'डिलीवरी पता',
    useMyLocation: 'मेरी वर्तमान लोकेशन', reDetect: 'लोकेशन फिर खोजें',
    detecting: 'खोज रहे हैं...', orEnterManually: 'या मैन्युअल दर्ज करें',
    fullName: 'पूरा नाम', phoneNumber: 'फोन नंबर',
    streetAddress: 'सड़क का पता', city: 'शहर', pincode: 'पिनकोड',
    couponCode: 'कूपन कोड', enterCoupon: 'कूपन कोड दर्ज करें', applyCoupon: 'लगाएं',
    paymentMethod: 'भुगतान विधि', cashOnDelivery: 'कैश ऑन डिलीवरी',
    payWhenArrives: 'ऑर्डर आने पर भुगतान', upiQR: 'UPI / QR कोड',
    creditDebitCard: 'क्रेडिट / डेबिट कार्ड', placeOrder: 'ऑर्डर दें', payNow: 'अभी भुगतान करें',
    orderPlaced: 'ऑर्डर दिया गया! 🎉', trackOrder: 'ऑर्डर ट्रैक करें',
    // Orders
    myOrdersTitle: 'मेरे ऑर्डर', noOrders: 'अभी तक कोई ऑर्डर नहीं',
    noOrdersDesc: 'ऑर्डर देखने के लिए खरीदारी शुरू करें!', browseProducts: 'प्रोडक्ट देखें',
    cancelOrder: 'रद्द करें', reorder: 'फिर ऑर्डर करें', invoice: 'बिल',
    // General
    loading: 'लोड हो रहा है...', save: 'सहेजें', cancel: 'रद्द करें',
    signOut: 'साइन आउट', hi: 'नमस्ते',
  },
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => localStorage.getItem('apnaration_lang') || 'en');

  const toggleLang = () => {
    const next = lang === 'en' ? 'hi' : 'en';
    setLang(next);
    localStorage.setItem('apnaration_lang', next);
  };

  const t = (key) => TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS['en']?.[key] ?? key;

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};
