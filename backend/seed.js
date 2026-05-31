// backend/seed.js
// Run: node seed.js  (makes sure .env is loaded)
require('dotenv').config();
const mongoose = require('mongoose');
const Product  = require('./models/Product');
const User     = require('./models/User');

const products = [
  // ── Fruits ──────────────────────────────────────────────────
  { name: 'Alphonso Mangoes', category: 'Fruits', price: 299, discountedPrice: 249, unit: '1 kg', stock: 50, rating: 4.8, reviews: 320, isFeatured: true, isExpress: true, image: 'https://images.unsplash.com/photo-1519096845289-95806ee03a1a?w=300&q=80', tags: ['mango', 'fruit', 'sweet', 'seasonal'] },
  { name: 'Fresh Strawberries', category: 'Fruits', price: 149, discountedPrice: 119, unit: '250 g', stock: 30, rating: 4.6, reviews: 215, isFeatured: true, isExpress: true, image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=300&q=80', tags: ['strawberry', 'berry', 'fruit'] },
  { name: 'Banana (Dozen)', category: 'Fruits', price: 49, discountedPrice: 39, unit: '12 pcs', stock: 100, rating: 4.5, reviews: 450, isFeatured: false, isExpress: true, image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=300&q=80', tags: ['banana', 'fruit'] },
  { name: 'Watermelon', category: 'Fruits', price: 79, discountedPrice: 59, unit: '1 pc (~2 kg)', stock: 25, rating: 4.4, reviews: 180, isFeatured: true, image: 'https://images.unsplash.com/photo-1563114773-84221bd62daa?w=300&q=80', tags: ['watermelon', 'summer', 'fruit'] },
  { name: 'Green Grapes', category: 'Fruits', price: 89, discountedPrice: 69, unit: '500 g', stock: 40, rating: 4.3, reviews: 130, isFeatured: false, isExpress: true, image: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=300&q=80', tags: ['grapes', 'fruit'] },
  { name: 'Papaya', category: 'Fruits', price: 59, discountedPrice: 45, unit: '1 pc (~800 g)', stock: 35, rating: 4.2, reviews: 95, isFeatured: false, image: 'https://images.unsplash.com/photo-1530052213436-2f4a9e64dc5c?w=300&q=80', tags: ['papaya', 'fruit', 'tropical'] },

  // ── Vegetables ──────────────────────────────────────────────
  { name: 'Cherry Tomatoes', category: 'Vegetables', price: 59, discountedPrice: 45, unit: '250 g', stock: 60, rating: 4.7, reviews: 340, isFeatured: true, isExpress: true, image: 'https://images.unsplash.com/photo-1558818498-28c1e002b655?w=300&q=80', tags: ['tomato', 'vegetable', 'salad'] },
  { name: 'Broccoli', category: 'Vegetables', price: 79, discountedPrice: 65, unit: '500 g', stock: 45, rating: 4.5, reviews: 210, isFeatured: true, image: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=300&q=80', tags: ['broccoli', 'vegetable', 'healthy'] },
  { name: 'Spinach (Palak)', category: 'Vegetables', price: 29, discountedPrice: 25, unit: '250 g', stock: 80, rating: 4.4, reviews: 175, isFeatured: false, isExpress: true, image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=300&q=80', tags: ['spinach', 'palak', 'greens', 'vegetable'] },
  { name: 'Onions', category: 'Vegetables', price: 39, discountedPrice: 29, unit: '1 kg', stock: 200, rating: 4.2, reviews: 550, isFeatured: false, isExpress: true, image: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=300&q=80', tags: ['onion', 'vegetable', 'staple'] },
  { name: 'Potatoes', category: 'Vegetables', price: 35, discountedPrice: 28, unit: '1 kg', stock: 200, rating: 4.3, reviews: 600, isFeatured: false, isExpress: true, image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=300&q=80', tags: ['potato', 'vegetable', 'staple'] },
  { name: 'Bell Peppers (Mixed)', category: 'Vegetables', price: 89, discountedPrice: 69, unit: '3 pcs', stock: 50, rating: 4.6, reviews: 160, isFeatured: true, image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=300&q=80', tags: ['capsicum', 'pepper', 'vegetable'] },

  // ── Dairy ────────────────────────────────────────────────────
  { name: 'Full Cream Milk', category: 'Dairy', price: 62, discountedPrice: 58, unit: '1 L', stock: 150, rating: 4.7, reviews: 890, isFeatured: true, isExpress: true, image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=300&q=80', tags: ['milk', 'dairy', 'daily'] },
  { name: 'Amul Butter', category: 'Dairy', price: 55, discountedPrice: 50, unit: '100 g', stock: 100, rating: 4.8, reviews: 1200, isFeatured: true, isExpress: true, image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=300&q=80', tags: ['butter', 'dairy', 'amul'] },
  { name: 'Fresh Paneer', category: 'Dairy', price: 89, discountedPrice: 79, unit: '200 g', stock: 60, rating: 4.6, reviews: 430, isFeatured: true, image: 'https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?w=300&q=80', tags: ['paneer', 'cottage cheese', 'dairy', 'protein'] },
  { name: 'Greek Yoghurt', category: 'Dairy', price: 99, discountedPrice: 85, unit: '400 g', stock: 40, rating: 4.5, reviews: 270, isFeatured: false, image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=300&q=80', tags: ['yoghurt', 'curd', 'dairy', 'probiotic'] },
  { name: 'Cheddar Cheese Slices', category: 'Dairy', price: 149, discountedPrice: 129, unit: '200 g (10 slices)', stock: 35, rating: 4.4, reviews: 190, isFeatured: false, image: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=300&q=80', tags: ['cheese', 'dairy'] },

  // ── Snacks ───────────────────────────────────────────────────
  { name: 'Lays Classic Salted', category: 'Snacks', price: 20, discountedPrice: 18, unit: '52 g', stock: 200, rating: 4.5, reviews: 1500, isFeatured: true, isExpress: true, image: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=300&q=80', tags: ['chips', 'lays', 'snack', 'crispy'] },
  { name: 'Haldirams Aloo Bhujia', category: 'Snacks', price: 35, discountedPrice: 30, unit: '200 g', stock: 120, rating: 4.7, reviews: 980, isFeatured: true, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&q=80', tags: ['bhujia', 'namkeen', 'snack', 'haldirams'] },
  { name: 'Dark Chocolate Bar', category: 'Snacks', price: 99, discountedPrice: 85, unit: '100 g', stock: 75, rating: 4.6, reviews: 360, isFeatured: false, image: 'https://images.unsplash.com/photo-1481391319762-47dff72954d9?w=300&q=80', tags: ['chocolate', 'dark chocolate', 'sweet', 'snack'] },
  { name: 'Digestive Biscuits', category: 'Snacks', price: 45, discountedPrice: 39, unit: '400 g', stock: 90, rating: 4.3, reviews: 420, isFeatured: false, isExpress: true, image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=300&q=80', tags: ['biscuit', 'digestive', 'snack', 'cookie'] },
  { name: 'Trail Mix (Nuts & Berries)', category: 'Snacks', price: 199, discountedPrice: 169, unit: '250 g', stock: 45, rating: 4.6, reviews: 210, isFeatured: true, image: 'https://images.unsplash.com/photo-1594498653385-d5172c532c00?w=300&q=80', tags: ['trail mix', 'nuts', 'berries', 'healthy snack'] },

  // ── Beverages ────────────────────────────────────────────────
  { name: 'Orange Juice (Fresh)', category: 'Beverages', price: 79, discountedPrice: 65, unit: '1 L', stock: 55, rating: 4.6, reviews: 300, isFeatured: true, isExpress: true, image: 'https://images.unsplash.com/photo-1534353436294-0dbd4bdac845?w=300&q=80', tags: ['juice', 'orange', 'beverage', 'fresh'] },
  { name: 'Green Tea (Tulsi)', category: 'Beverages', price: 149, discountedPrice: 119, unit: '25 bags', stock: 60, rating: 4.5, reviews: 410, isFeatured: false, image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=300&q=80', tags: ['tea', 'green tea', 'tulsi', 'healthy'] },
  { name: 'Cold Coffee Tetrapak', category: 'Beverages', price: 45, discountedPrice: 39, unit: '200 ml', stock: 100, rating: 4.4, reviews: 275, isFeatured: true, isExpress: true, image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=300&q=80', tags: ['coffee', 'cold coffee', 'ready to drink'] },
  { name: 'Coconut Water', category: 'Beverages', price: 55, discountedPrice: 45, unit: '500 ml', stock: 70, rating: 4.7, reviews: 380, isFeatured: true, image: 'https://images.unsplash.com/photo-1606914501449-5a96b6ce24ca?w=300&q=80', tags: ['coconut water', 'natural', 'electrolytes', 'healthy'] },
  { name: 'Mango Lassi', category: 'Beverages', price: 69, discountedPrice: 59, unit: '250 ml', stock: 45, rating: 4.5, reviews: 185, isFeatured: false, isExpress: true, image: 'https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=300&q=80', tags: ['lassi', 'mango', 'drink', 'yoghurt'] },

  // ── Bakery ───────────────────────────────────────────────────
  { name: 'Multigrain Bread', category: 'Bakery', price: 49, discountedPrice: 42, unit: '400 g', stock: 80, rating: 4.4, reviews: 510, isFeatured: false, isExpress: true, image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300&q=80', tags: ['bread', 'multigrain', 'bakery', 'healthy'] },
  { name: 'Butter Croissant', category: 'Bakery', price: 39, discountedPrice: 29, unit: '2 pcs', stock: 40, rating: 4.6, reviews: 290, isFeatured: true, image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=300&q=80', tags: ['croissant', 'pastry', 'bakery', 'butter'] },
  { name: 'Chocolate Muffin', category: 'Bakery', price: 45, discountedPrice: 35, unit: '1 pc', stock: 30, rating: 4.5, reviews: 220, isFeatured: true, image: 'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=300&q=80', tags: ['muffin', 'chocolate', 'bakery', 'dessert'] },

  // ── Household ────────────────────────────────────────────────
  { name: 'Surf Excel Liquid', category: 'Household', price: 199, discountedPrice: 175, unit: '1 L', stock: 60, rating: 4.5, reviews: 670, isFeatured: false, image: 'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=300&q=80', tags: ['detergent', 'surf excel', 'washing', 'household'] },
  { name: 'Vim Bar (2 Pack)', category: 'Household', price: 35, discountedPrice: 29, unit: '2 x 200 g', stock: 100, rating: 4.3, reviews: 380, isFeatured: false, isExpress: true, image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&q=80', tags: ['vim', 'dishwash', 'household'] },
  { name: 'Garbage Bags (Large)', category: 'Household', price: 79, discountedPrice: 65, unit: '30 bags', stock: 75, rating: 4.2, reviews: 145, isFeatured: false, image: 'https://images.unsplash.com/photo-1590403011079-5d10d4c58e38?w=300&q=80', tags: ['garbage bags', 'trash bags', 'household'] },

  // ── Personal Care ─────────────────────────────────────────────
  { name: 'Dove Body Wash', category: 'Personal Care', price: 249, discountedPrice: 209, unit: '250 ml', stock: 40, rating: 4.6, reviews: 530, isFeatured: true, image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=300&q=80', tags: ['dove', 'body wash', 'shower', 'personal care'] },
  { name: 'Head & Shoulders Shampoo', category: 'Personal Care', price: 299, discountedPrice: 259, unit: '340 ml', stock: 35, rating: 4.5, reviews: 680, isFeatured: false, image: 'https://images.unsplash.com/photo-1585751119414-ef2636f8aede?w=300&q=80', tags: ['shampoo', 'head and shoulders', 'dandruff', 'hair care'] },
  { name: 'Colgate Strong Teeth', category: 'Personal Care', price: 99, discountedPrice: 85, unit: '200 g', stock: 80, rating: 4.4, reviews: 920, isFeatured: false, isExpress: true, image: 'https://images.unsplash.com/photo-1607877361964-b96c2e5b5ce0?w=300&q=80', tags: ['toothpaste', 'colgate', 'dental', 'personal care'] },
  { name: 'Nivea Face Wash', category: 'Personal Care', price: 179, discountedPrice: 149, unit: '100 ml', stock: 45, rating: 4.5, reviews: 415, isFeatured: true, image: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=300&q=80', tags: ['face wash', 'nivea', 'skin care', 'personal care'] },
];

const seedAdmin = {
  name: 'Admin User',
  email: 'admin@apnaration.com',
  password: 'admin123',
  isAdmin: true,
};

const seedDemo = {
  name: 'Demo User',
  email: 'demo@apnaration.com',
  password: 'demo123',
  isAdmin: false,
};

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/apnaration');
  console.log('✅ Connected to MongoDB');

  // Clear existing data
  await Product.deleteMany({});
  await User.deleteMany({ email: { $in: [seedAdmin.email, seedDemo.email] } });

  // Insert products
  const inserted = await Product.insertMany(products);
  console.log(`✅ Seeded ${inserted.length} products`);

  // Create demo users
  await User.create(seedAdmin);
  await User.create(seedDemo);
  console.log('✅ Created admin (admin@apnaration.com / admin123) and demo user (demo@apnaration.com / demo123)');

  await mongoose.disconnect();
  console.log('🎉 Seed complete!');
}

seed().catch(err => { console.error(err); process.exit(1); });
