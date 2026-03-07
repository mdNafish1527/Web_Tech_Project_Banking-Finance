const express = require('express');
const router  = express.Router();
const User        = require('../models/User');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/auth');

router.use(protect);

// Bill / service config — reference amounts only, actual amount comes from request
const SERVICE_CONFIG = {
  donation_gaza:  { label: 'Donation to Gaza',       minAmount: 10   },
  education_fee:  { label: 'Education Fee Payment',  minAmount: 100  },
  current_bill:   { label: 'Electricity Bill',       minAmount: 50   },
  gas_bill:       { label: 'Gas Bill',               minAmount: 50   },
  wifi_bill:      { label: 'WiFi Bill',              minAmount: 50   },
};

// Virtual receiver account for bills/donations (system account)
const SYSTEM_ACCOUNT_EMAIL = 'system@clementine.internal';

// ── POST /api/bills/pay ───────────────────────────────────────────────────────
router.post('/pay', async (req, res) => {
  try {
    const { serviceType, amount, pin, reference, note } = req.body;

    // Validate service type
    const service = SERVICE_CONFIG[serviceType];
    if (!service)
      return res.status(400).json({ message: 'Invalid service type' });

    const amt = Number(amount);
    if (!amt || amt <= 0)
      return res.status(400).json({ message: 'Enter a valid amount' });

    if (amt < service.minAmount)
      return res.status(400).json({
        message: `Minimum amount for ${service.label} is ৳${service.minAmount}`,
      });

    if (!pin)
      return res.status(400).json({ message: 'PIN is required' });

    // Verify PIN
    const user = await User.findById(req.user._id).select('+pin');
    const pinMatch = await user.comparePin(pin);
    if (!pinMatch)
      return res.status(401).json({ message: 'Incorrect PIN' });

    if (user.balance < amt)
      return res.status(400).json({ message: 'Insufficient balance' });

    // Deduct balance
    user.balance -= amt;
    await user.save();

    // Log as a transaction (sender = user, receiver = user itself for bills)
    const txn = await Transaction.create({
      type:     'send_money',   // reuse existing type; label comes from note
      amount:   amt,
      fee:      0,
      sender:   user._id,
      receiver: user._id,       // self-loop for bill payments
      note:     `[${service.label}] ${reference ? `Ref: ${reference}` : ''} ${note || ''}`.trim(),
      status:   'success',
    });

    res.json({
      message:    `${service.label} payment of ৳${amt} successful`,
      newBalance: user.balance,
      transaction: txn,
      service:    service.label,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/bills/services ───────────────────────────────────────────────────
router.get('/services', (req, res) => {
  res.json(SERVICE_CONFIG);
});

module.exports = router;
