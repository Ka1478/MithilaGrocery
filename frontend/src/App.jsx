// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider }     from './context/AuthContext';
import { CartProvider }     from './context/CartContext';
import { ThemeProvider }    from './context/ThemeContext';
import { SellerProvider }   from './context/SellerContext';
import { DeliveryProvider } from './context/DeliveryContext';
import { LanguageProvider } from './context/LanguageContext';
import Navbar               from './components/Navbar';
import BottomCartBar        from './components/BottomCartBar';
import ProtectedRoute       from './components/ProtectedRoute';
import DeliveryRoute        from './components/DeliveryRoute';
import InstallPrompt        from './components/InstallPrompt';

import HomePage           from './pages/HomePage';
import ProductsPage       from './pages/ProductsPage';
import CartPage           from './pages/CartPage';
import CheckoutPage       from './pages/CheckoutPage';
import LoginPage          from './pages/LoginPage';
import RegisterPage       from './pages/RegisterPage';
import AdminPage          from './pages/AdminPage';
import OrdersPage         from './pages/OrdersPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage  from './pages/ResetPasswordPage';
import RoleSelectPage     from './pages/RoleSelectPage';
import SellerRegisterPage       from './pages/SellerRegisterPage';
import SellerLoginPage          from './pages/SellerLoginPage';
import SellerDashboardPage      from './pages/SellerDashboardPage';
import SellerProductsPage       from './pages/SellerProductsPage';
import SellerForgotPasswordPage from './pages/SellerForgotPasswordPage';
import SellerResetPasswordPage  from './pages/SellerResetPasswordPage';
import DeliveryLoginPage        from './pages/DeliveryLoginPage';
import DeliveryRegisterPage     from './pages/DeliveryRegisterPage';
import DeliveryDashboardPage    from './pages/DeliveryDashboardPage';
import DeliveryOrdersPage       from './pages/DeliveryOrdersPage';
import DeliveryEarningsPage     from './pages/DeliveryEarningsPage';
import DeliveryProfilePage      from './pages/DeliveryProfilePage';
import DeliveryForgotPasswordPage from './pages/DeliveryForgotPasswordPage';
import DeliveryResetPasswordPage from './pages/DeliveryResetPasswordPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ProfilePage    from './pages/ProfilePage';
import WishlistPage   from './pages/WishlistPage';
import ReferralPage   from './pages/ReferralPage';
import OrderLiveTrackPage from './pages/OrderLiveTrackPage.jsx';
import DeliveryLiveTrackPage from './pages/DeliveryLiveTrackPage.jsx';

import { useSeller } from './context/SellerContext';
const SellerRoute = ({ children }) => {
  const { seller, sellerLoading } = useSeller();
  if (sellerLoading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"/></div>;
  if (!seller) { window.location.href = '/seller/login'; return null; }
  return children;
};

function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <SellerProvider>
              <DeliveryProvider>
                <Router>
                  <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
                  <Navbar />
                  <main className="pb-20 md:pb-0">
                    <Routes>
                      <Route path="/"                     element={<HomePage/>} />
                      <Route path="/products"             element={<ProductsPage/>} />
                      <Route path="/products/:category"   element={<ProductsPage/>} />
                      <Route path="/product/:id"          element={<ProductDetailPage/>} />
                      <Route path="/cart"                 element={<CartPage/>} />
                      <Route path="/login"                element={<LoginPage/>} />
                      <Route path="/register"             element={<RegisterPage/>} />
                      <Route path="/welcome"              element={<RoleSelectPage/>} />
                      <Route path="/checkout"             element={<ProtectedRoute><CheckoutPage/></ProtectedRoute>} />
                      <Route path="/orders"               element={<ProtectedRoute><OrdersPage/></ProtectedRoute>} />
                      <Route path="/admin"                element={<ProtectedRoute adminOnly><AdminPage/></ProtectedRoute>} />
                      <Route path="/forgot-password"      element={<ForgotPasswordPage/>} />
                      <Route path="/reset-password/:token" element={<ResetPasswordPage/>} />
                      <Route path="/seller/register"      element={<SellerRegisterPage/>} />
                      <Route path="/seller/login"         element={<SellerLoginPage/>} />
                      <Route path="/seller/dashboard"     element={<SellerRoute><SellerDashboardPage/></SellerRoute>} />
                      <Route path="/seller/products"      element={<SellerRoute><SellerProductsPage/></SellerRoute>} />
                      <Route path="/seller/forgot-password"       element={<SellerForgotPasswordPage/>} />
                      <Route path="/seller/reset-password/:token" element={<SellerResetPasswordPage/>} />
                      <Route path="/delivery/login"     element={<DeliveryLoginPage/>} />
                      <Route path="/delivery/register"  element={<DeliveryRegisterPage/>} />
                      <Route path="/delivery/dashboard" element={<DeliveryRoute><DeliveryDashboardPage/></DeliveryRoute>} />
                      <Route path="/delivery/orders"    element={<DeliveryRoute><DeliveryOrdersPage/></DeliveryRoute>} />
                      <Route path="/delivery/earnings"  element={<DeliveryRoute><DeliveryEarningsPage/></DeliveryRoute>} />
                      <Route path="/delivery/profile"   element={<DeliveryRoute><DeliveryProfilePage/></DeliveryRoute>} />
                      <Route path="/delivery/forgot-password" element={<DeliveryForgotPasswordPage/>} />
                      <Route path="/delivery/reset-password/:token" element={<DeliveryResetPasswordPage/>} />
                      <Route path="/order/live/:orderId" element={<OrderLiveTrackPage />} />
                      <Route path="/delivery/live/:orderId" element={<DeliveryLiveTrackPage />} />
                      <Route path="/profile"   element={<ProtectedRoute><ProfilePage/></ProtectedRoute>} />
                      <Route path="/wishlist"  element={<WishlistPage/>} />
                      <Route path="/referral"  element={<ProtectedRoute><ReferralPage/></ProtectedRoute>} />
                    </Routes>
                  </main>
                  <BottomCartBar/>
                  <InstallPrompt/>
                  <Toaster position="top-right" toastOptions={{ duration:2500, style:{ borderRadius:'12px', fontFamily:'Nunito, sans-serif' }, success:{ iconTheme:{ primary:'#16a34a', secondary:'#fff' } } }}/>
                </div>
              </Router>
            </DeliveryProvider>
            </SellerProvider>
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}

export default App;
