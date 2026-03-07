const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// ─── POST /api/auth/register ───────────────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, pin, accountType } = req.body;

    if (!name || !email || !pin)
      return res.status(400).json({ message: 'Name, email and PIN are required' });

    if (pin.length !== 5 || !/^\d{5}$/.test(pin))
      return res.status(400).json({ message: 'PIN must be exactly 5 digits' });

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 min

    // Starting balance
    const startBalance = accountType === 'agent' ? 50000 : 1000;

    const user = await User.create({
      name, email, pin,
      accountType: accountType || 'personal',
      balance: startBalance,
      otp, otpExpires,
      isVerified: false,
    });

    res.status(201).json({
      message: 'Registration successful. Check your OTP.',
      otp,            // returned in response for demo (no email service)
      userId: user._id,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── POST /api/auth/verify-email ──────────────────────────────────────────
router.post('/verify-email', async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });

    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.isVerified) return res.status(400).json({ message: 'Already verified' });
    if (user.otp !== otp) return res.status(400).json({ message: 'Invalid OTP' });
    if (user.otpExpires < Date.now()) return res.status(400).json({ message: 'OTP expired' });

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    const token = generateToken(user._id);
    res.json({
      message: 'Email verified successfully',
      token,
      user: { id: user._id, name: user.name, email: user.email, accountType: user.accountType, balance: user.balance },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── POST /api/auth/resend-otp ─────────────────────────────────────────────
router.post('/resend-otp', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.isVerified) return res.status(400).json({ message: 'Already verified' });

    const otp = generateOTP();
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    res.json({ message: 'OTP resent', otp });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── POST /api/auth/login ──────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, pin } = req.body;

    if (!email || !pin)
      return res.status(400).json({ message: 'Email and PIN are required' });

    // Find user including the pin hash field
    const user = await User.findOne({ email }).select('+pin');
    if (!user) return res.status(401).json({ message: 'Invalid email or PIN' });

    if (!user.isVerified)
      return res.status(401).json({ message: 'Email not verified. Please verify your account first.' });

    const pinMatch = await user.comparePin(pin);
    if (!pinMatch) return res.status(401).json({ message: 'Invalid email or PIN' });

    const token = generateToken(user._id);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        accountType: user.accountType,
        balance: user.balance,
        savingsBalance: user.savingsBalance,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── GET /api/auth/me ──────────────────────────────────────────────────────
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.applySavingsInterest();
    await user.save();
    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      accountType: user.accountType,
      balance: user.balance,
      savingsBalance: user.savingsBalance,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── PUT /api/auth/change-pin ──────────────────────────────────────────────
router.put('/change-pin', protect, async (req, res) => {
  try {
    const { currentPin, newPin } = req.body;
    const user = await User.findById(req.user._id).select('+pin');

    const match = await user.comparePin(currentPin);
    if (!match) return res.status(400).json({ message: 'Current PIN is incorrect' });

    if (!/^\d{5}$/.test(newPin))
      return res.status(400).json({ message: 'New PIN must be 5 digits' });

    user.pin = newPin;
    await user.save();
    res.json({ message: 'PIN changed successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
