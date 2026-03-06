const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// @route POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, pin, accountType } = req.body;

    if (!name || !email || !phone || !pin || !accountType)
      return res.status(400).json({ message: 'All fields are required' });

    if (pin.length !== 5 || !/^\d{5}$/.test(pin))
      return res.status(400).json({ message: 'PIN must be exactly 5 digits' });

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: 'Email already registered' });

    const existingPhone = await User.findOne({ phone });
    if (existingPhone)
      return res.status(400).json({ message: 'Phone number already registered' });

    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    const initialBalance = accountType === 'agent' ? 50000 : 1000;

    const user = await User.create({
      name,
      email,
      phone,
      pin,
      accountType,
      balance: initialBalance,
      otp: { code: otp, expiresAt: otpExpiry },
      isVerified: false
    });

    // In production: send OTP via email
    // For demo: return OTP in response
    res.status(201).json({
      message: 'Registration initiated. Check your email for OTP.',
      email,
      otp, // Remove in production - only for demo
      userId: user._id
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route POST /api/auth/verify-email
router.post('/verify-email', async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });

    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.isVerified) return res.status(400).json({ message: 'Email already verified' });

    if (!user.otp || user.otp.code !== otp)
      return res.status(400).json({ message: 'Invalid OTP' });

    if (new Date() > new Date(user.otp.expiresAt))
      return res.status(400).json({ message: 'OTP expired. Please request a new one.' });

    user.isVerified = true;
    user.otp = undefined;
    await user.save();

    const token = generateToken(user._id);

    res.json({
      message: 'Email verified successfully!',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        accountType: user.accountType,
        balance: user.balance,
        savingsBalance: user.savingsBalance,
        isVerified: user.isVerified
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route POST /api/auth/resend-otp
router.post('/resend-otp', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.isVerified) return res.status(400).json({ message: 'Email already verified' });

    const otp = generateOTP();
    user.otp = { code: otp, expiresAt: new Date(Date.now() + 10 * 60 * 1000) };
    await user.save();

    res.json({ message: 'OTP resent', otp }); // Remove otp in production
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, pin } = req.body;
    if (!email || !pin)
      return res.status(400).json({ message: 'Email and PIN are required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    if (!user.isVerified)
      return res.status(401).json({ message: 'Please verify your email first' });

    const isMatch = await user.comparePin(pin);
    if (!isMatch) return res.status(401).json({ message: 'Invalid PIN' });

    // Apply savings interest
    const interest = user.calculateSavingsInterest();
    if (interest > 0) {
      user.savingsBalance += interest;
      user.savingsLastUpdated = new Date();
      await user.save();
    }

    const token = generateToken(user._id);

    res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        accountType: user.accountType,
        balance: user.balance,
        savingsBalance: parseFloat(user.savingsBalance.toFixed(2)),
        isVerified: user.isVerified
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-pin -otp');
    const interest = user.calculateSavingsInterest();
    if (interest > 0) {
      user.savingsBalance += interest;
      user.savingsLastUpdated = new Date();
      await user.save();
    }
    res.json({
      ...user.toObject(),
      savingsBalance: parseFloat(user.savingsBalance.toFixed(2))
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route PUT /api/auth/change-pin
router.put('/change-pin', protect, async (req, res) => {
  try {
    const { currentPin, newPin } = req.body;
    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePin(currentPin);
    if (!isMatch) return res.status(400).json({ message: 'Current PIN is incorrect' });
    if (!/^\d{5}$/.test(newPin))
      return res.status(400).json({ message: 'New PIN must be exactly 5 digits' });
    user.pin = newPin;
    await user.save();
    res.json({ message: 'PIN changed successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
