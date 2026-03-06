import React, { useState, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { verifyEmail, resendOtp } from '../api';
import { useAuth } from '../context/AuthContext';

const VerifyEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginUser } = useAuth();

  const email = location.state?.email || '';
  const demoOtp = location.state?.otp || '';

  const [otp, setOtp] = useState(demoOtp ? demoOtp.split('') : Array(6).fill(''));
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const inputs = useRef([]);

  const handleChange = (e, idx) => {
    const val = e.target.value.replace(/\D/g, '').slice(-1);
    const newOtp = [...otp];
    newOtp[idx] = val;
    setOtp(newOtp);
    if (val && idx < 5) inputs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
      const newOtp = [...otp];
      newOtp[idx - 1] = '';
      setOtp(newOtp);
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted) {
      setOtp(pasted.padEnd(6, '').split(''));
      inputs.current[Math.min(pasted.length, 5)]?.focus();
    }
    e.preventDefault();
  };

  const handleVerify = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) return toast.error('Enter the 6-digit OTP');
    setLoading(true);
    try {
      const res = await verifyEmail({ email, otp: otpCode });
      loginUser(res.data.token, res.data.user);
      toast.success('Email verified! Welcome to ClemenTine 🍊');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const res = await resendOtp({ email });
      setOtp(res.data.otp ? res.data.otp.split('') : Array(6).fill(''));
      toast.success('New OTP sent!');
    } catch (err) {
      toast.error('Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button className="back-btn" onClick={() => navigate('/register')}>←</button>
        <div className="logo">
          <div className="logo-icon">🍊</div>
          <span className="logo-text">ClemenTine</span>
        </div>
      </div>

      <div className="page" style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: '40px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', alignItems: 'center', animation: 'fadeInUp 0.4s ease', width: '100%', maxWidth: '340px' }}>
          {/* Icon */}
          <div style={{
            width: '80px', height: '80px',
            background: 'rgba(255,179,71,0.15)',
            border: '2px solid rgba(255,179,71,0.3)',
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '2rem'
          }}>
            📧
          </div>

          <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: '800', marginBottom: '10px' }}>
              Check Your Email
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6' }}>
              We sent a 6-digit verification code to<br />
              <strong style={{ color: 'var(--orange)' }}>{email}</strong>
            </p>
          </div>

          {/* Demo OTP hint */}
          {demoOtp && (
            <div style={{
              background: 'rgba(0,212,170,0.08)',
              border: '1px dashed rgba(0,212,170,0.3)',
              borderRadius: 'var(--radius-md)',
              padding: '12px 16px',
              width: '100%',
              textAlign: 'center',
              fontSize: '0.82rem',
              color: 'var(--teal)',
              lineHeight: '1.6'
            }}>
              <strong>🎓 Demo OTP auto-filled:</strong> <code style={{ fontFamily: 'monospace', fontSize: '1rem', letterSpacing: '0.2em', fontWeight: 700 }}>{demoOtp}</code>
            </div>
          )}

          {/* OTP inputs */}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            {Array.from({ length: 6 }).map((_, idx) => (
              <input
                key={idx}
                ref={(el) => (inputs.current[idx] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={otp[idx] || ''}
                onChange={(e) => handleChange(e, idx)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                onPaste={handlePaste}
                autoFocus={idx === 0 && !demoOtp}
                style={{
                  width: '46px',
                  height: '54px',
                  textAlign: 'center',
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.3rem',
                  fontWeight: '700',
                  background: 'var(--bg-card)',
                  border: `1.5px solid ${otp[idx] ? 'var(--orange)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  transition: 'all 0.2s',
                  boxShadow: otp[idx] ? '0 0 0 3px rgba(255,122,47,0.12)' : 'none'
                }}
              />
            ))}
          </div>

          <button
            className="btn btn-primary"
            onClick={handleVerify}
            disabled={loading || otp.join('').length !== 6}
            style={{ width: '100%' }}
          >
            {loading ? <><div className="spinner" />Verifying...</> : 'Verify Email ✓'}
          </button>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
            Didn't get the code?{' '}
            <button
              onClick={handleResend}
              disabled={resending}
              style={{ background: 'none', border: 'none', color: 'var(--orange)', cursor: 'pointer', fontWeight: 600, fontSize: 'inherit', fontFamily: 'inherit' }}
            >
              {resending ? 'Sending...' : 'Resend OTP'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
