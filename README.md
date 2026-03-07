# 🍊 ClemenTine — Mobile Banking Platform

A full-stack MERN mobile banking application like bKash/Nagad, built for semester final project.

---

## 🚀 Features

- **Two Account Types**: Personal and Agent
- **Email Verification** with 6-digit OTP (returned in API response for demo)
- **5-Digit PIN** authentication — no password needed
- **Send Money** — free P2P transfers
- **Cash Out** — withdraw via agents (1.5% fee)
- **Cash In** — agents add money to user accounts
- **Savings** — 10% annual interest, calculated daily
- **Transaction History** with filtering
- **JWT-based** authentication (30-day tokens)
- **Stunning dark UI** — mobile-first design
- **Donation for Gaza** — all users can donate to the Gaza
- **Pay Education Fee** — easy solution

---

## 🎓 Demo Accounts (Pre-seeded)

| Name | Email | PIN | Type | Balance |
|---|---|---|---|---|
| Alice Rahman | alice@demo.com | 11111 | Personal | ৳15,000 |
| Bob Hassan | bob@demo.com | 22222 | Personal | ৳8,500 |
| Carol Akter | carol@demo.com | 33333 | Personal | ৳12,000 |
| David Khan | david@demo.com | 55555 | Personal | ৳6,000 |
| QuickCash Agent | agent@demo.com | 44444 | Agent | ৳100,000 |
| EasyPay Agent | agent2@demo.com | 66666 | Agent | ৳75,000 |

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Routing | React Router v6 |
| Styling | Custom CSS (no Tailwind) |
| Animations | CSS Animations |
| HTTP Client | Axios |
| Notifications | React Hot Toast |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Dev Tool | Nodemon |

---

## 📁 Project Structure

```
clementine/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema with PIN hashing & savings interest
│   │   └── Transaction.js   # Transaction schema with auto-generated IDs
│   ├── routes/
│   │   ├── auth.js          # Register, verify email, login, change PIN
│   │   ├── transactions.js  # Send money, cash out, cash in, history
│   │   ├── savings.js       # Deposit, withdraw, get savings info
│   │   └── users.js         # Search user, get agents
│   ├── middleware/
│   │   └── auth.js          # JWT protect middleware
│   ├── server.js            # Express app entry point
│   ├── seed.js              # Database seeder (demo accounts)
│   └── .env                 # Environment variables
│
└── frontend/
    └── src/
        ├── api/index.js     # Axios API client
        ├── context/         # React Auth context
        ├── components/      # PinInput, BottomNav
        └── pages/
            ├── Landing.jsx  # Hero landing page
            ├── Register.jsx # 2-step registration
            ├── VerifyEmail  # OTP verification
            ├── Login.jsx    # Email + PIN login
            ├── Dashboard    # Main home screen
            ├── SendMoney    # 4-step send flow
            ├── CashOut      # 3-step cash out flow
            ├── CashIn       # Agent cash in flow
            ├── Savings      # Savings management
            ├── History      # Transaction history
            └── Profile      # Account & PIN change
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone & Setup Backend

```bash
cd clementine/backend
npm install

# Edit .env with your MongoDB URI
# MONGO_URI=mongodb://localhost:27017/clementine
# JWT_SECRET=your_secret_here

# Seed demo accounts
npm run seed

# Start backend (development)
npm run dev
# Backend runs on http://localhost:5000
```

### 2. Setup Frontend

```bash
cd clementine/frontend
npm install

# Start frontend
npm run dev
# Frontend runs on http://localhost:3000
```

### 3. Open App
Visit **http://localhost:3000** in your browser.

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/verify-email` | Verify OTP |
| POST | `/api/auth/resend-otp` | Resend OTP |
| POST | `/api/auth/login` | Login with email + PIN |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/change-pin` | Change PIN |

### Transactions
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/transactions/send-money` | Send money to user |
| POST | `/api/transactions/cash-out` | Cash out via agent |
| POST | `/api/transactions/cash-in` | Agent cash in for user |
| GET | `/api/transactions/history` | Get transaction history |

### Savings
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/savings` | Get savings info + interest |
| POST | `/api/savings/deposit` | Deposit to savings |
| POST | `/api/savings/withdraw` | Withdraw from savings |

### Users
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users/search?email=` | Find user by email |
| GET | `/api/users/agents` | List all agents |

---

## 💡 Business Logic

- **Send Money**: Free transfer between personal accounts
- **Cash Out Fee**: 1.5% of amount (agent earns 50% of fee)
- **Savings Interest**: 10% per annum, calculated daily
- **New Personal Accounts**: Start with ৳1,000 welcome bonus
- **New Agent Accounts**: Start with ৳50,000 float
- **PIN**: Stored as bcrypt hash, never returned in API

---

## 🔒 Security Features

- PIN hashed with bcrypt (10 rounds)
- JWT tokens expire in 30 days
- All routes (except auth) require Authorization header
- Email must be verified before login
- PIN required for all financial transactions

---

## 🎨 Design System

- **Font**: Sora (headings) + Plus Jakarta Sans (body)
- **Colors**: Deep navy `#070B14` + Clementine orange `#FF7A2F` + Teal `#00D4AA`
- **Style**: Dark luxury fintech with glassmorphism cards
- **Layout**: Mobile-first (max 430px), responsive

---

*Built with ❤️ for Semester Final Project*
