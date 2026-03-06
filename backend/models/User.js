const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  pin: {
    type: String,
    required: true
  },
  accountType: {
    type: String,
    enum: ['personal', 'agent'],
    default: 'personal'
  },
  balance: {
    type: Number,
    default: 0
  },
  savingsBalance: {
    type: Number,
    default: 0
  },
  savingsLastUpdated: {
    type: Date,
    default: Date.now
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  otp: {
    code: String,
    expiresAt: Date
  },
  avatar: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hash PIN before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('pin')) return next();
  const salt = await bcrypt.genSalt(10);
  this.pin = await bcrypt.hash(this.pin, salt);
  next();
});

// Compare PIN
userSchema.methods.comparePin = async function(enteredPin) {
  return await bcrypt.compare(enteredPin, this.pin);
};

// Calculate savings with 10% annual interest
userSchema.methods.calculateSavingsInterest = function() {
  if (this.savingsBalance <= 0) return 0;
  const now = new Date();
  const lastUpdated = new Date(this.savingsLastUpdated);
  const daysDiff = (now - lastUpdated) / (1000 * 60 * 60 * 24);
  const annualRate = 0.10;
  const dailyRate = annualRate / 365;
  const interest = this.savingsBalance * dailyRate * daysDiff;
  return parseFloat(interest.toFixed(2));
};

module.exports = mongoose.model('User', userSchema);
