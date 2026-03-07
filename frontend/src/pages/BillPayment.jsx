import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import toast from 'react-hot-toast';
import PinInput from '../components/PinInput';

const fmt = (n) => '৳' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 });

// Full config for each service
const SERVICE_CONFIG = {
  donation_gaza: {
    icon:        '🇵🇸',
    label:       'Donate to Gaza',
    desc:        'Your donation supports food, medicine and shelter for families in Gaza.',
    color:       '#00D4AA',
    glow:        'rgba(0,212,170,.15)',
    border:      'rgba(0,212,170,.25)',
    minAmount:   10,
    refLabel:    'Donor Name (optional)',
    refPlaceholder: 'Your name for the record',
    quickAmounts: [100, 500, 1000, 2500, 5000],
    notePlaceholder: 'Any message',
    showRef:     true,
  },
  education_fee: {
    icon:        '🎓',
    label:       'Education Fee',
    desc:        'Pay your institution\'s tuition, admission, or exam fees.',
    color:       '#7C6FFF',
    glow:        'rgba(124,111,255,.15)',
    border:      'rgba(124,111,255,.25)',
    minAmount:   100,
    refLabel:    'Student / Roll Number',
    refPlaceholder: 'e.g. 2021-CSE-045',
    quickAmounts: [500, 1000, 3000, 5000, 10000],
    notePlaceholder: 'Institution name',
    showRef:     true,
  },
  current_bill: {
    icon:        '⚡',
    label:       'Electricity Bill',
    desc:        'Pay your electricity bill for DESCO, DPDC, REB or any provider.',
    color:       '#F0C060',
    glow:        'rgba(240,192,96,.15)',
    border:      'rgba(240,192,96,.25)',
    minAmount:   50,
    refLabel:    'Meter / Account Number',
    refPlaceholder: 'e.g. 12345678',
    quickAmounts: [200, 500, 1000, 2000],
    notePlaceholder: 'Provider name (DESCO, DPDC…)',
    showRef:     true,
  },
  gas_bill: {
    icon:        '🔥',
    label:       'Gas Bill',
    desc:        'Pay your gas bill for Titas, Bakhrabad or any gas provider.',
    color:       '#FF7A2F',
    glow:        'rgba(255,122,47,.15)',
    border:      'rgba(255,122,47,.25)',
    minAmount:   50,
    refLabel:    'Gas Account Number',
    refPlaceholder: 'e.g. TGC-78945',
    quickAmounts: [200, 400, 800, 1500],
    notePlaceholder: 'Provider name',
    showRef:     true,
  },
  wifi_bill: {
    icon:        '📶',
    label:       'WiFi / Internet Bill',
    desc:        'Pay your broadband or ISP subscription fee.',
    color:       '#06B6D4',
    glow:        'rgba(6,182,212,.15)',
    border:      'rgba(6,182,212,.25)',
    minAmount:   50,
    refLabel:    'Account / Username',
    refPlaceholder: 'e.g. user@isp or ACC-123',
    quickAmounts: [300, 600, 1200, 2400],
    notePlaceholder: 'ISP name (e.g. Link3, Dhakacom)',
    showRef:     true,
  },
};

export default function BillPayment() {
  const { serviceId } = useParams();
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const svc = SERVICE_CONFIG[serviceId];

  // If unknown service, go back
  if (!svc) {
    navigate('/services');
    return null;
  }

  const [step,      setStep]      = useState(1); // 1=form, 2=done
  const [amount,    setAmount]    = useState('');
  const [reference, setReference] = useState('');
  const [note,      setNote]      = useState('');
  const [pin,       setPin]       = useState('');
  const [loading,   setLoading]   = useState(false);
  const [result,    setResult]    = useState(null);

  const handlePay = async () => {
    const amt = Number(amount);
    if (!amt || amt <= 0)       { toast.error('Enter a valid amount');                         return; }
    if (amt < svc.minAmount)    { toast.error(`Minimum is ৳${svc.minAmount}`);                 return; }
    if (amt > user?.balance)    { toast.error('Insufficient balance');                         return; }
    if (pin.length !== 5)       { toast.error('Enter your 5-digit PIN');                       return; }

    setLoading(true);
    try {
      const { data } = await api.post('/bills/pay', {
        serviceType: serviceId,
        amount:      amt,
        pin,
        reference,
        note,
      });
      await refreshUser();
      setResult(data);
      setStep(2);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">

      {/* Header */}
      <div className="page-header">
        <button className="back-btn" onClick={() => step === 2 ? navigate('/services') : navigate(-1)}>←</button>
        <h2>{svc.label}</h2>
      </div>

      {step === 1 && (
        <>
          {/* Service info banner */}
          <div style={{
            margin:       '4px 20px 24px',
            padding:      '18px 20px',
            borderRadius: '18px',
            background:   svc.glow,
            border:       `1px solid ${svc.border}`,
            display:      'flex',
            gap:          '14px',
            alignItems:   'center',
          }}>
            <span style={{ fontSize: '2.2rem' }}>{svc.icon}</span>
            <p style={{ fontSize: '.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              {svc.desc}
            </p>
          </div>

          <div className="form-section">
            {/* Available balance */}
            <div className="balance-hint">
              Available Balance: <strong>{fmt(user?.balance ?? 0)}</strong>
            </div>

            {/* Quick amount chips */}
            <div className="amount-chips">
              {svc.quickAmounts.map((a) => (
                <button
                  key={a}
                  className={`chip ${Number(amount) === a ? 'active' : ''}`}
                  onClick={() => setAmount(String(a))}
                  style={{ '--chip-color': svc.color }}
                >
                  ৳{a.toLocaleString()}
                </button>
              ))}
            </div>

            {/* Amount input */}
            <div className="form-group">
              <label>Amount (৳) — Min ৳{svc.minAmount}</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                disabled={loading}
              />
            </div>

            {/* Reference field */}
            {svc.showRef && (
              <div className="form-group">
                <label>{svc.refLabel}</label>
                <input
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder={svc.refPlaceholder}
                  disabled={loading}
                />
              </div>
            )}

            {/* Note field */}
            <div className="form-group">
              <label>Note (optional)</label>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={svc.notePlaceholder}
                disabled={loading}
              />
            </div>

            {/* PIN */}
            <div className="form-group">
              <label>Confirm with PIN</label>
              <PinInput value={pin} onChange={setPin} disabled={loading} />
            </div>

            {/* Pay button */}
            <button
              className="btn-primary"
              onClick={handlePay}
              disabled={loading || pin.length !== 5}
              style={{
                background: `linear-gradient(135deg, ${svc.color}, ${svc.color}cc)`,
                boxShadow:  `0 4px 20px ${svc.glow}`,
              }}
            >
              {loading
                ? <span className="btn-loading"><span className="spinner" /> Processing…</span>
                : `Pay ${amount ? fmt(amount) : ''} →`}
            </button>
          </div>
        </>
      )}

      {/* ── Success screen ── */}
      {step === 2 && result && (
        <div className="success-screen">
          <div
            className="success-icon"
            style={{ filter: `drop-shadow(0 0 24px ${svc.color})` }}
          >
            {svc.icon}
          </div>

          <h2 style={{ fontFamily: 'Cormorant Garamond, serif' }}>Payment Successful!</h2>

          {/* Receipt card */}
          <div style={{
            width:        '100%',
            background:   'var(--glass)',
            border:       `1px solid ${svc.border}`,
            borderRadius: '20px',
            padding:      '20px',
            marginTop:    '8px',
            textAlign:    'left',
          }}>
            {[
              ['Service',     svc.label],
              ['Amount Paid', fmt(result.newBalance !== undefined ? Number(amount) : 0)],
              ['Reference',   reference || '—'],
              ['New Balance', fmt(result.newBalance)],
            ].map(([k, v]) => (
              <div key={k} style={{
                display:       'flex',
                justifyContent:'space-between',
                padding:       '10px 0',
                borderBottom:  '1px solid rgba(255,255,255,.05)',
                fontSize:      '.88rem',
              }}>
                <span style={{ color: 'var(--text-muted)' }}>{k}</span>
                <span style={{ color: k === 'New Balance' ? svc.color : 'var(--text-primary)', fontWeight: 600 }}>{v}</span>
              </div>
            ))}
          </div>

          <button
            className="btn-primary"
            onClick={() => navigate('/services')}
            style={{
              background: `linear-gradient(135deg, ${svc.color}, ${svc.color}cc)`,
              marginTop:  '12px',
            }}
          >
            Back to Services
          </button>

          <button className="btn-secondary" onClick={() => navigate('/dashboard')}>
            Go to Home
          </button>
        </div>
      )}
    </div>
  );
}