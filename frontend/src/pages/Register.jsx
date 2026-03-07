import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import PinInput from '../components/PinInput';

export default function Register() {
  const { register, verifyEmail } = useAuth();
  const navigate = useNavigate();

  const [step, setStep]   = useState(1); // 1 = details, 2 = OTP
  const [loading, setLoading] = useState(false);

  // Step 1 fields
  const [name,        setName]        = useState('');
  const [email,       setEmail]       = useState('');
  const [pin,         setPin]         = useState('');
  const [confirmPin,  setConfirmPin]  = useState('');
  const [accountType, setAccountType] = useState('personal');

  // Step 2 fields
  const [otp,     setOtp]     = useState('');
  const [demoOtp, setDemoOtp] = useState('');  // shown for demo

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) { toast.error('Name and email required'); return; }
    if (pin.length !== 5)  { toast.error('PIN must be 5 digits'); return; }
    if (pin !== confirmPin){ toast.error('PINs do not match'); return; }

    setLoading(true);
    try {
      const data = await register({ name: name.trim(), email: email.trim().toLowerCase(), pin, accountType });
      setDemoOtp(data.otp); // Show OTP in UI (demo mode — no real email)
      toast.success('Account created! Check your OTP below.');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) { toast.error('Enter the 6-digit OTP'); return; }
    setLoading(true);
    try {
      await verifyEmail({ email: email.trim().toLowerCase(), otp });
      toast.success('Account verified! Welcome 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="logo-icon">🍊</span>
          <span className="logo-text">ClemenTine</span>
        </div>

        {step === 1 ? (
          <>
            <h1 className="auth-title">Create Account</h1>
            <p className="auth-subtitle">Join ClemenTine — takes 30 seconds</p>
            <form onSubmit={handleRegister} className="auth-form">
              <div className="form-group">
                <label>Full Name</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="John Doe" disabled={loading} />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" disabled={loading} />
              </div>
              <div className="form-group">
                <label>Account Type</label>
                <div className="account-type-toggle">
                  <button type="button"
                    className={accountType === 'personal' ? 'active' : ''}
                    onClick={() => setAccountType('personal')}>
                    👤 Personal
                  </button>
                  <button type="button"
                    className={accountType === 'agent' ? 'active' : ''}
                    onClick={() => setAccountType('agent')}>
                    🏪 Agent
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label>Set 5-Digit PIN</label>
                <PinInput value={pin} onChange={setPin} disabled={loading} />
              </div>
              <div className="form-group">
                <label>Confirm PIN</label>
                <PinInput value={confirmPin} onChange={setConfirmPin} disabled={loading} />
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? <span className="btn-loading"><span className="spinner" /> Creating…</span> : 'Create Account →'}
              </button>
            </form>
          </>
        ) : (
          <>
            <h1 className="auth-title">Verify Email</h1>
            <p className="auth-subtitle">Enter the 6-digit OTP sent to <strong>{email}</strong></p>

            {demoOtp && (
              <div className="demo-hint" style={{ fontSize: '1.1rem', textAlign: 'center' }}>
                🔑 Your OTP (demo): <strong style={{ letterSpacing: '.2em', color: '#FF7A2F' }}>{demoOtp}</strong>
              </div>
            )}

            <form onSubmit={handleVerify} className="auth-form">
              <div className="form-group">
                <label>6-Digit OTP</label>
                <input
                  value={otp}
                  onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  maxLength={6}
                  style={{ fontSize: '1.5rem', letterSpacing: '.3em', textAlign: 'center' }}
                  disabled={loading}
                />
              </div>
              <button type="submit" className="btn-primary" disabled={loading || otp.length !== 6}>
                {loading ? <span className="btn-loading"><span className="spinner" /> Verifying…</span> : 'Verify & Login →'}
              </button>
              <button type="button" className="btn-secondary" onClick={() => setStep(1)} disabled={loading}>
                ← Back
              </button>
            </form>
          </>
        )}

        {step === 1 && (
          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign In</Link>
          </p>
        )}
      </div>
    </div>
  );
}
