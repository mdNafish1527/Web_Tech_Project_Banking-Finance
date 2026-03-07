import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import toast from 'react-hot-toast';
import PinInput from '../components/PinInput';

const fmt = (n) => '৳' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 });

export default function SendMoney() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [step,      setStep]      = useState(1); // 1=form, 2=confirm, 3=done
  const [loading,   setLoading]   = useState(false);

  const [recipientEmail, setRecipientEmail] = useState('');
  const [recipientInfo,  setRecipientInfo]  = useState(null);
  const [amount,         setAmount]         = useState('');
  const [note,           setNote]           = useState('');
  const [pin,            setPin]            = useState('');
  const [result,         setResult]         = useState(null);

  const lookupRecipient = async () => {
    if (!recipientEmail.trim()) { toast.error('Enter recipient email'); return; }
    setLoading(true);
    try {
      const { data } = await api.get(`/users/search?email=${encodeURIComponent(recipientEmail.trim())}`);
      if (data.accountType !== 'personal') { toast.error('Can only send to personal accounts'); return; }
      setRecipientInfo(data);
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'User not found');
    } finally {
      setLoading(false);
    }
  };

  const confirmSend = async () => {
    const amt = Number(amount);
    if (!amt || amt <= 0)   { toast.error('Enter a valid amount'); return; }
    if (amt > user.balance) { toast.error('Insufficient balance'); return; }
    if (pin.length !== 5)   { toast.error('Enter your 5-digit PIN'); return; }

    setLoading(true);
    try {
      const { data } = await api.post('/transactions/send-money', {
        recipientEmail: recipientInfo.email,
        amount: amt,
        pin,
        note,
      });
      await refreshUser();
      setResult(data);
      setStep(3);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <button className="back-btn" onClick={() => step > 1 ? setStep(s => s - 1) : navigate(-1)}>←</button>
        <h2>Send Money</h2>
      </div>

      {step === 1 && (
        <div className="form-section">
          <div className="form-group">
            <label>Recipient Email</label>
            <input
              type="email"
              value={recipientEmail}
              onChange={e => setRecipientEmail(e.target.value)}
              placeholder="recipient@example.com"
              disabled={loading}
            />
          </div>
          <button className="btn-primary" onClick={lookupRecipient} disabled={loading}>
            {loading ? 'Looking up…' : 'Find Recipient →'}
          </button>
        </div>
      )}

      {step === 2 && recipientInfo && (
        <div className="form-section">
          <div className="recipient-card">
            <div className="recipient-avatar">{recipientInfo.name[0]}</div>
            <div>
              <p className="recipient-name">{recipientInfo.name}</p>
              <p className="recipient-email">{recipientInfo.email}</p>
            </div>
          </div>

          <div className="balance-hint">Your balance: <strong>{fmt(user?.balance)}</strong></div>

          <div className="amount-chips">
            {[100, 500, 1000, 2000, 5000].map(a => (
              <button key={a} className={`chip ${amount == a ? 'active' : ''}`} onClick={() => setAmount(String(a))}>
                ৳{a}
              </button>
            ))}
          </div>

          <div className="form-group">
            <label>Amount (৳)</label>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="0.00"
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label>Note (optional)</label>
            <input value={note} onChange={e => setNote(e.target.value)} placeholder="Rent, Gift, etc." disabled={loading} />
          </div>
          <div className="form-group">
            <label>Your PIN</label>
            <PinInput value={pin} onChange={setPin} disabled={loading} />
          </div>

          <button className="btn-primary" onClick={confirmSend} disabled={loading || pin.length !== 5}>
            {loading ? 'Sending…' : `Send ${amount ? fmt(amount) : ''} →`}
          </button>
        </div>
      )}

      {step === 3 && result && (
        <div className="success-screen">
          <div className="success-icon">✅</div>
          <h2>Transfer Successful!</h2>
          <p>{result.message}</p>
          <p className="new-balance">New Balance: <strong>{fmt(result.newBalance)}</strong></p>
          <button className="btn-primary" onClick={() => navigate('/dashboard')}>Back to Home</button>
          <button className="btn-secondary" onClick={() => { setStep(1); setPin(''); setAmount(''); setNote(''); setRecipientEmail(''); setRecipientInfo(null); }}>
            Send Again
          </button>
        </div>
      )}
    </div>
  );
}
