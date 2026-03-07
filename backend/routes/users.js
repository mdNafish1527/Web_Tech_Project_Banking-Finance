const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  pin: { type: String, required: true },          // hashed 5-digit PIN
  accountType: { type: String, enum: ['personal', 'agent'], default: 'personal' },
  balance: { type: Number, default: 0 },
  savingsBalance: { type: Number, default: 0 },
  isVerified: { type: Boolean, default: false },
  otp: { type: String },                          // 6-digit OTP (plain, for demo)
  otpExpires: { type: Date },
  lastSavingsUpdate: { type: Date, default: Date.now },
}, { timestamps: true });

// Hash PIN before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('pin')) return next();
  this.pin = await bcrypt.hash(this.pin, 10);
  next();
});

// Compare PIN
userSchema.methods.comparePin = async function (candidatePin) {
  return bcrypt.compare(candidatePin, this.pin);
};

// Calculate daily savings interest (10% p.a.)
userSchema.methods.applySavingsInterest = function () {
  if (this.savingsBalance <= 0) return;
  const now = new Date();
  const last = new Date(this.lastSavingsUpdate);
  const daysDiff = (now - last) / (1000 * 60 * 60 * 24);
  if (daysDiff >= 1) {
    const dailyRate = 0.10 / 365;
    const interest = this.savingsBalance * dailyRate * Math.floor(daysDiff);
    this.savingsBalance += interest;
    this.lastSavingsUpdate = now;
  }
};

module.exports = mongoose.model('User', userSchema);
