import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { login } from '../api';
import { useAuth } from '../context/AuthContext';
import PinInput from '../components/PinInput';

const Login = () => {
  const navigate = useNavigate();
  const { loginUser } = useAuth();
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDemoAccounts, setShowDemoAccounts] = useState(false);

  const demoAccounts = [
    { name: 'Alice Rahman', email: 'alice@demo.com', pin: '11111', type: 'personal', balance: '৳15,000' },
    { name: 'Bob Hassan', email: 'bob@demo.com', pin: '22222', type: 'personal', balance: '৳8,500' },
    { name: 'Carol Akter', email: 'carol@demo.com', pin: '33333', type: 'personal', balance: '৳12,000' },
    { name: 'QuickCash Agent', email: 'agent@demo.com', pin: '44444', type: 'agent', balance: '৳100,000' },
    { name: 'David Khan', email: 'david@demo.com', pin: '55555', type: 'personal', balance: '৳6,000' },
  ];

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!email.includes('@')) return toast.error('Enter a valid email');
    if (pin.length !== 5) return toast.error('Enter your 5-digit PIN');
    setLoading(true);
    try {
      const res = await login({ email, pin });
      loginUser(res.data.token, res.data.user);
      toast.success(`Welcome back, ${res.data.user.name.split(' ')[0]}! 🍊`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (acc) => {
    setEmail(acc.email);
    setPin(acc.pin);
    setShowDemoAccounts(false);
  };

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
      {/* BG orb */}
      <div style={{
        position: 'absolute', top: '-60px', right: '-40px',
        width: '200px', height: '200px',
        background: 'radial-gradient(circle, rgba(255,122,47,0.15) 0%, transparent 70%)',
        borderRadius: '50%', pointerEvents: 'none'
      }} />

      <div style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button className="back-btn" onClick={() => navigate('/')}>←</button>
        <div className="logo">
          <div className="logo-icon">🍊</div>
          <span className="logo-text">ClemenTine</span>
        </div>
      </div>

      <div className="page" style={{ justifyContent: 'center', paddingBottom: '40px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeInUp 0.4s ease' }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: '800', marginBottom: '6px' }}>
              Welcome Back 👋
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Sign in to your ClemenTine account
            </p>
          </div>

          <div className="input-group">
            <label className="input-label">Email Address</label>
            <input
              className="input-field"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <PinInput
              label="5-Digit PIN"
              value={pin}
              onChange={setPin}
            />
          </div>

          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={loading}
            style={{ marginTop: '4px' }}
          >
            {loading ? <><div className="spinner" />Signing In...</> : 'Sign In →'}
          </button>

          <div className="divider">or</div>

          {/* Demo accounts */}
          <div>
            <button
              onClick={() => setShowDemoAccounts(!showDemoAccounts)}
              style={{
                width: '100%',
                background: 'rgba(255,179,71,0.08)',
                border: '1px dashed rgba(255,179,71,0.35)',
                borderRadius: 'var(--radius-md)',
                padding: '14px',
                color: 'var(--amber)',
                fontFamily: 'var(--font-body)',
                fontWeight: 600,
                fontSize: '0.88rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              🎓 Use Demo Account {showDemoAccounts ? '▲' : '▼'}
            </button>

            {showDemoAccounts && (
              <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px', animation: 'fadeInUp 0.3s ease' }}>
                {demoAccounts.map((acc) => (
                  <button
                    key={acc.email}
                    onClick={() => fillDemo(acc)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px 14px',
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s',
                      color: 'var(--text-primary)',
                      fontFamily: 'var(--font-body)'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--orange)'}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
                  >
                    <span style={{ fontSize: '1.3rem' }}>{acc.type === 'agent' ? '🏪' : '👤'}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{acc.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{acc.email} · PIN: {acc.pin}</div>
                    </div>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.82rem', color: 'var(--orange)' }}>{acc.balance}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            New to ClemenTine?{' '}
            <Link to="/register" style={{ color: 'var(--orange)', fontWeight: 600, textDecoration: 'none' }}>
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
