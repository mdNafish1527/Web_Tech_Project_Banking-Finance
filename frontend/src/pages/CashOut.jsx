import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import toast from 'react-hot-toast';
import PinInput from '../components/PinInput';

const fmt = (n) => '৳' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 });

export default function CashOut() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [agents,    setAgents]    = useState([]);
  const [step,      setStep]      = useState(1);
  const [loading,   setLoading]   = useState(false);
  const [agentEmail,setAgentEmail]= useState('');
  const [amount,    setAmount]    = useState('');
  const [pin,       setPin]       = useState('');
  const [result,    setResult]    = useState(null);

  useEffect(() => {
    api.get('/users/agents').then(({ data }) => setAgents(data)).catch(() => {});
  }, []);

  const fee    = amount ? Math.ceil(Number(amount) * 0.015) : 0;
  const total  = amount ? Number(amount) + fee : 0;

  const handleSubmit = async () => {
    if (!agentEmail)          { toast.error('Select or enter agent'); return; }
    if (!amount || Number(amount) <= 0) { toast.error('Enter a valid amount'); return; }
    if (pin.length !== 5)     { toast.error('Enter your PIN'); return; }

    setLoading(true);
    try {
      const { data } = await api.post('/transactions/cash-out', { agentEmail, amount: Number(amount), pin });
      await refreshUser();
      setResult(data);
      setStep(3);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cash out failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <button className="back-btn" onClick={() => step > 1 ? setStep(s => s - 1) : navigate(-1)}>←</button>
        <h2>Cash Out</h2>
      </div>

      {step !== 3 && (
        <div className="form-section">
          <div className="balance-hint">Your balance: <strong>{fmt(user?.balance)}</strong></div>

          <div className="form-group">
            <label>Select Agent</label>
            {agents.length > 0 && (
              <div className="agent-list">
                {agents.map(a => (
                  <div key={a._id}
                    className={`agent-card ${agentEmail === a.email ? 'selected' : ''}`}
                    onClick={() => setAgentEmail(a.email)}>
                    <span>🏪 {a.name}</span>
                    <span style={{ color: '#888', fontSize: '.8rem' }}>{a.email}</span>
                  </div>
                ))}
              </div>
            )}
            <input
              type="email"
              value={agentEmail}
              onChange={e => setAgentEmail(e.target.value)}
              placeholder="Or type agent email"
              style={{ marginTop: '10px' }}
            />
          </div>

          <div className="amount-chips">
            {[200, 500, 1000, 2000].map(a => (
              <button key={a} className={`chip ${amount == a ? 'active' : ''}`} onClick={() => setAmount(String(a))}>
                ৳{a}
              </button>
            ))}
          </div>

          <div className="form-group">
            <label>Amount (৳)</label>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" />
          </div>

          {amount > 0 && (
            <div className="fee-breakdown">
              <div className="fee-row"><span>Amount</span><span>{fmt(amount)}</span></div>
              <div className="fee-row"><span>Fee (1.5%)</span><span>{fmt(fee)}</span></div>
              <div className="fee-row total"><span>Total Deducted</span><span>{fmt(total)}</span></div>
            </div>
          )}

          <div className="form-group">
            <label>Your PIN</label>
            <PinInput value={pin} onChange={setPin} disabled={loading} />
          </div>

          <button className="btn-primary" onClick={handleSubmit} disabled={loading || pin.length !== 5}>
            {loading ? 'Processing…' : `Cash Out ${amount ? fmt(amount) : ''}`}
          </button>
        </div>
      )}

      {step === 3 && result && (
        <div className="success-screen">
          <div className="success-icon">✅</div>
          <h2>Cash Out Successful!</h2>
          <p>{result.message}</p>
          <p className="new-balance">New Balance: <strong>{fmt(result.newBalance)}</strong></p>
          <button className="btn-primary" onClick={() => navigate('/dashboard')}>Back to Home</button>
        </div>
      )}
    </div>
  );
}
