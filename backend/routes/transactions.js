const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/auth');
const bcrypt = require('bcryptjs');

// @route POST /api/transactions/send-money
router.post('/send-money', protect, async (req, res) => {
  try {
    const { receiverEmail, amount, pin, note } = req.body;
    const sendAmount = parseFloat(amount);

    if (!receiverEmail || !amount || !pin)
      return res.status(400).json({ message: 'Receiver email, amount, and PIN are required' });

    if (sendAmount < 1)
      return res.status(400).json({ message: 'Minimum send amount is ৳1' });

    // Verify PIN
    const sender = await User.findById(req.user._id);
    const isMatch = await sender.comparePin(pin);
    if (!isMatch) return res.status(401).json({ message: 'Invalid PIN' });

    if (sender.email === receiverEmail.toLowerCase())
      return res.status(400).json({ message: 'Cannot send money to yourself' });

    const receiver = await User.findOne({ email: receiverEmail.toLowerCase() });
    if (!receiver) return res.status(404).json({ message: 'Receiver not found' });
    if (!receiver.isVerified)
      return res.status(400).json({ message: 'Receiver account is not verified' });

    // Fee: Free for personal accounts sending ≤ 25000; 1.5% for agent
    const fee = receiver.accountType === 'agent' ? parseFloat((sendAmount * 0.015).toFixed(2)) : 0;
    const totalDeduction = sendAmount + fee;

    if (sender.balance < totalDeduction)
      return res.status(400).json({ message: 'Insufficient balance' });

    // Deduct from sender, credit to receiver
    sender.balance -= totalDeduction;
    receiver.balance += sendAmount;

    await sender.save();
    await receiver.save();

    const transaction = await Transaction.create({
      type: 'send_money',
      sender: sender._id,
      receiver: receiver._id,
      amount: sendAmount,
      fee,
      note: note || '',
      status: 'completed'
    });

    res.json({
      message: 'Money sent successfully!',
      transaction: {
        transactionId: transaction.transactionId,
        amount: sendAmount,
        fee,
        receiver: { name: receiver.name, email: receiver.email },
        newBalance: parseFloat(sender.balance.toFixed(2)),
        createdAt: transaction.createdAt
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route POST /api/transactions/cash-out
router.post('/cash-out', protect, async (req, res) => {
  try {
    const { agentEmail, amount, pin, note } = req.body;
    const cashAmount = parseFloat(amount);

    if (!agentEmail || !amount || !pin)
      return res.status(400).json({ message: 'Agent email, amount, and PIN required' });

    if (cashAmount < 50)
      return res.status(400).json({ message: 'Minimum cash out amount is ৳50' });

    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePin(pin);
    if (!isMatch) return res.status(401).json({ message: 'Invalid PIN' });

    const agent = await User.findOne({ email: agentEmail.toLowerCase() });
    if (!agent) return res.status(404).json({ message: 'Agent not found' });
    if (agent.accountType !== 'agent')
      return res.status(400).json({ message: 'Provided email is not an agent account' });
    if (!agent.isVerified)
      return res.status(400).json({ message: 'Agent account is not verified' });

    // Cash out fee: 1.5%
    const fee = parseFloat((cashAmount * 0.015).toFixed(2));
    const agentCommission = parseFloat((fee * 0.5).toFixed(2)); // Agent gets 50% of fee
    const totalDeduction = cashAmount + fee;

    if (user.balance < totalDeduction)
      return res.status(400).json({ message: 'Insufficient balance' });

    user.balance -= totalDeduction;
    agent.balance += cashAmount + agentCommission;

    await user.save();
    await agent.save();

    const transaction = await Transaction.create({
      type: 'cash_out',
      sender: user._id,
      receiver: agent._id,
      amount: cashAmount,
      fee,
      note: note || '',
      status: 'completed'
    });

    res.json({
      message: 'Cash out successful!',
      transaction: {
        transactionId: transaction.transactionId,
        amount: cashAmount,
        fee,
        agentCommission,
        agent: { name: agent.name, email: agent.email },
        newBalance: parseFloat(user.balance.toFixed(2)),
        createdAt: transaction.createdAt
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route POST /api/transactions/cash-in  (Agent adds money to user)
router.post('/cash-in', protect, async (req, res) => {
  try {
    const { userEmail, amount, pin } = req.body;
    const cashAmount = parseFloat(amount);

    const agent = await User.findById(req.user._id);
    if (agent.accountType !== 'agent')
      return res.status(403).json({ message: 'Only agents can perform cash-in' });

    const isMatch = await agent.comparePin(pin);
    if (!isMatch) return res.status(401).json({ message: 'Invalid PIN' });

    if (cashAmount < 50)
      return res.status(400).json({ message: 'Minimum cash in amount is ৳50' });

    const targetUser = await User.findOne({ email: userEmail.toLowerCase() });
    if (!targetUser) return res.status(404).json({ message: 'User not found' });
    if (!targetUser.isVerified)
      return res.status(400).json({ message: 'User account is not verified' });

    if (agent.balance < cashAmount)
      return res.status(400).json({ message: 'Insufficient agent balance' });

    agent.balance -= cashAmount;
    targetUser.balance += cashAmount;

    await agent.save();
    await targetUser.save();

    const transaction = await Transaction.create({
      type: 'cash_in',
      sender: agent._id,
      receiver: targetUser._id,
      amount: cashAmount,
      fee: 0,
      status: 'completed'
    });

    res.json({
      message: 'Cash in successful!',
      transaction: {
        transactionId: transaction.transactionId,
        amount: cashAmount,
        user: { name: targetUser.name, email: targetUser.email },
        newAgentBalance: parseFloat(agent.balance.toFixed(2)),
        createdAt: transaction.createdAt
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route GET /api/transactions/history
router.get('/history', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const transactions = await Transaction.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }]
    })
      .populate('sender', 'name email accountType')
      .populate('receiver', 'name email accountType')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Transaction.countDocuments({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }]
    });

    res.json({ transactions, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route GET /api/transactions/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      transactionId: req.params.id,
      $or: [{ sender: req.user._id }, { receiver: req.user._id }]
    })
      .populate('sender', 'name email')
      .populate('receiver', 'name email');

    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    res.json(transaction);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
