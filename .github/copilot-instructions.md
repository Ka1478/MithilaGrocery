# ApnaRation AI Copilot Instructions

## Project Overview
**ApnaRation** is a full-stack grocery delivery app (Blinkit/Zepto inspired) built with:
- **Backend**: Node.js + Express + MongoDB (port 5000)
- **Frontend**: React + Vite + Tailwind CSS (port 5173)
- **Key Features**: User/seller auth, product catalog, cart, orders, loyalty points, referrals, flash sales, coupons

## Architecture Essentials

### Backend Structure (`/backend`)
- **Routes** are organized by domain: `/api/auth`, `/api/products`, `/api/cart`, `/api/orders`, `/api/seller`, etc.
- **Models** use Mongoose (User.js, Product.js, Order.js, Cart.js, Coupon.js, Seller.js, Review.js)
- **Authentication**: JWT-based with `middleware/auth.js` providing `protect()` and `adminOnly()` guards
- **Error handling**: Centralized in `server.js` with status codes; always include `success: boolean` in JSON responses

### Frontend Architecture (`/frontend/src`)
- **Context Providers**: AuthContext (JWT + user), CartContext (localStorage-backed), ThemeContext (dark/light), SellerContext, LanguageContext
- **API Layer**: `src/api/*.js` files wrap axios calls (products.js, orders.js, sellers.js, etc.)
- **Protected Routes**: Use `<ProtectedRoute>` HOC from `components/ProtectedRoute.jsx` with `useAuth()` hook
- **Storage Strategy**: Cart → localStorage (key: `apnaration_cart`), Auth token → localStorage (key: `apnaration_token`)
- **UI Notifications**: react-hot-toast for user feedback (success, error, promise patterns)

## Critical Data Flows

### Authentication Flow
1. User registers/logs in via `/api/auth/register` or `/api/auth/login`
2. Backend generates JWT (expires in 7d by default) and returns `{ token, user }`
3. Frontend stores token in localStorage and sets `axios.defaults.headers.common['Authorization']`
4. AuthContext recovers session on app load via stored token and user object
5. Protected routes verify `useAuth().user` — if null, redirect to login

### Cart & Order Flow
- Cart lives in **localStorage** (not synced to backend) — reflects client-side state only
- Products have `stock` field; cart checks limit on add-to-cart
- Checkout creates Order document; payment via Razorpay integration
- Orders contain snapshot of cart items with prices locked at purchase time

### Seller System
- Separate Seller model (not User)
- Seller auth routes: `/api/seller/register`, `/api/seller/login`
- SellerContext manages seller session similar to AuthContext
- Sellers manage products via `/api/seller/products` (CRUD); products have `seller` ObjectId ref

## Key Patterns & Conventions

### Response Format
**Always return JSON with consistent structure:**
```javascript
// Success
{ success: true, data: {...}, message: "..." }
// Error
{ success: false, message: "..." }
```

### Frontend Context Usage
Import and use hooks, never access context directly:
```jsx
const { user, login, logout } = useAuth();
const { cartItems, addToCart } = useCart();
const { seller } = useSeller();
```

### API Calls
- Base URL defaults to `http://localhost:5000` (dev mode via vite proxy)
- Always include `Authorization: Bearer <token>` header for protected routes (done auto by axios defaults)
- Use try-catch with `err.response?.data?.message` for error extraction
- Example: `src/api/products.js` pattern — export async functions that return axios responses

### Database Conventions
- Password fields use `select: false` (not returned by default); explicitly call `.select('+password')` when needed
- Timestamps auto-added; use `timestamps: true` in schema
- Text search on Products via indexed fields: name, description, tags
- ObjectId refs use `.populate()` to fetch related documents

### Styling
- Tailwind CSS only; no CSS-in-JS libraries
- Dark mode via `class` strategy (toggle via ThemeContext)
- Custom colors in tailwind.config.js: primary green (#16a34a), accent yellow (#eab308)
- Responsive: mobile-first approach; use `hidden md:block` for desktop-only, `md:hidden` for mobile fallbacks

## Important Implementation Rules

### Do NOT:
- Commit `.env` files — use `.env.example` as template
- Call API routes directly from components; use `src/api/*.js` wrapper functions
- Bypass auth middleware on protected routes
- Store sensitive data (passwords, full tokens) in localStorage — only JWT token and user metadata

### DO:
- Use bcryptjs for password hashing (already in User model pre-save hook)
- Validate inputs on both frontend AND backend
- Emit loading states (`isLoading`, spinners) during async operations
- Handle network errors gracefully with toast notifications
- Use `.populate()` to avoid N+1 queries when fetching related data

## Developer Workflows

### Setup
```bash
cd backend && npm install && cp .env.example .env  # Fill MONGO_URI, JWT_SECRET, EMAIL_*
cd frontend && npm install
```

### Running
```bash
# Terminal 1 — Backend
cd backend && npm run dev  # Runs on :5000 with nodemon

# Terminal 2 — Frontend
cd frontend && npm run dev  # Runs on :5173 with Vite

# Seed sample data (40 products + demo users)
cd backend && npm run seed
```

### Build & Deploy
```bash
frontend: npm run build  # Creates dist/ for production
backend: npm start       # Direct node server.js (use PM2 in production)
```

## Extensions & External Integrations
- **Razorpay**: Payment gateway (API keys in `.env`)
- **Cloudinary**: Image upload/storage (middleware/routes in `routes/upload.js`)
- **Twilio**: SMS/phone OTP (used in phone login, OTP verification)
- **Nodemailer**: Email (password reset, confirmations)
- **Google OAuth**: `@react-oauth/google` for social login
- **PWA**: vite-plugin-pwa configured in `vite.config.js`

## Quick File Reference
| Purpose | File |
|---------|------|
| Backend entry | `backend/server.js` |
| Auth logic | `backend/routes/auth.js`, `backend/middleware/auth.js` |
| User schema | `backend/models/User.js` |
| Product queries | `backend/routes/products.js` |
| Frontend router | `frontend/src/App.jsx` |
| Auth state | `frontend/src/context/AuthContext.jsx` |
| Cart state | `frontend/src/context/CartContext.jsx` |
| Product API calls | `frontend/src/api/products.js` |
| Navbar/header | `frontend/src/components/Navbar.jsx` |

## Common Tasks & Hints
- **Add a new route**: Create file in `backend/routes/`, use `protect` middleware for auth, register in `server.js`
- **Add API call**: Create function in `frontend/src/api/filename.js`, export axios call, import in component
- **Add a context**: Create file in `frontend/src/context/`, wrap in provider in `App.jsx`, export hook for use
- **Debug auth issues**: Check localStorage keys (`apnaration_token`, `apnaration_user`), JWT expiry, CORS origin
- **Test locally**: Use `npm run seed` to load sample products and demo users (credentials in seed.js output)
