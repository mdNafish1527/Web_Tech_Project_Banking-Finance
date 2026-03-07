const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// ─── POST /api/transactions/send-money ────────────────────────────────────
router.post('/send-money', async (req, res) => {
  try {
    const { recipientEmail, amount, pin, note } = req.body;
    const amt = Number(amount);

    if (!recipientEmail || !amt || !pin)
      return res.status(400).json({ message: 'Recipient email, amount, and PIN are required' });
    if (amt <= 0)
      return res.status(400).json({ message: 'Amount must be positive' });

    // Verify sender PIN
    const sender = await User.findById(req.user._id).select('+pin');
    const pinMatch = await sender.comparePin(pin);
    if (!pinMatch) return res.status(401).json({ message: 'Incorrect PIN' });

    if (sender.email === recipientEmail)
      return res.status(400).json({ message: 'Cannot send money to yourself' });

    const recipient = await User.findOne({ email: recipientEmail });
    if (!recipient) return res.status(404).json({ message: 'Recipient not found' });
    if (!recipient.isVerified)
      return res.status(400).json({ message: 'Recipient account is not verified' });
    if (recipient.accountType !== 'personal')
      return res.status(400).json({ message: 'Can only send money to personal accounts' });

    if (sender.balance < amt)
      return res.status(400).json({ message: 'Insufficient balance' });

    // Transfer
    sender.balance -= amt;
    recipient.balance += amt;
    await sender.save();
    await recipient.save();

    const txn = await Transaction.create({
      type: 'send_money',
      amount: amt,
      fee: 0,
      sender: sender._id,
      receiver: recipient._id,
      note: note || '',
    });

    res.json({
      message: `৳${amt} sent to ${recipient.name} successfully`,
      transaction: txn,
      newBalance: sender.balance,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── POST /api/transactions/cash-out ─────────────────────────────────────
router.post('/cash-out', async (req, res) => {
  try {
    const { agentEmail, amount, pin } = req.body;
    const amt = Number(amount);

    if (!agentEmail || !amt || !pin)
      return res.status(400).json({ message: 'Agent email, amount, and PIN are required' });

    const user = await User.findById(req.user._id).select('+pin');
    const pinMatch = await user.comparePin(pin);
    if (!pinMatch) return res.status(401).json({ message: 'Incorrect PIN' });

    const agent = await User.findOne({ email: agentEmail, accountType: 'agent' });
    if (!agent) return res.status(404).json({ message: 'Agent not found' });

    const fee = Math.ceil(amt * 0.015);   // 1.5% fee
    const agentEarns = Math.ceil(fee * 0.5); // agent gets 50%
    const totalDeduction = amt + fee;

    if (user.balance < totalDeduction)
      return res.status(400).json({ message: `Insufficient balance. Need ৳${totalDeduction} (amount + ৳${fee} fee)` });

    user.balance -= totalDeduction;
    agent.balance += amt + agentEarns;
    await user.save();
    await agent.save();

    const txn = await Transaction.create({
      type: 'cash_out',
      amount: amt,
      fee,
      sender: user._id,
      receiver: agent._id,
    });

    res.json({
      message: `Cash out of ৳${amt} successful. Fee: ৳${fee}`,
      transaction: txn,
      newBalance: user.balance,
      fee,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── POST /api/transactions/cash-in ──────────────────────────────────────
// Only agents can call this
router.post('/cash-in', async (req, res) => {
  try {
    const { userEmail, amount, pin } = req.body;
    const amt = Number(amount);

    if (!userEmail || !amt || !pin)
      return res.status(400).json({ message: 'User email, amount, and PIN are required' });

    const agent = await User.findById(req.user._id).select('+pin');
    if (agent.accountType !== 'agent')
      return res.status(403).json({ message: 'Only agents can perform cash-in' });

    const pinMatch = await agent.comparePin(pin);
    if (!pinMatch) return res.status(401).json({ message: 'Incorrect PIN' });

    if (agent.balance < amt)
      return res.status(400).json({ message: 'Agent has insufficient balance' });

    const targetUser = await User.findOne({ email: userEmail, accountType: 'personal' });
    if (!targetUser) return res.status(404).json({ message: 'Personal account not found' });

    agent.balance -= amt;
    targetUser.balance += amt;
    await agent.save();
    await targetUser.save();

    const txn = await Transaction.create({
      type: 'cash_in',
      amount: amt,
      fee: 0,
      sender: agent._id,
      receiver: targetUser._id,
    });

    res.json({
      message: `৳${amt} added to ${targetUser.name}'s account`,
      transaction: txn,
      newBalance: agent.balance,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── GET /api/transactions/history ────────────────────────────────────────
router.get('/history', async (req, res) => {
  try {
    const { type, limit = 20, page = 1 } = req.query;
    const userId = req.user._id;

    const filter = {
      $or: [{ sender: userId }, { receiver: userId }],
    };
    if (type) filter.type = type;

    const total = await Transaction.countDocuments(filter);
    const transactions = await Transaction.find(filter)
      .populate('sender', 'name email accountType')
      .populate('receiver', 'name email accountType')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ transactions, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
