import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { cashIn, searchUser } from '../api';
import { useAuth } from '../context/AuthContext';
import PinInput from '../components/PinInput';

const fmt = (n) => new Intl.NumberFormat('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

const CashIn = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [step, setStep] = useState(1);
  const [userEmail, setUserEmail] = useState('');
  const [targetUser, setTargetUser] = useState(null);
  const [amount, setAmount] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState(null);

  // Only agents can cash in
  if (user?.accountType !== 'agent') {
    return (
      <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', padding: '20px' }}>
        <div style={{ fontSize: '3rem' }}>🚫</div>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: '800', textAlign: 'center' }}>Agent Access Only</h3>
        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', fontSize: '0.88rem' }}>Cash In is available only for agent accounts.</p>
        <button className="btn btn-primary" style={{ maxWidth: '200px' }} onClick={() => navigate('/dashboard')}>Go Back</button>
      </div>
    );
  }

  const handleSearch = async () => {
    if (!userEmail.includes('@')) return toast.error('Enter a valid email');
    setSearching(true);
    try {
      const res = await searchUser(userEmail);
      setTargetUser(res.data);
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'User not found');
    } finally {
      setSearching(false);
    }
  };

  const handleConfirm = () => {
    const amt = parseFloat(amount);
    if (!amt || amt < 50) return toast.error('Minimum cash in is ৳50');
    if (amt > user.balance) return toast.error('Insufficient agent balance');
    setStep(3);
  };

  const handleCashIn = async () => {
    if (pin.length !== 5) return toast.error('Enter your 5-digit PIN');
    setLoading(true);
    try {
      const res = await cashIn({ userEmail: targetUser.email, amount: parseFloat(amount), pin });
      updateUser({ balance: res.data.transaction.newAgentBalance });
      setResult(res.data.transaction);
      setStep(4);
      toast.success('Cash in successful!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cash in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <div className="topbar">
        <button className="back-btn" onClick={() => step > 1 && step < 4 ? setStep(step - 1) : navigate('/dashboard')}>←</button>
        <span className="page-title">Cash In</span>
        <span className="badge badge-agent" style={{ marginLeft: 'auto' }}>Agent</span>
      </div>

      {step < 4 && (
        <div style={{ padding: '12px 20px', display: 'flex', gap: '6px' }}>
          {[1,2,3].map((s) => (
            <div key={s} style={{ flex: 1, height: '3px', borderRadius: '2px', background: s <= step ? 'var(--orange)' : 'var(--border)', transition: 'background 0.3s' }} />
          ))}
        </div>
      )}

      <div className="page" style={{ justifyContent: step === 4 ? 'center' : 'flex-start' }}>
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeInUp 0.4s ease' }}>
            <div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: '800', marginBottom: '4px' }}>Cash In for User</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Add money to a user's account</p>
            </div>

            <div style={{ background: 'rgba(0,212,170,0.08)', border: '1px solid rgba(0,212,170,0.2)', borderRadius: 'var(--radius-md)', padding: '14px' }}>
              <p style={{ fontSize: '0.82rem', color: 'var(--teal)' }}>
                <strong>Agent Balance:</strong> ৳{fmt(user.balance)}
              </p>
            </div>

            <div className="input-group">
              <label className="input-label">User Email</label>
              <input
                className="input-field"
                type="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                placeholder="user@example.com"
                autoFocus
              />
            </div>

            <div>
              <p className="section-title">Quick Picks</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {['alice@demo.com', 'bob@demo.com', 'carol@demo.com'].map((e) => (
                  <button key={e} onClick={() => setUserEmail(e)} style={{
                    padding: '12px 14px', background: 'var(--bg-card)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)', cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-body)',
                    color: 'var(--text-secondary)', fontSize: '0.88rem', transition: 'all 0.2s'
                  }}>
                    👤 {e}
                  </button>
                ))}
              </div>
            </div>

            <button className="btn btn-primary" onClick={handleSearch} disabled={searching}>
              {searching ? <><div className="spinner" />Searching...</> : 'Find User →'}
            </button>
          </div>
        )}

        {step === 2 && targetUser && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeInUp 0.4s ease' }}>
            <div style={{
              background: 'var(--teal-dim)', border: '1px solid rgba(0,212,170,0.2)',
              borderRadius: 'var(--radius-md)', padding: '16px',
              display: 'flex', alignItems: 'center', gap: '12px'
            }}>
              <div style={{ width: '44px', height: '44px', background: 'var(--teal)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', color: '#0A0F1E' }}>
                {targetUser.name.charAt(0)}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{targetUser.name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{targetUser.email}</div>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Amount (BDT)</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--orange)', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem' }}>৳</span>
                <input
                  className="input-field"
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  min="50"
                  style={{ paddingLeft: '32px', fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: '700' }}
                  autoFocus
                />
              </div>
            </div>

            <button className="btn btn-primary" onClick={handleConfirm} disabled={!amount}>
              Review Cash In →
            </button>
          </div>
        )}

        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeInUp 0.4s ease' }}>
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: '800' }}>Confirm Cash In</h3>
            </div>
            <div className="card">
              {[
                { label: 'To User', value: `${targetUser?.name} (${targetUser?.email})` },
                { label: 'Amount', value: `৳${fmt(parseFloat(amount))}` },
                { label: 'Fee', value: '৳0.00' },
              ].map((row) => (
                <div key={row.label} className="stat-row">
                  <span className="stat-label">{row.label}</span>
                  <span className="stat-value" style={{ fontSize: '0.82rem' }}>{row.value}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <PinInput label="Agent PIN" value={pin} onChange={setPin} autoFocus />
            </div>
            <button className="btn btn-primary" onClick={handleCashIn} disabled={loading || pin.length !== 5}>
              {loading ? <><div className="spinner" />Processing...</> : '🔐 Confirm Cash In'}
            </button>
          </div>
        )}

        {step === 4 && result && (
          <div className="success-screen" style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div className="success-icon" style={{ animation: 'float 2s ease-in-out infinite' }}>✅</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: '800' }}>Cash In Complete!</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              ৳{fmt(result.amount)} added to <strong style={{ color: 'var(--teal)' }}>{result.user?.name}</strong>
            </p>
            <div className="card" style={{ width: '100%' }}>
              {[
                { label: 'Transaction ID', value: result.transactionId },
                { label: 'Amount', value: `৳${fmt(result.amount)}` },
                { label: 'Agent Balance', value: `৳${fmt(result.newAgentBalance)}` },
              ].map((row) => (
                <div key={row.label} className="stat-row">
                  <span className="stat-label">{row.label}</span>
                  <span className="stat-value" style={{ fontSize: '0.82rem' }}>{row.value}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '12px', width: '100%' }}>
              <button className="btn btn-secondary" onClick={() => { setStep(1); setTargetUser(null); setAmount(''); setPin(''); setResult(null); }}>Another</button>
              <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>Done</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CashIn;
