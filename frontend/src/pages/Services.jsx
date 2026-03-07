import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';

const SERVICES = [
  {
    id:    'donation_gaza',
    icon:  '🇵🇸',
    label: 'Donate to Gaza',
    desc:  'Support humanitarian relief',
    color: '#00D4AA',
    glow:  'rgba(0,212,170,.15)',
    border:'rgba(0,212,170,.25)',
    min:   10,
  },
  {
    id:    'education_fee',
    icon:  '🎓',
    label: 'Education Fee',
    desc:  'Pay tuition & school fees',
    color: '#7C6FFF',
    glow:  'rgba(124,111,255,.15)',
    border:'rgba(124,111,255,.25)',
    min:   100,
  },
  {
    id:    'current_bill',
    icon:  '⚡',
    label: 'Electricity Bill',
    desc:  'DESCO, DPDC, REB & more',
    color: '#F0C060',
    glow:  'rgba(240,192,96,.15)',
    border:'rgba(240,192,96,.25)',
    min:   50,
  },
  {
    id:    'gas_bill',
    icon:  '🔥',
    label: 'Gas Bill',
    desc:  'Titas & Bakhrabad Gas',
    color: '#FF7A2F',
    glow:  'rgba(255,122,47,.15)',
    border:'rgba(255,122,47,.25)',
    min:   50,
  },
  {
    id:    'wifi_bill',
    icon:  '📶',
    label: 'WiFi / Internet',
    desc:  'Broadband & ISP payments',
    color: '#06B6D4',
    glow:  'rgba(6,182,212,.15)',
    border:'rgba(6,182,212,.25)',
    min:   50,
  },
];

export default function Services() {
  const navigate = useNavigate();

  return (
    <div className="page">
      <div className="page-header">
        <button className="back-btn" onClick={() => navigate('/dashboard')}>←</button>
        <h2>Services</h2>
      </div>

      <p style={{
        padding: '0 24px 20px',
        fontSize: '.88rem',
        color: 'var(--text-secondary)',
        lineHeight: 1.6,
      }}>
        Pay bills, fees and donate — all from your ClemenTine wallet.
      </p>

      <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {SERVICES.map((s) => (
          <button
            key={s.id}
            onClick={() => navigate(`/bill-payment/${s.id}`)}
            style={{
              display:        'flex',
              alignItems:     'center',
              gap:            '16px',
              padding:        '20px',
              background:     'var(--glass)',
              border:         `1px solid ${s.border}`,
              borderRadius:   '20px',
              cursor:         'pointer',
              transition:     'all .2s cubic-bezier(.16,1,.3,1)',
              textAlign:      'left',
              width:          '100%',
              boxShadow:      `0 4px 20px ${s.glow}`,
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = `0 8px 28px ${s.glow}`;
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = `0 4px 20px ${s.glow}`;
            }}
          >
            <div style={{
              width: '56px', height: '56px', borderRadius: '16px',
              background: s.glow, border: `1px solid ${s.border}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.7rem', flexShrink: 0,
            }}>
              {s.icon}
            </div>

            <div style={{ flex: 1 }}>
              <p style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '3px' }}>
                {s.label}
              </p>
              <p style={{ fontSize: '.8rem', color: 'var(--text-secondary)' }}>
                {s.desc}
              </p>
            </div>

            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <p style={{ fontSize: '.7rem', color: s.color, fontWeight: 600, marginBottom: '2px' }}>
                Min ৳{s.min}
              </p>
              <p style={{ fontSize: '1.1rem', color: s.color }}>→</p>
            </div>
          </button>
        ))}
      </div>

      <BottomNav active="services" />
    </div>
  );
}
