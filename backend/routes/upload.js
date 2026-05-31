// backend/routes/upload.js
const express    = require('express');
const multer     = require('multer');
const cloudinary = require('cloudinary').v2;
const jwt        = require('jsonwebtoken');
const User       = require('../models/User');
const Seller     = require('../models/Seller');

const router = express.Router();

// ── Configure Cloudinary ──────────────────────────────────────
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ── Multer memory storage ─────────────────────────────────────
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per image
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

// ── Flexible auth middleware ──────────────────────────────────
// Works for BOTH regular users AND sellers
const flexAuth = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized — no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Try User first
    const user = await User.findById(decoded.id).select('-password');
    if (user) {
      req.user = user;
      req.userType = 'user';
      return next();
    }

    // Try Seller if not found in User
    const seller = await Seller.findById(decoded.id).select('-password');
    if (seller) {
      req.user   = seller;
      req.seller = seller;
      req.userType = 'seller';
      return next();
    }

    return res.status(401).json({ message: 'Not authorized — account not found' });

  } catch (err) {
    return res.status(401).json({ message: 'Token invalid or expired' });
  }
};

// ── Helper: upload one buffer to Cloudinary ───────────────────
const uploadToCloudinary = (buffer, folder = 'apnaration/products') =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [
          {
            width: 800,
            height: 800,
            crop: 'limit',
            quality: 'auto:good',
          },
        ],
      },
      (err, result) => {
        if (err) reject(err);
        else resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });

// ── POST /api/upload/images ───────────────────────────────────
// Works for both Admin users and Sellers
router.post(
  '/images',
  flexAuth,
  upload.array('images', 6),
  async (req, res) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Please select at least 1 image to upload',
        });
      }

      if (req.files.length > 6) {
        return res.status(400).json({
          success: false,
          message: 'Maximum 6 images allowed per product',
        });
      }

      // Use seller subfolder if uploaded by seller
      const folder = req.userType === 'seller'
        ? `apnaration/sellers/${req.user._id}/products`
        : 'apnaration/products';

      // Upload all images to Cloudinary in parallel
      const urls = await Promise.all(
        req.files.map(file => uploadToCloudinary(file.buffer, folder))
      );

      res.json({
        success: true,
        urls,
        count:   urls.length,
        message: `${urls.length} image(s) uploaded successfully`,
      });

    } catch (err) {
      console.error('Upload error:', err);
      res.status(500).json({
        success: false,
        message: err.message || 'Image upload failed',
      });
    }
  }
);

module.exports = router;