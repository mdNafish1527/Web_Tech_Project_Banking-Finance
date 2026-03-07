import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import PinInput from '../components/PinInput';

export default function Login() {
  const { login } = useAuth();
  const navigate   = useNavigate();

  const [email,   setEmail]   = useState('');
  const [pin,     setPin]     = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) { toast.error('Please enter your email'); return; }
    if (pin.length !== 5) { toast.error('PIN must be 5 digits'); return; }

    setLoading(true);
    try {
      await login({ email: email.trim().toLowerCase(), pin });
      toast.success('Welcome back! 🎉');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-card">
        {/* Logo */}
        <div className="auth-logo">
          <span className="logo-icon">🍊</span>
          <span className="logo-text">ClemenTine</span>
        </div>
        <h1 className="auth-title">Welcome Back</h1>
        <p className="auth-subtitle">Enter your email and 5-digit PIN to sign in</p>

        {/* Demo hint */}
        <div className="demo-hint">
          <strong>Demo:</strong> alice@demo.com · PIN: 11111
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>5-Digit PIN</label>
            <PinInput value={pin} onChange={setPin} disabled={loading} />
          </div>

          <button type="submit" className="btn-primary" disabled={loading || pin.length !== 5}>
            {loading ? (
              <span className="btn-loading"><span className="spinner" /> Signing in…</span>
            ) : (
              'Sign In →'
            )}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account?{' '}
          <Link to="/register">Create Account</Link>
        </p>
      </div>
    </div>
  );
}
