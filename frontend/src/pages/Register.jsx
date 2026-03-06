import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { register } from '../api';
import PinInput from '../components/PinInput';

const Register = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', pin: '', confirmPin: '', accountType: 'personal'
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleNext = () => {
    if (!form.name.trim()) return toast.error('Name is required');
    if (!form.email.includes('@')) return toast.error('Enter a valid email');
    if (!form.phone || form.phone.length < 10) return toast.error('Enter a valid phone number');
    setStep(2);
  };

  const handleSubmit = async () => {
    if (form.pin.length !== 5) return toast.error('PIN must be exactly 5 digits');
    if (form.pin !== form.confirmPin) return toast.error('PINs do not match');
    setLoading(true);
    try {
      const res = await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        pin: form.pin,
        accountType: form.accountType
      });
      toast.success('Registration successful! Check your email for OTP.');
      navigate('/verify-email', {
        state: { email: form.email, otp: res.data.otp }
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button className="back-btn" onClick={() => step === 1 ? navigate('/') : setStep(1)}>←</button>
        <div className="logo">
          <div className="logo-icon">🍊</div>
          <span className="logo-text">ClemenTine</span>
        </div>
      </div>

      {/* Progress */}
      <div style={{ padding: '0 20px 20px', display: 'flex', gap: '8px' }}>
        {[1, 2].map((s) => (
          <div key={s} style={{
            flex: 1, height: '4px', borderRadius: '2px',
            background: s <= step ? 'var(--orange)' : 'var(--border)',
            transition: 'background 0.3s'
          }} />
        ))}
      </div>

      <div className="page" style={{ paddingBottom: '40px' }}>
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeInUp 0.4s ease' }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: '800', marginBottom: '6px' }}>
                Create Account
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Join ClemenTine — your money, elevated
              </p>
            </div>

            {/* Account type */}
            <div className="input-group">
              <label className="input-label">Account Type</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {['personal', 'agent'].map((type) => (
                  <button
                    key={type}
                    onClick={() => setForm({ ...form, accountType: type })}
                    style={{
                      padding: '16px',
                      background: form.accountType === type ? 'rgba(255,122,47,0.15)' : 'var(--bg-card)',
                      border: `1.5px solid ${form.accountType === type ? 'var(--orange)' : 'var(--border)'}`,
                      borderRadius: 'var(--radius-md)',
                      color: form.accountType === type ? 'var(--orange)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.2s'
                    }}
                  >
                    <span style={{ fontSize: '1.5rem' }}>{type === 'personal' ? '👤' : '🏪'}</span>
                    <span style={{ fontWeight: 700, fontSize: '0.85rem', textTransform: 'capitalize' }}>{type}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Full Name</label>
              <input
                className="input-field"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Alice Rahman"
                autoComplete="name"
              />
            </div>

            <div className="input-group">
              <label className="input-label">Email Address</label>
              <input
                className="input-field"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>

            <div className="input-group">
              <label className="input-label">Phone Number</label>
              <input
                className="input-field"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="01XXXXXXXXX"
                autoComplete="tel"
              />
            </div>

            <button className="btn btn-primary" onClick={handleNext} style={{ marginTop: '4px' }}>
              Continue →
            </button>

            <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: 'var(--orange)', fontWeight: 600, textDecoration: 'none' }}>
                Sign In
              </Link>
            </p>
          </div>
        )}

        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeInUp 0.4s ease', alignItems: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: '800', marginBottom: '6px' }}>
                Set Your PIN
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Choose a secure 5-digit PIN to protect your account
              </p>
            </div>

            <div style={{ width: '100%', background: 'rgba(255,122,47,0.06)', border: '1px solid rgba(255,122,47,0.15)', borderRadius: 'var(--radius-md)', padding: '16px', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
              <strong style={{ color: 'var(--orange)' }}>🔒 Security Tips:</strong>
              <ul style={{ marginTop: '6px', paddingLeft: '16px', listStyle: 'disc' }}>
                <li>Don't use obvious patterns (12345)</li>
                <li>Never share your PIN with anyone</li>
                <li>ClemenTine will never ask for your PIN</li>
              </ul>
            </div>

            <PinInput
              label="Create 5-Digit PIN"
              value={form.pin}
              onChange={(val) => setForm({ ...form, pin: val })}
              autoFocus
            />

            <PinInput
              label="Confirm PIN"
              value={form.confirmPin}
              onChange={(val) => setForm({ ...form, confirmPin: val })}
            />

            <button
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={loading || form.pin.length !== 5 || form.confirmPin.length !== 5}
              style={{ width: '100%' }}
            >
              {loading ? <><div className="spinner" />Creating Account...</> : 'Create Account 🎉'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Register;
