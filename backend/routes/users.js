const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// ─── GET /api/users/search?email= ─────────────────────────────────────────
router.get('/search', protect, async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ message: 'Email query is required' });

    const user = await User.findOne({ email, isVerified: true });
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      accountType: user.accountType,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── GET /api/users/agents ─────────────────────────────────────────────────
router.get('/agents', protect, async (req, res) => {
  try {
    const agents = await User.find({ accountType: 'agent', isVerified: true });
    res.json(agents.map(a => ({
      id: a._id,
      name: a.name,
      email: a.email,
      balance: a.balance,
    })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
