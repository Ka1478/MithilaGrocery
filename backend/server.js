const express  = require('express');
const http     = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors     = require('cors');
const dotenv   = require('dotenv');
const helmet   = require('helmet');
const morgan   = require('morgan');
const sellerRoutes  = require('./routes/seller');
const reviewRoutes  = require('./routes/reviews');
const statsRoutes   = require('./routes/stats');
const referralRoutes = require('./routes/referral');
const couponRoutes  = require('./routes/coupons');
const phoneRoutes = require('./routes/phone');
dotenv.config();

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

// ── Routes ────────────────────────────────────────────────────
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/cart',     require('./routes/cart'));
app.use('/api/orders',   require('./routes/orders'));
app.use('/api/seller',   require('./routes/seller'));
app.use('/api/sellers',  require('./routes/sellers'));
app.use('/api/reviews',  require('./routes/reviews'));
app.use('/api/stats',    require('./routes/stats'));
app.use('/api/referral', referralRoutes);
app.use('/api/coupons',  couponRoutes);
app.use('/api/upload',   require('./routes/upload'));
app.use('/api/wishlist', require('./routes/wishlist'));
app.use('/api/delivery', require('./routes/delivery'));

app.use('/api/loyalty',  require('./routes/loyalty'));

app.use('/api/phone', phoneRoutes);

// ── Socket.IO ─────────────────────────────────────────────────
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

io.on('connection', (socket) => {
  console.log('Socket connected:', socket.id);

  socket.on('joinOrderRoom', (orderId) => {
    if (orderId) {
      socket.join(orderId);
      console.log(`Socket ${socket.id} joined room ${orderId}`);
    }
  });

  socket.on('update-location', (payload) => {
    const { orderId, userId, lat, lng } = payload || {};
    if (!orderId || typeof lat !== 'number' || typeof lng !== 'number') return;

    const update = {
      orderId,
      userId,
      lat,
      lng,
      updatedAt: new Date().toISOString(),
    };
    io.to(orderId).emit('update-deliveryBoy-location', update);
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected:', socket.id);
  });
});

// ── Health ────────────────────────────────────────────────────
app.get('/api/health', (req, res) =>
  res.json({ status: 'OK', app: 'ApnaRation API v3.0' })
);

// ── Error Handler ─────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(err.statusCode || 500).json({ message: err.message || 'Internal Server Error' });
});

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// ── Connect & Start ───────────────────────────────────────────
const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    server.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  })
  .catch(err => { console.error('❌ MongoDB failed:', err.message); process.exit(1); });

module.exports = app;