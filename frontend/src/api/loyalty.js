// src/api/loyalty.js
import axios from 'axios';

// Get user loyalty info
export const getLoyalty = async () => {
  try {
    const res = await axios.get('/api/loyalty');
    return res.data;
  } catch {
    // Return safe defaults if backend not ready
    return {
      points: 0,
      redeemValue: 0,
      canRedeem: false,
      minRedeem: 100,
      totalEarned: 0,
      referralCode: '',
      referralCount: 0,
      referralCredits: 0,
    };
  }
};

// Redeem points for discount
export const redeemPoints = async (points) => {
  const res = await axios.post('/api/loyalty/redeem', { points });
  return res.data;
};

// Apply referral code
export const applyReferral = async (code) => {
  const res = await axios.post('/api/loyalty/referral', { referralCode: code });
  return res.data;
};

// Earn points after order
export const earnPoints = async (orderId) => {
  const res = await axios.post('/api/loyalty/earn', { orderId });
  return res.data;
};