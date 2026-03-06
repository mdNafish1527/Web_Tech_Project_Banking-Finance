import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getSavings, depositSavings, withdrawSavings } from '../api';
import { useAuth } from '../context/AuthContext';
import PinInput from '../components/PinInput';

const fmt = (n) => new Intl.NumberFormat('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

const Savings = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [savingsData, setSavingsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [amount, setAmount] = useState('');
  const [pin, setPin] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchSavings();
  }, []);

  const fetchSavings = async () => {
    try {
      const res = await getSavings();
      setSavingsData(res.data);
      updateUser({ savingsBalance: res.data.savingsBalance });
    } catch (_) {}
    finally { setLoading(false); }
  };

  const handleDeposit = async () => {
    const amt = parseFloat(amount);
    if (!amt || amt < 100) return toast.error('Minimum deposit is ৳100');
    if (amt > user.balance) return toast.error('Insufficient wallet balance');
    if (pin.length !== 5) return toast.error('Enter your 5-digit PIN');
    setSubmitting(true);
    try {
      const res = await depositSavings({ amount: amt, pin });
      updateUser({ balance: res.data.balance, savingsBalance: res.data.savingsBalance });
      setSavingsData((prev) => ({ ...prev, savingsBalance: res.data.savingsBalance }));
      setAmount(''); setPin('');
      setActiveTab('overview');
      toast.success('Deposited to savings! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Deposit failed');
    } finally { setSubmitting(false); }
  };

  const handleWithdraw = async () => {
    const amt = parseFloat(amount);
    if (!amt || amt < 100) return toast.error('Minimum withdrawal is ৳100');
    if (amt > (savingsData?.savingsBalance || 0)) return toast.error('Insufficient savings balance');
    if (pin.length !== 5) return toast.error('Enter your 5-digit PIN');
    setSubmitting(true);
    try {
      const res = await withdrawSavings({ amount: amt, pin });
      updateUser({ balance: res.data.balance, savingsBalance: res.data.savingsBalance });
      setSavingsData((prev) => ({ ...prev, savingsBalance: res.data.savingsBalance }));
      setAmount(''); setPin('');
      setActiveTab('overview');
      toast.success('Withdrawn from savings!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Withdrawal failed');
    } finally { setSubmitting(false); }
  };

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <div className="topbar">
        <button className="back-btn" onClick={() => navigate('/dashboard')}>←</button>
        <span className="page-title">Savings</span>
      </div>

      <div className="page">
        {/* Savings balance card */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(0,212,170,0.2) 0%, rgba(0,150,120,0.1) 100%)',
          border: '1px solid rgba(0,212,170,0.25)',
          borderRadius: 'var(--radius-xl)',
          padding: '28px 24px',
          position: 'relative',
          overflow: 'hidden',
          animation: 'fadeInUp 0.4s ease'
        }}>
          <div style={{ position: 'absolute', top: '-50px', right: '-30px', width: '140px', height: '140px', background: 'rgba(0,212,170,0.12)', borderRadius: '50%' }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.6)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
              Savings Balance
            </p>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.4rem', fontWeight: '800', letterSpacing: '-0.02em', marginBottom: '12px' }}>
              {loading ? (
                <span style={{ color: 'var(--text-muted)' }}>Loading...</span>
              ) : (
                <span style={{ color: 'var(--teal)' }}>৳ {fmt(savingsData?.savingsBalance || 0)}</span>
              )}
            </div>
            <div style={{ display: 'flex', gap: '16px' }}>
              <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-sm)', padding: '10px 14px' }}>
                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Annual Rate</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 800, color: 'var(--teal)', marginTop: '2px' }}>10%</div>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-sm)', padding: '10px 14px' }}>
                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Monthly Earn</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 800, color: 'var(--amber)', marginTop: '2px' }}>
                  ৳{loading ? '...' : fmt(savingsData?.monthlyEarning || 0)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Interest projection */}
        {savingsData && savingsData.savingsBalance > 0 && (
          <div className="card" style={{ animation: 'fadeInUp 0.5s ease' }}>
            <p className="section-title">Interest Projection</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
              {[
                { label: '1 Month', value: savingsData.savingsBalance * 0.10 / 12 },
                { label: '6 Months', value: savingsData.savingsBalance * 0.10 / 2 },
                { label: '1 Year', value: savingsData.savingsBalance * 0.10 },
              ].map((row) => (
                <div key={row.label} className="stat-row">
                  <span className="stat-label">{row.label}</span>
                  <span className="stat-value" style={{ color: 'var(--teal)' }}>+৳{fmt(row.value)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div style={{ display: 'flex', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', padding: '4px', gap: '4px', border: '1px solid var(--border)' }}>
          {['overview', 'deposit', 'withdraw'].map((tab) => (
            <button key={tab} onClick={() => { setActiveTab(tab); setAmount(''); setPin(''); }} style={{
              flex: 1, padding: '10px 8px',
              background: activeTab === tab ? 'var(--gradient-primary)' : 'transparent',
              border: 'none', borderRadius: 'calc(var(--radius-md) - 4px)',
              color: activeTab === tab ? 'white' : 'var(--text-secondary)',
              fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: '0.8rem',
              cursor: 'pointer', transition: 'all 0.2s', textTransform: 'capitalize',
              boxShadow: activeTab === tab ? 'var(--shadow-orange)' : 'none'
            }}>
              {tab === 'deposit' ? '⬇ Deposit' : tab === 'withdraw' ? '⬆ Withdraw' : '📊 Overview'}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div style={{ animation: 'fadeInUp 0.3s ease' }}>
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🏦</div>
              <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px' }}>
                Grow Your Money
              </h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: '1.6', marginBottom: '16px' }}>
                Earn <strong style={{ color: 'var(--teal)' }}>10% annual interest</strong> on your savings. Interest is calculated daily and compounded automatically.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div style={{ background: 'rgba(0,212,170,0.08)', border: '1px solid rgba(0,212,170,0.15)', borderRadius: 'var(--radius-sm)', padding: '12px' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>Rate</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 800, color: 'var(--teal)', marginTop: '4px' }}>10% p.a.</div>
                </div>
                <div style={{ background: 'rgba(255,179,71,0.08)', border: '1px solid rgba(255,179,71,0.15)', borderRadius: 'var(--radius-sm)', padding: '12px' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>Min Deposit</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 800, color: 'var(--amber)', marginTop: '4px' }}>৳100</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {(activeTab === 'deposit' || activeTab === 'withdraw') && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', animation: 'fadeInUp 0.3s ease' }}>
            <div style={{ background: activeTab === 'deposit' ? 'rgba(0,212,170,0.08)' : 'rgba(255,122,47,0.08)', border: `1px solid ${activeTab === 'deposit' ? 'rgba(0,212,170,0.2)' : 'rgba(255,122,47,0.2)'}`, borderRadius: 'var(--radius-md)', padding: '12px 14px' }}>
              <p style={{ fontSize: '0.82rem', color: activeTab === 'deposit' ? 'var(--teal)' : 'var(--orange)' }}>
                {activeTab === 'deposit'
                  ? `Wallet: ৳${fmt(user.balance)} available`
                  : `Savings: ৳${fmt(savingsData?.savingsBalance || 0)} available`}
              </p>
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
                  min="100"
                  style={{ paddingLeft: '32px', fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: '700' }}
                  autoFocus
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {[500, 1000, 5000, 10000].map((a) => (
                <button key={a} onClick={() => setAmount(String(a))} style={{
                  padding: '7px 14px', background: amount === String(a) ? 'rgba(255,122,47,0.15)' : 'var(--bg-card)',
                  border: `1px solid ${amount === String(a) ? 'var(--orange)' : 'var(--border)'}`,
                  borderRadius: '100px', cursor: 'pointer', fontFamily: 'var(--font-display)', fontWeight: 700,
                  fontSize: '0.8rem', color: amount === String(a) ? 'var(--orange)' : 'var(--text-secondary)', transition: 'all 0.2s'
                }}>৳{a.toLocaleString()}</button>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <PinInput label="Confirm with PIN" value={pin} onChange={setPin} />
            </div>

            <button
              className="btn btn-primary"
              onClick={activeTab === 'deposit' ? handleDeposit : handleWithdraw}
              disabled={submitting || !amount || pin.length !== 5}
              style={{ background: activeTab === 'deposit' ? undefined : 'linear-gradient(135deg, #00D4AA, #00a884)' }}
            >
              {submitting ? <><div className="spinner" />Processing...</> : activeTab === 'deposit' ? '⬇ Deposit to Savings' : '⬆ Withdraw from Savings'}
            </button>
          </div>
        )}
      </div>

      <div style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: '430px', background: 'rgba(13,21,38,0.92)', backdropFilter: 'blur(24px)', borderTop: '1px solid var(--border)', display: 'flex', gap: '12px', padding: '16px 20px 24px' }}>
        <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => navigate('/dashboard')}>← Home</button>
      </div>
    </div>
  );
};

export default Savings;
