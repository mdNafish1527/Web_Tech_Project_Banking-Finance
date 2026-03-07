require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB...');

  // Clear existing data
  await User.deleteMany({});
  console.log('Cleared existing users...');

  const users = [
    { name: 'Alice Rahman',   email: 'alice@demo.com',  pin: '11111', accountType: 'personal', balance: 15000,  savingsBalance: 0,      isVerified: true },
    { name: 'Bob Hassan',     email: 'bob@demo.com',    pin: '22222', accountType: 'personal', balance: 8500,   savingsBalance: 0,      isVerified: true },
    { name: 'Carol Akter',    email: 'carol@demo.com',  pin: '33333', accountType: 'personal', balance: 12000,  savingsBalance: 2000,   isVerified: true },
    { name: 'David Khan',     email: 'david@demo.com',  pin: '55555', accountType: 'personal', balance: 6000,   savingsBalance: 0,      isVerified: true },
    { name: 'QuickCash Agent',email: 'agent@demo.com',  pin: '44444', accountType: 'agent',    balance: 100000, savingsBalance: 0,      isVerified: true },
    { name: 'EasyPay Agent',  email: 'agent2@demo.com', pin: '66666', accountType: 'agent',    balance: 75000,  savingsBalance: 0,      isVerified: true },
  ];

  for (const u of users) {
    await User.create(u);
    console.log(`  ✅ Created: ${u.name} (${u.email}) — PIN: ${u.pin}`);
  }

  console.log('\n🎉 Seeding complete!');
  console.log('\nDemo Accounts:');
  console.log('─────────────────────────────────────────────────');
  users.forEach(u =>
    console.log(`  ${u.accountType.padEnd(8)} | ${u.email.padEnd(22)} | PIN: ${u.pin} | ৳${u.balance.toLocaleString()}`)
  );
  console.log('─────────────────────────────────────────────────');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
