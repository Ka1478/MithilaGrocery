// backend/routes/referral.js
const express  = require('express');
const crypto   = require('crypto');
const User     = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

const REFERRAL_REWARD = 50; // ₹50 credit for referrer when referred user places first order

// ── Generate unique referral code ────────────────────────────
const generateCode = (name) => {
  const base   = name.replace(/\s+/g, '').toUpperCase().slice(0, 5);
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${base}${suffix}`;
};

// ── GET /api/referral/my-code ─────────────────────────────────
// Get or create the logged-in user's referral code
router.get('/my-code', protect, async (req, res) => {
  try {
    let user = await User.findById(req.user._id);

    if (!user.referralCode) {
      let code;
      let exists = true;
      while (exists) {
        code   = generateCode(user.name);
        exists = await User.findOne({ referralCode: code });
      }
      user.referralCode = code;
      await user.save({ validateBeforeSave: false });
    }

    const referralLink = `${process.env.CLIENT_URL}/register?ref=${user.referralCode}`;

    res.json({
      success:      true,
      referralCode: user.referralCode,
      referralLink,
      referralCount:  user.referralCount  || 0,
      referralCredit: user.referralCredit || 0,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/referral/validate/:code ─────────────────────────
// Validate a referral code (used on register page)
router.get('/validate/:code', async (req, res) => {
  try {
    const user = await User.findOne({
      referralCode: req.params.code.toUpperCase()
    }).select('name referralCode');

    if (!user) {
      return res.status(404).json({ success: false, message: 'Invalid referral code' });
    }

    res.json({
      success: true,
      referrerName: user.name,
      message: `You were referred by ${user.name}! You'll both get ₹${REFERRAL_REWARD} credit when you place your first order.`,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/referral/apply ──────────────────────────────────
// Apply referral code during registration (called after user is created)
router.post('/apply', protect, async (req, res) => {
  try {
    const { referralCode } = req.body;
    if (!referralCode) return res.status(400).json({ success: false, message: 'Referral code required' });

    const currentUser = await User.findById(req.user._id);

    // Already used a referral code
    if (currentUser.referredBy) {
      return res.status(400).json({ success: false, message: 'You have already used a referral code' });
    }

    // Can't use your own code
    if (currentUser.referralCode === referralCode.toUpperCase()) {
      return res.status(400).json({ success: false, message: 'You cannot use your own referral code' });
    }

    const referrer = await User.findOne({ referralCode: referralCode.toUpperCase() });
    if (!referrer) {
      return res.status(404).json({ success: false, message: 'Invalid referral code' });
    }

    // Link the referral
    currentUser.referredBy = referrer._id;
    await currentUser.save({ validateBeforeSave: false });

    res.json({
      success: true,
      message: `Referral code applied! You and ${referrer.name} will each get ₹${REFERRAL_REWARD} credit when you place your first order.`,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/referral/reward ─────────────────────────────────
// Called internally when user places their FIRST order
// Gives ₹50 credit to referrer
router.post('/reward', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    // Only reward on first order
    if (!user.referredBy) return res.json({ success: true, message: 'No referral to reward' });

    // Check if already rewarded (referralCredit > 0 on referred user means rewarded)
    if (user.referralCredit > 0) return res.json({ success: true, message: 'Already rewarded' });

    // Give credit to referrer
    await User.findByIdAndUpdate(user.referredBy, {
      $inc: { referralCount: 1, referralCredit: REFERRAL_REWARD },
    });

    // Give credit to referred user too
    user.referralCredit = REFERRAL_REWARD;
    await user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      message: `₹${REFERRAL_REWARD} credit added to both accounts!`,
      credit:  REFERRAL_REWARD,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/referral/stats ───────────────────────────────────
// Get referral stats for logged-in user
router.get('/stats', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('referralCode referralCount referralCredit referredBy');

    const referralLink = user.referralCode
      ? `${process.env.CLIENT_URL}/register?ref=${user.referralCode}`
      : null;

    res.json({
      success:        true,
      referralCode:   user.referralCode   || null,
      referralLink:   referralLink,
      referralCount:  user.referralCount  || 0,
      referralCredit: user.referralCredit || 0,
      wasReferred:    !!user.referredBy,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;