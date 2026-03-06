const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/auth');

// @route GET /api/savings
router.get('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const pendingInterest = user.calculateSavingsInterest();
    const projectedBalance = parseFloat((user.savingsBalance + pendingInterest).toFixed(2));
    const annualEarning = parseFloat((projectedBalance * 0.10).toFixed(2));
    const monthlyEarning = parseFloat((projectedBalance * 0.10 / 12).toFixed(2));

    // Apply interest
    if (pendingInterest > 0) {
      user.savingsBalance += pendingInterest;
      user.savingsLastUpdated = new Date();
      await user.save();
    }

    res.json({
      savingsBalance: parseFloat(user.savingsBalance.toFixed(2)),
      interestRate: 10,
      annualEarning,
      monthlyEarning,
      lastUpdated: user.savingsLastUpdated
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route POST /api/savings/deposit
router.post('/deposit', protect, async (req, res) => {
  try {
    const { amount, pin } = req.body;
    const depositAmount = parseFloat(amount);

    if (!amount || !pin)
      return res.status(400).json({ message: 'Amount and PIN required' });

    if (depositAmount < 100)
      return res.status(400).json({ message: 'Minimum deposit amount is ৳100' });

    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePin(pin);
    if (!isMatch) return res.status(401).json({ message: 'Invalid PIN' });

    if (user.balance < depositAmount)
      return res.status(400).json({ message: 'Insufficient balance' });

    // Apply any pending interest first
    const interest = user.calculateSavingsInterest();
    if (interest > 0) {
      user.savingsBalance += interest;
    }

    user.balance -= depositAmount;
    user.savingsBalance += depositAmount;
    user.savingsLastUpdated = new Date();

    await user.save();

    await Transaction.create({
      type: 'add_savings',
      sender: user._id,
      receiver: user._id,
      amount: depositAmount,
      fee: 0,
      note: 'Savings deposit',
      status: 'completed'
    });

    res.json({
      message: 'Deposited to savings successfully!',
      balance: parseFloat(user.balance.toFixed(2)),
      savingsBalance: parseFloat(user.savingsBalance.toFixed(2))
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route POST /api/savings/withdraw
router.post('/withdraw', protect, async (req, res) => {
  try {
    const { amount, pin } = req.body;
    const withdrawAmount = parseFloat(amount);

    if (!amount || !pin)
      return res.status(400).json({ message: 'Amount and PIN required' });

    if (withdrawAmount < 100)
      return res.status(400).json({ message: 'Minimum withdrawal is ৳100' });

    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePin(pin);
    if (!isMatch) return res.status(401).json({ message: 'Invalid PIN' });

    // Apply pending interest
    const interest = user.calculateSavingsInterest();
    if (interest > 0) {
      user.savingsBalance += interest;
      user.savingsLastUpdated = new Date();
    }

    if (user.savingsBalance < withdrawAmount)
      return res.status(400).json({ message: 'Insufficient savings balance' });

    user.savingsBalance -= withdrawAmount;
    user.balance += withdrawAmount;
    user.savingsLastUpdated = new Date();

    await user.save();

    await Transaction.create({
      type: 'withdraw_savings',
      sender: user._id,
      receiver: user._id,
      amount: withdrawAmount,
      fee: 0,
      note: 'Savings withdrawal',
      status: 'completed'
    });

    res.json({
      message: 'Withdrawn from savings successfully!',
      balance: parseFloat(user.balance.toFixed(2)),
      savingsBalance: parseFloat(user.savingsBalance.toFixed(2))
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
