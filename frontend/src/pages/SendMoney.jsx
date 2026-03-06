import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { sendMoney, searchUser } from '../api';
import { useAuth } from '../context/AuthContext';
import PinInput from '../components/PinInput';

const fmt = (n) => new Intl.NumberFormat('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

const SendMoney = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [step, setStep] = useState(1);
  const [receiverEmail, setReceiverEmail] = useState('');
  const [receiver, setReceiver] = useState(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState(null);

  const handleSearch = async () => {
    if (!receiverEmail.includes('@')) return toast.error('Enter a valid email');
    if (receiverEmail.toLowerCase() === user.email.toLowerCase()) return toast.error("Can't send to yourself");
    setSearching(true);
    try {
      const res = await searchUser(receiverEmail);
      setReceiver(res.data);
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'User not found');
    } finally {
      setSearching(false);
    }
  };

  const handleConfirm = () => {
    const amt = parseFloat(amount);
    if (!amt || amt < 1) return toast.error('Enter a valid amount (min ৳1)');
    if (amt > user.balance) return toast.error('Insufficient balance');
    setStep(3);
  };

  const handleSend = async () => {
    if (pin.length !== 5) return toast.error('Enter your 5-digit PIN');
    setLoading(true);
    try {
      const res = await sendMoney({ receiverEmail: receiver.email, amount: parseFloat(amount), pin, note });
      updateUser({ balance: res.data.transaction.newBalance });
      setResult(res.data.transaction);
      setStep(4);
      toast.success('Money sent successfully! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Transaction failed');
    } finally {
      setLoading(false);
    }
  };

  const quickAmounts = [100, 500, 1000, 2000, 5000];

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <div className="topbar">
        <button className="back-btn" onClick={() => step > 1 && step < 4 ? setStep(step - 1) : navigate('/dashboard')}>←</button>
        <span className="page-title">Send Money</span>
      </div>

      {/* Progress */}
      {step < 4 && (
        <div style={{ padding: '12px 20px', display: 'flex', gap: '6px' }}>
          {[1,2,3].map((s) => (
            <div key={s} style={{ flex: 1, height: '3px', borderRadius: '2px', background: s <= step ? 'var(--orange)' : 'var(--border)', transition: 'background 0.3s' }} />
          ))}
        </div>
      )}

      <div className="page" style={{ justifyContent: step === 4 ? 'center' : 'flex-start' }}>
        {/* Step 1: Find receiver */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeInUp 0.4s ease' }}>
            <div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: '800', marginBottom: '4px' }}>Send to</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Enter recipient's email address</p>
            </div>

            <div className="input-group">
              <label className="input-label">Recipient Email</label>
              <input
                className="input-field"
                type="email"
                value={receiverEmail}
                onChange={(e) => setReceiverEmail(e.target.value)}
                placeholder="recipient@example.com"
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                autoFocus
              />
            </div>

            {/* Quick picks */}
            <div>
              <p className="section-title">Suggested</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {['bob@demo.com', 'carol@demo.com', 'david@demo.com'].map((e) => (
                  <button key={e} onClick={() => setReceiverEmail(e)} style={{
                    padding: '12px 14px', background: 'var(--bg-card)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)', cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-body)',
                    color: 'var(--text-secondary)', fontSize: '0.88rem', transition: 'all 0.2s'
                  }}
                  onMouseEnter={(el) => el.currentTarget.style.borderColor = 'var(--orange)'}
                  onMouseLeave={(el) => el.currentTarget.style.borderColor = 'var(--border)'}
                  >
                    👤 {e}
                  </button>
                ))}
              </div>
            </div>

            <button className="btn btn-primary" onClick={handleSearch} disabled={searching}>
              {searching ? <><div className="spinner" />Searching...</> : 'Find Recipient →'}
            </button>
          </div>
        )}

        {/* Step 2: Enter amount */}
        {step === 2 && receiver && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeInUp 0.4s ease' }}>
            {/* Receiver card */}
            <div style={{
              background: 'var(--teal-dim)', border: '1px solid rgba(0,212,170,0.2)',
              borderRadius: 'var(--radius-md)', padding: '16px',
              display: 'flex', alignItems: 'center', gap: '12px'
            }}>
              <div style={{ width: '44px', height: '44px', background: 'var(--teal)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', color: '#0A0F1E' }}>
                {receiver.name.charAt(0)}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{receiver.name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{receiver.email}</div>
              </div>
              <span className={`badge ${receiver.accountType === 'agent' ? 'badge-agent' : 'badge-personal'}`} style={{ marginLeft: 'auto' }}>
                {receiver.accountType}
              </span>
            </div>

            {/* Amount */}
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
                  min="1"
                  style={{ paddingLeft: '32px', fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: '700' }}
                  autoFocus
                />
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Available: <strong style={{ color: 'var(--orange)' }}>৳{fmt(user.balance)}</strong>
              </p>
            </div>

            {/* Quick amounts */}
            <div>
              <p className="section-title">Quick Amounts</p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {quickAmounts.map((a) => (
                  <button key={a} onClick={() => setAmount(String(a))} style={{
                    padding: '8px 16px', background: amount === String(a) ? 'rgba(255,122,47,0.15)' : 'var(--bg-card)',
                    border: `1px solid ${amount === String(a) ? 'var(--orange)' : 'var(--border)'}`,
                    borderRadius: '100px', cursor: 'pointer', fontFamily: 'var(--font-display)', fontWeight: 700,
                    fontSize: '0.82rem', color: amount === String(a) ? 'var(--orange)' : 'var(--text-secondary)', transition: 'all 0.2s'
                  }}>
                    ৳{a}
                  </button>
                ))}
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Note (Optional)</label>
              <input className="input-field" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Rent, Dinner split..." />
            </div>

            <button className="btn btn-primary" onClick={handleConfirm} disabled={!amount || parseFloat(amount) < 1}>
              Review Transfer →
            </button>
          </div>
        )}

        {/* Step 3: Confirm with PIN */}
        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeInUp 0.4s ease' }}>
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: '800', marginBottom: '4px' }}>Confirm Transfer</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Review details and enter PIN</p>
            </div>

            {/* Summary */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.2rem', fontWeight: '800', background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  ৳{fmt(parseFloat(amount))}
                </div>
              </div>
              {[
                { label: 'To', value: `${receiver?.name} (${receiver?.email})` },
                { label: 'Amount', value: `৳${fmt(parseFloat(amount))}` },
                { label: 'Fee', value: '৳0.00 (Free)' },
                { label: 'Total', value: `৳${fmt(parseFloat(amount))}` },
                ...(note ? [{ label: 'Note', value: note }] : [])
              ].map((row) => (
                <div key={row.label} className="stat-row">
                  <span className="stat-label">{row.label}</span>
                  <span className="stat-value" style={{ maxWidth: '200px', textAlign: 'right', fontSize: '0.82rem' }}>{row.value}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <PinInput label="Enter Your PIN to Confirm" value={pin} onChange={setPin} autoFocus />
            </div>

            <button className="btn btn-primary" onClick={handleSend} disabled={loading || pin.length !== 5}>
              {loading ? <><div className="spinner" />Processing...</> : '🔐 Confirm & Send'}
            </button>
          </div>
        )}

        {/* Step 4: Success */}
        {step === 4 && result && (
          <div className="success-screen" style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div className="success-icon" style={{ animation: 'float 2s ease-in-out infinite' }}>✅</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: '800' }}>Sent!</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              ৳{fmt(result.amount)} sent to <strong style={{ color: 'var(--teal)' }}>{result.receiver?.name}</strong>
            </p>

            <div className="card" style={{ width: '100%', marginTop: '8px' }}>
              {[
                { label: 'Transaction ID', value: result.transactionId },
                { label: 'Amount', value: `৳${fmt(result.amount)}` },
                { label: 'Fee', value: `৳${fmt(result.fee)}` },
                { label: 'New Balance', value: `৳${fmt(result.newBalance)}` },
              ].map((row) => (
                <div key={row.label} className="stat-row">
                  <span className="stat-label">{row.label}</span>
                  <span className="stat-value" style={{ fontFamily: row.label === 'Transaction ID' ? 'monospace' : 'var(--font-display)', fontSize: '0.82rem' }}>{row.value}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '12px', width: '100%' }}>
              <button className="btn btn-secondary" onClick={() => { setStep(1); setReceiver(null); setAmount(''); setPin(''); setNote(''); setResult(null); }}>
                Send Again
              </button>
              <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SendMoney;
