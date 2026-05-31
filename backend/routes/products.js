// backend/routes/products.js
const express = require('express');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// ─── GET /api/products ─────────────────────────────────────────
// Query params: category, subCategory, search, sort, featured, minPrice, maxPrice, limit, page
router.get('/', async (req, res) => {
  try {
    const {
      category, subCategory, search, sort = 'relevance',
      featured, minPrice = 0, maxPrice = 100000,
      limit = 50, page = 1,
    } = req.query;

    const filter = { isAvailable: { $ne: false } };

    if (category)    filter.category    = category;
    if (subCategory) filter.subCategory = subCategory;
    if (featured === 'true') filter.isFeatured = true;

    // Price range
    filter.price = { $gte: Number(minPrice), $lte: Number(maxPrice) };

    // Full-text search
    if (search) {
      filter.$or = [
        { name:        { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category:    { $regex: search, $options: 'i' } },
        { subCategory: { $regex: search, $options: 'i' } },
        { tags:        { $in: [new RegExp(search, 'i')] } },
      ];
    }

    // Sorting
    let sortOption = {};
    switch (sort) {
      case 'price_asc':  sortOption = { price: 1   }; break;
      case 'price_desc': sortOption = { price: -1  }; break;
      case 'discount':   sortOption = { discountedPrice: 1 }; break;
      case 'rating':     sortOption = { rating: -1 }; break;
      case 'newest':     sortOption = { createdAt: -1 }; break;
      default:           sortOption = { createdAt: -1 };
    }

    const skip = (Number(page) - 1) * Number(limit);

    const products = await Product.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit));

    res.json(products);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /api/products/:id ─────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/products — Admin only ──────────────────────────
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.create({ ...req.body, isAvailable: true });
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ─── PUT /api/products/:id — Admin only ───────────────────────
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ─── DELETE /api/products/:id — Admin only ────────────────────
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── PATCH /api/products/:id/toggle — Admin only ─────────────
router.patch('/:id/toggle', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    product.isAvailable = !product.isAvailable;
    await product.save();
    res.json({ success: true, isAvailable: product.isAvailable, message: `Product ${product.isAvailable ? 'shown' : 'hidden'}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/products/:id/flash-sale — Admin: start flash sale ──
router.post('/:id/flash-sale', protect, adminOnly, async (req, res) => {
  try {
    const { salePrice, endsAt, label } = req.body;
    if (!salePrice || !endsAt) {
      return res.status(400).json({ success: false, message: 'salePrice and endsAt are required' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    product.flashSale = {
      active:        true,
      salePrice:     Number(salePrice),
      originalPrice: product.discountedPrice || product.price,
      endsAt:        new Date(endsAt),
      label:         label || '🔥 Flash Sale',
    };
    product.discountedPrice = Number(salePrice);
    await product.save();

    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── DELETE /api/products/:id/flash-sale — Admin: end flash sale ──
router.delete('/:id/flash-sale', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    if (product.flashSale?.originalPrice != null) {
      product.discountedPrice = product.flashSale.originalPrice === product.price
        ? undefined
        : product.flashSale.originalPrice;
    }
    product.flashSale = { active: false, salePrice: null, originalPrice: null, endsAt: null };
    await product.save();

    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/products/flash-sale/check-expired ──────────────
router.post('/flash-sale/check-expired', async (req, res) => {
  try {
    const expired = await Product.find({
      'flashSale.active': true,
      'flashSale.endsAt': { $lte: new Date() },
    });

    let count = 0;
    for (const product of expired) {
      if (product.flashSale?.originalPrice != null) {
        product.discountedPrice = product.flashSale.originalPrice === product.price
          ? undefined
          : product.flashSale.originalPrice;
      }
      product.flashSale = { active: false, salePrice: null, originalPrice: null, endsAt: null };
      await product.save();
      count++;
    }

    res.json({ success: true, reverted: count });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;