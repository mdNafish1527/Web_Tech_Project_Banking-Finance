import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { cashOut, getAgents } from '../api';
import { useAuth } from '../context/AuthContext';
import PinInput from '../components/PinInput';

const fmt = (n) => new Intl.NumberFormat('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

const CashOut = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [step, setStep] = useState(1);
  const [agentEmail, setAgentEmail] = useState('');
  const [agents, setAgents] = useState([]);
  const [amount, setAmount] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    getAgents().then((res) => setAgents(res.data)).catch(() => {});
  }, []);

  const fee = amount ? parseFloat((parseFloat(amount) * 0.015).toFixed(2)) : 0;
  const total = amount ? parseFloat(amount) + fee : 0;

  const handleConfirm = () => {
    if (!agentEmail) return toast.error('Select an agent');
    const amt = parseFloat(amount);
    if (!amt || amt < 50) return toast.error('Minimum cash out is ৳50');
    if (total > user.balance) return toast.error('Insufficient balance');
    setStep(2);
  };

  const handleCashOut = async () => {
    if (pin.length !== 5) return toast.error('Enter your 5-digit PIN');
    setLoading(true);
    try {
      const res = await cashOut({ agentEmail, amount: parseFloat(amount), pin });
      updateUser({ balance: res.data.transaction.newBalance });
      setResult(res.data.transaction);
      setStep(3);
      toast.success('Cash out successful! 💵');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cash out failed');
    } finally {
      setLoading(false);
    }
  };

  const quickAmounts = [500, 1000, 2000, 5000, 10000];

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <div className="topbar">
        <button className="back-btn" onClick={() => step > 1 && step < 3 ? setStep(step - 1) : navigate('/dashboard')}>←</button>
        <span className="page-title">Cash Out</span>
      </div>

      {step < 3 && (
        <div style={{ padding: '12px 20px', display: 'flex', gap: '6px' }}>
          {[1,2].map((s) => (
            <div key={s} style={{ flex: 1, height: '3px', borderRadius: '2px', background: s <= step ? 'var(--orange)' : 'var(--border)', transition: 'background 0.3s' }} />
          ))}
        </div>
      )}

      <div className="page" style={{ justifyContent: step === 3 ? 'center' : 'flex-start' }}>
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeInUp 0.4s ease' }}>
            <div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: '800', marginBottom: '4px' }}>Cash Out</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Withdraw cash via an agent. Fee: 1.5%</p>
            </div>

            {/* Fee info */}
            <div style={{ background: 'rgba(255,179,71,0.08)', border: '1px solid rgba(255,179,71,0.2)', borderRadius: 'var(--radius-md)', padding: '14px 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Cash Out Fee</span>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--amber)' }}>1.5%</span>
              </div>
              {amount && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid rgba(255,179,71,0.15)' }}>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Total deduction</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--orange)' }}>৳{fmt(total)}</span>
                </div>
              )}
            </div>

            {/* Agent selection */}
            <div className="input-group">
              <label className="input-label">Select Agent</label>
              {agents.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {agents.map((agent) => (
                    <button key={agent.email} onClick={() => setAgentEmail(agent.email)} style={{
                      display: 'flex', alignItems: 'center', gap: '12px', padding: '14px',
                      background: agentEmail === agent.email ? 'rgba(255,122,47,0.12)' : 'var(--bg-card)',
                      border: `1.5px solid ${agentEmail === agent.email ? 'var(--orange)' : 'var(--border)'}`,
                      borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'all 0.2s',
                      textAlign: 'left', color: 'var(--text-primary)', fontFamily: 'var(--font-body)'
                    }}>
                      <span style={{ fontSize: '1.5rem' }}>🏪</span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{agent.name}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{agent.email}</div>
                      </div>
                      {agentEmail === agent.email && <span style={{ marginLeft: 'auto', color: 'var(--orange)' }}>✓</span>}
                    </button>
                  ))}
                </div>
              ) : (
                <input className="input-field" type="email" value={agentEmail} onChange={(e) => setAgentEmail(e.target.value)} placeholder="agent@example.com" />
              )}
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
                />
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Available: <strong style={{ color: 'var(--orange)' }}>৳{fmt(user.balance)}</strong>
              </p>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {quickAmounts.map((a) => (
                <button key={a} onClick={() => setAmount(String(a))} style={{
                  padding: '7px 14px', background: amount === String(a) ? 'rgba(255,122,47,0.15)' : 'var(--bg-card)',
                  border: `1px solid ${amount === String(a) ? 'var(--orange)' : 'var(--border)'}`,
                  borderRadius: '100px', cursor: 'pointer', fontFamily: 'var(--font-display)', fontWeight: 700,
                  fontSize: '0.8rem', color: amount === String(a) ? 'var(--orange)' : 'var(--text-secondary)', transition: 'all 0.2s'
                }}>৳{a.toLocaleString()}</button>
              ))}
            </div>

            <button className="btn btn-primary" onClick={handleConfirm} disabled={!agentEmail || !amount}>
              Review Cash Out →
            </button>
          </div>
        )}

        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeInUp 0.4s ease' }}>
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: '800', marginBottom: '4px' }}>Confirm Cash Out</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Enter PIN to complete</p>
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: '800', background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  ৳{fmt(parseFloat(amount))}
                </div>
              </div>
              {[
                { label: 'Agent', value: agentEmail },
                { label: 'Cash Out Amount', value: `৳${fmt(parseFloat(amount))}` },
                { label: 'Fee (1.5%)', value: `৳${fmt(fee)}` },
                { label: 'Total Deduction', value: `৳${fmt(total)}` },
              ].map((row) => (
                <div key={row.label} className="stat-row">
                  <span className="stat-label">{row.label}</span>
                  <span className="stat-value" style={{ fontSize: '0.82rem' }}>{row.value}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <PinInput label="Enter Your PIN to Confirm" value={pin} onChange={setPin} autoFocus />
            </div>

            <button className="btn btn-primary" onClick={handleCashOut} disabled={loading || pin.length !== 5}>
              {loading ? <><div className="spinner" />Processing...</> : '🔐 Confirm Cash Out'}
            </button>
          </div>
        )}

        {step === 3 && result && (
          <div className="success-screen" style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div className="success-icon" style={{ animation: 'float 2s ease-in-out infinite' }}>💵</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: '800' }}>Cash Out Done!</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              ৳{fmt(result.amount)} cashed out via <strong style={{ color: 'var(--teal)' }}>{result.agent?.name}</strong>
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
              <button className="btn btn-secondary" onClick={() => { setStep(1); setAmount(''); setPin(''); setResult(null); }}>Cash Out Again</button>
              <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>Done</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CashOut;
