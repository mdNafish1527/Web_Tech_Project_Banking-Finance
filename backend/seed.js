require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Transaction = require('./models/Transaction');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/clementine';

const demoUsers = [
  {
    name: 'Alice Rahman',
    email: 'alice@demo.com',
    phone: '01711000001',
    pin: '11111',
    accountType: 'personal',
    balance: 15000,
    savingsBalance: 5000,
    isVerified: true
  },
  {
    name: 'Bob Hassan',
    email: 'bob@demo.com',
    phone: '01711000002',
    pin: '22222',
    accountType: 'personal',
    balance: 8500,
    savingsBalance: 2000,
    isVerified: true
  },
  {
    name: 'Carol Akter',
    email: 'carol@demo.com',
    phone: '01711000003',
    pin: '33333',
    accountType: 'personal',
    balance: 12000,
    savingsBalance: 3500,
    isVerified: true
  },
  {
    name: 'QuickCash Agent',
    email: 'agent@demo.com',
    phone: '01711000004',
    pin: '44444',
    accountType: 'agent',
    balance: 100000,
    savingsBalance: 0,
    isVerified: true
  },
  {
    name: 'David Khan',
    email: 'david@demo.com',
    phone: '01711000005',
    pin: '55555',
    accountType: 'personal',
    balance: 6000,
    savingsBalance: 1000,
    isVerified: true
  },
  {
    name: 'EasyPay Agent',
    email: 'agent2@demo.com',
    phone: '01711000006',
    pin: '66666',
    accountType: 'agent',
    balance: 75000,
    savingsBalance: 0,
    isVerified: true
  }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Transaction.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create users with hashed PINs
    for (const userData of demoUsers) {
      const salt = await bcrypt.genSalt(10);
      const hashedPin = await bcrypt.hash(userData.pin, salt);
      await User.create({
        ...userData,
        pin: hashedPin,
        savingsLastUpdated: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // 30 days ago
      });
    }
    console.log('👥 Created demo users');

    // Create some sample transactions
    const alice = await User.findOne({ email: 'alice@demo.com' });
    const bob = await User.findOne({ email: 'bob@demo.com' });
    const carol = await User.findOne({ email: 'carol@demo.com' });
    const agent = await User.findOne({ email: 'agent@demo.com' });

    const sampleTransactions = [
      {
        type: 'send_money',
        sender: alice._id,
        receiver: bob._id,
        amount: 500,
        fee: 0,
        note: 'Rent share',
        status: 'completed',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
      },
      {
        type: 'cash_out',
        sender: bob._id,
        receiver: agent._id,
        amount: 2000,
        fee: 30,
        note: 'Weekend cash',
        status: 'completed',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
      },
      {
        type: 'send_money',
        sender: carol._id,
        receiver: alice._id,
        amount: 1200,
        fee: 0,
        note: 'Dinner split',
        status: 'completed',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        type: 'add_savings',
        sender: alice._id,
        receiver: alice._id,
        amount: 5000,
        fee: 0,
        note: 'Monthly savings',
        status: 'completed',
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      }
    ];

    for (const tx of sampleTransactions) {
      await Transaction.create(tx);
    }
    console.log('💸 Created sample transactions');

    console.log('\n🍊 ========== DEMO ACCOUNTS ==========');
    console.log('Personal Accounts:');
    console.log('  alice@demo.com    PIN: 11111  Balance: ৳15,000');
    console.log('  bob@demo.com      PIN: 22222  Balance: ৳8,500');
    console.log('  carol@demo.com    PIN: 33333  Balance: ৳12,000');
    console.log('  david@demo.com    PIN: 55555  Balance: ৳6,000');
    console.log('Agent Accounts:');
    console.log('  agent@demo.com    PIN: 44444  Balance: ৳100,000');
    console.log('  agent2@demo.com   PIN: 66666  Balance: ৳75,000');
    console.log('======================================\n');

    mongoose.disconnect();
    console.log('✅ Seeding complete!');
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
};

seedDatabase();
