# 🛒 ApnaRation — Daily Essentials Delivered Fast

> A modern full-stack grocery delivery web application inspired by Blinkit, Zepto & Instamart.
> Built with React + Vite, Node.js + Express, MongoDB, and Tailwind CSS.

---

## 🎨 Design Identity

| Element       | Value                                              |
|---------------|----------------------------------------------------|
| **Logo**      | Bold "A" lettermark in a rounded green square      |
| **Tagline**   | *Daily Essentials Delivered Fast*                  |
| **Primary**   | `#16a34a` (Green-600) — trust, freshness, nature   |
| **Accent**    | `#eab308` (Yellow-500) — urgency, deals, speed     |
| **Neutral**   | White / Gray-50 backgrounds                        |
| **Font**      | Nunito — rounded, friendly, highly legible         |
| **Dark Mode** | Full dark theme via Tailwind `class` strategy      |

---

## 🗂 Folder Structure

```
ApnaRation/
│
├── backend/                        ← Express API
│   ├── middleware/
│   │   └── auth.js                 ← JWT protect + adminOnly
│   ├── models/
│   │   ├── User.js                 ← Mongoose User schema
│   │   ├── Product.js              ← Mongoose Product schema
│   │   ├── Order.js                ← Mongoose Order schema
│   │   └── Cart.js                 ← Mongoose Cart schema
│   ├── routes/
│   │   ├── auth.js                 ← /api/auth (register, login, me)
│   │   ├── products.js             ← /api/products (CRUD + search)
│   │   ├── cart.js                 ← /api/cart
│   │   └── orders.js               ← /api/orders
│   ├── .env.example                ← Copy → .env
│   ├── package.json
│   ├── seed.js                     ← 40 products + 2 demo users
│   └── server.js                   ← Entry point
│
└── frontend/                       ← React + Vite app
    ├── public/
    ├── src/
    │   ├── api/
    │   │   ├── products.js         ← Axios calls for products
    │   │   └── orders.js           ← Axios calls for orders
    │   ├── components/
    │   │   ├── Navbar.jsx          ← Sticky top nav + search
    │   │   ├── ProductCard.jsx     ← Card with add/update qty
    │   │   ├── ProductSkeleton.jsx ← Loading skeleton
    │   │   ├── BottomCartBar.jsx   ← Mobile floating cart bar
    │   │   └── ProtectedRoute.jsx  ← Auth guard HOC
    │   ├── context/
    │   │   ├── AuthContext.jsx     ← JWT + user state
    │   │   ├── CartContext.jsx     ← Cart state (localStorage)
    │   │   └── ThemeContext.jsx    ← Dark/light mode
    │   ├── pages/
    │   │   ├── HomePage.jsx        ← Banner, categories, featured
    │   │   ├── ProductsPage.jsx    ← Filter, sort, search results
    │   │   ├── CartPage.jsx        ← Cart + bill summary
    │   │   ├── CheckoutPage.jsx    ← Address + payment form
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── OrdersPage.jsx      ← Order history
    │   │   └── AdminPage.jsx       ← Admin CRUD dashboard
    │   ├── App.jsx                 ← Router + providers
    │   ├── main.jsx
    │   └── index.css               ← Tailwind + custom styles
    ├── index.html
    ├── package.json
    ├── vite.config.js              ← Dev proxy to :5000
    ├── tailwind.config.js
    └── postcss.config.js
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js >= 18
- MongoDB (local or MongoDB Atlas)
- npm or yarn

---

### Step 1 — Clone & Setup Backend

```bash
# 1. Navigate to backend
cd ApnaRation/backend

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env
# Edit .env and set your MONGO_URI if using Atlas

# 4. Seed the database (40 products + 2 demo users)
npm run seed

# 5. Start the backend dev server
npm run dev
# → API running at http://localhost:5000
```

---

### Step 2 — Setup Frontend

```bash
# Open a new terminal
cd ApnaRation/frontend

# Install dependencies
npm install

# Start the Vite dev server
npm run dev
# → App running at http://localhost:5173
```

> The Vite proxy automatically forwards `/api/*` requests to `http://localhost:5000`.
> **No CORS issues in development!**

---

### Step 3 — Open in Browser

```
http://localhost:5173
```

---

## 🔐 Demo Credentials

| Role  | Email                    | Password   |
|-------|--------------------------|------------|
| Admin | admin@apnaration.com     | admin123   |
| User  | demo@apnaration.com      | demo123    |

---

## 🌐 API Reference

### Auth
| Method | Endpoint              | Auth?  | Description       |
|--------|-----------------------|--------|-------------------|
| POST   | /api/auth/register    | ❌     | Register new user |
| POST   | /api/auth/login       | ❌     | Login, get JWT    |
| GET    | /api/auth/me          | ✅     | Get current user  |
| PUT    | /api/auth/profile     | ✅     | Update profile    |

### Products
| Method | Endpoint              | Auth?       | Description          |
|--------|-----------------------|-------------|----------------------|
| GET    | /api/products         | ❌          | List/search products |
| GET    | /api/products/:id     | ❌          | Get single product   |
| POST   | /api/products         | ✅ Admin    | Create product       |
| PUT    | /api/products/:id     | ✅ Admin    | Update product       |
| DELETE | /api/products/:id     | ✅ Admin    | Delete product       |

**Query Params for GET /api/products:**
```
?category=Fruits
?search=mango
?sort=price_asc | price_desc | discount | rating
?featured=true
?minPrice=0&maxPrice=500
?page=1&limit=20
```

### Cart
| Method | Endpoint              | Auth? | Description       |
|--------|-----------------------|-------|-------------------|
| GET    | /api/cart             | ✅    | Get user cart     |
| POST   | /api/cart/add         | ✅    | Add item          |
| PUT    | /api/cart/update      | ✅    | Update quantity   |
| DELETE | /api/cart/remove/:id  | ✅    | Remove item       |
| DELETE | /api/cart/clear       | ✅    | Clear cart        |

### Orders
| Method | Endpoint                | Auth?      | Description        |
|--------|-------------------------|------------|--------------------|
| POST   | /api/orders             | ✅         | Place order        |
| GET    | /api/orders             | ✅         | My orders          |
| GET    | /api/orders/:id         | ✅         | Single order       |
| GET    | /api/orders/admin/all   | ✅ Admin   | All orders         |
| PATCH  | /api/orders/:id/status  | ✅ Admin   | Update status      |
| POST   | /api/orders/:id/cancel  | ✅         | Cancel order       |

---

## 🧪 MongoDB Schemas (Summary)

### User
```js
{ name, email, password (hashed), phone, addresses[], isAdmin, isActive }
```

### Product
```js
{ name, description, category, price, discountedPrice, unit,
  image, stock, rating, reviews, isFeatured, isExpress, isAvailable, tags[] }
```

### Order
```js
{ user, items[], address, subtotal, deliveryFee, total,
  paymentMethod, paymentStatus, status, estimatedDelivery, cancelReason }
```

### Cart
```js
{ user, items[{ product, quantity }] }
```

---

## 🎯 Features Checklist

### UI/UX
- [x] Hero banner with auto-rotating slides
- [x] Category grid (8 categories with emoji icons)
- [x] Product cards with discount badge, express badge, ratings
- [x] Quantity increment/decrement controls on cards
- [x] Sticky Navbar with location selector
- [x] Live search with suggestions dropdown
- [x] Dark / Light mode toggle
- [x] Mobile-responsive design
- [x] Mobile floating cart bar
- [x] Loading skeletons for product grids
- [x] Toast notifications (add to cart, errors, success)
- [x] Smooth hover animations

### Pages
- [x] Homepage — Banner, Features, Categories, Promos, Featured Products
- [x] Products Page — Category sidebar, sort dropdown, price filter
- [x] Cart Page — Item controls, savings summary, free delivery bar
- [x] Checkout Page — Address form, 3 payment methods, order summary
- [x] Login / Register with JWT
- [x] Orders history with live status badges
- [x] Admin Panel — Stats, products table, add/edit/delete modal

### Backend
- [x] JWT authentication (register, login, protected routes)
- [x] Password hashing (bcryptjs, 12 salt rounds)
- [x] Product CRUD with text-search index
- [x] Cart sync with MongoDB
- [x] Order placement + stock decrement + cart clear
- [x] Admin order status update
- [x] Error handling middleware
- [x] 40-product seed script with 2 demo users

---

## 🚀 Production Deployment

### Backend (Railway / Render / EC2)
```bash
# Set environment variables:
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/apnaration
JWT_SECRET=your_long_random_secret_here
NODE_ENV=production
PORT=5000
CLIENT_URL=https://your-frontend-domain.com
```

### Frontend (Vercel / Netlify)
```bash
# Build command:
npm run build

# Output directory:
dist

# Environment variable:
VITE_API_URL=https://your-backend-domain.com
```

Update `vite.config.js` proxy target to your production backend URL, or
set `axios.defaults.baseURL = import.meta.env.VITE_API_URL` in `main.jsx`.

---

## 🔮 Future Improvements

| Priority | Feature                                                       |
|----------|---------------------------------------------------------------|
| 🔴 High  | Push notifications for order status updates (Firebase FCM)    |
| 🔴 High  | Payment gateway integration (Razorpay / PhonePe)              |
| 🟡 Med   | Real-time order tracking with Socket.io                       |
| 🟡 Med   | Product reviews & ratings system                              |
| 🟡 Med   | Wishlist / favourites                                         |
| 🟡 Med   | Coupon code engine                                            |
| 🟢 Low   | PWA (Progressive Web App) — install on phone                  |
| 🟢 Low   | Referral system with credits                                  |
| 🟢 Low   | Loyalty points / rewards programme                            |
| 🟢 Low   | Multi-language support (Hindi, Marathi, etc.)                 |
| 🟢 Low   | Delivery agent tracking app                                   |

---

## 🛠 Tech Stack Summary

| Layer        | Technology                          |
|--------------|-------------------------------------|
| Frontend     | React 18 + Vite 5                   |
| Styling      | Tailwind CSS 3 + Dark Mode          |
| State        | Context API (Auth, Cart, Theme)     |
| HTTP Client  | Axios                               |
| Icons        | Lucide React                        |
| Toasts       | React Hot Toast                     |
| Router       | React Router DOM v6                 |
| Backend      | Node.js + Express 4                 |
| Database     | MongoDB + Mongoose 8                |
| Auth         | JWT (jsonwebtoken) + bcryptjs       |
| Dev Server   | Nodemon + Vite proxy                |

---

## 📄 License

MIT — Built for educational purposes. Feel free to use, extend, and deploy!

---

*Made with ❤️ for ApnaRation — "रोज़ की ज़रूरतें, तेज़ डिलीवरी"*
