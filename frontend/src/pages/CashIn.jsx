import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import toast from 'react-hot-toast';
import PinInput from '../components/PinInput';

const fmt = (n) => '৳' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 });

export default function CashIn() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [step,      setStep]      = useState(1);
  const [loading,   setLoading]   = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [amount,    setAmount]    = useState('');
  const [pin,       setPin]       = useState('');
  const [result,    setResult]    = useState(null);

  if (user?.accountType !== 'agent') {
    return (
      <div className="page">
        <div className="page-header">
          <button className="back-btn" onClick={() => navigate(-1)}>←</button>
          <h2>Cash In</h2>
        </div>
        <div className="empty-state">❌ Only agents can perform Cash In transactions.</div>
      </div>
    );
  }

  const handleSubmit = async () => {
    if (!userEmail.trim())           { toast.error('Enter user email'); return; }
    if (!amount || Number(amount) <= 0) { toast.error('Enter valid amount'); return; }
    if (pin.length !== 5)            { toast.error('Enter your PIN'); return; }

    setLoading(true);
    try {
      const { data } = await api.post('/transactions/cash-in', {
        userEmail: userEmail.trim(), amount: Number(amount), pin,
      });
      await refreshUser();
      setResult(data);
      setStep(2);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cash in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <button className="back-btn" onClick={() => navigate(-1)}>←</button>
        <h2>Cash In</h2>
      </div>

      {step === 1 && (
        <div className="form-section">
          <div className="balance-hint">Your balance: <strong>{fmt(user?.balance)}</strong></div>

          <div className="form-group">
            <label>Customer Email</label>
            <input
              type="email"
              value={userEmail}
              onChange={e => setUserEmail(e.target.value)}
              placeholder="customer@example.com"
              disabled={loading}
            />
          </div>

          <div className="amount-chips">
            {[500, 1000, 2000, 5000].map(a => (
              <button key={a} className={`chip ${amount == a ? 'active' : ''}`} onClick={() => setAmount(String(a))}>
                ৳{a}
              </button>
            ))}
          </div>

          <div className="form-group">
            <label>Amount (৳)</label>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" disabled={loading} />
          </div>

          <div className="form-group">
            <label>Your Agent PIN</label>
            <PinInput value={pin} onChange={setPin} disabled={loading} />
          </div>

          <button className="btn-primary" onClick={handleSubmit} disabled={loading || pin.length !== 5}>
            {loading ? 'Processing…' : 'Add Money to Account'}
          </button>
        </div>
      )}

      {step === 2 && result && (
        <div className="success-screen">
          <div className="success-icon">✅</div>
          <h2>Cash In Successful!</h2>
          <p>{result.message}</p>
          <p className="new-balance">Your balance: <strong>{fmt(result.newBalance)}</strong></p>
          <button className="btn-primary" onClick={() => navigate('/dashboard')}>Back to Home</button>
        </div>
      )}
    </div>
  );
}
