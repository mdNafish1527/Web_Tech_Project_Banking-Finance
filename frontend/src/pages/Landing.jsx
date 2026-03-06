import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: '100dvh',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Animated background orbs */}
      <div style={{
        position: 'absolute', top: '-100px', left: '-80px',
        width: '320px', height: '320px',
        background: 'radial-gradient(circle, rgba(255,122,47,0.2) 0%, transparent 70%)',
        borderRadius: '50%', animation: 'float 6s ease-in-out infinite',
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute', bottom: '-80px', right: '-60px',
        width: '260px', height: '260px',
        background: 'radial-gradient(circle, rgba(0,212,170,0.15) 0%, transparent 70%)',
        borderRadius: '50%', animation: 'float 8s ease-in-out infinite reverse',
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute', top: '40%', right: '-40px',
        width: '180px', height: '180px',
        background: 'radial-gradient(circle, rgba(255,179,71,0.1) 0%, transparent 70%)',
        borderRadius: '50%', animation: 'float 5s ease-in-out infinite 2s',
        pointerEvents: 'none'
      }} />

      {/* Header */}
      <header style={{ padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="logo">
          <div className="logo-icon">🍊</div>
          <span className="logo-text">ClemenTine</span>
        </div>
        <button className="btn btn-ghost" style={{ width: 'auto' }} onClick={() => navigate('/login')}>
          Sign In
        </button>
      </header>

      {/* Hero */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '20px 24px 40px', gap: '32px' }}>
        {/* Floating card mockup */}
        <div style={{ position: 'relative', height: '200px', marginBottom: '8px' }}>
          {/* Back card */}
          <div style={{
            position: 'absolute', top: '20px', left: '20px', right: '20px',
            height: '160px',
            background: 'linear-gradient(135deg, rgba(0,212,170,0.2) 0%, rgba(0,150,120,0.1) 100%)',
            border: '1px solid rgba(0,212,170,0.2)',
            borderRadius: '20px',
            transform: 'rotate(-5deg)',
            backdropFilter: 'blur(10px)'
          }} />
          {/* Front card */}
          <div style={{
            position: 'absolute', top: '0', left: '0', right: '0',
            height: '160px',
            background: 'linear-gradient(135deg, rgba(255,122,47,0.25) 0%, rgba(255,179,71,0.15) 100%)',
            border: '1px solid rgba(255,122,47,0.3)',
            borderRadius: '20px',
            backdropFilter: 'blur(20px)',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            animation: 'float 4s ease-in-out infinite'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '4px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Total Balance</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: '800', background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>৳ 15,000</div>
              </div>
              <div style={{ fontSize: '1.8rem' }}>🍊</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--text-secondary)', letterSpacing: '0.15em' }}>alice@demo.com</div>
              <span className="badge badge-personal">Personal</span>
            </div>
          </div>
        </div>

        {/* Hero text */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: 'rgba(255,122,47,0.1)',
            border: '1px solid rgba(255,122,47,0.25)',
            borderRadius: '100px', padding: '6px 14px',
            width: 'fit-content'
          }}>
            <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--orange)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>✦ Now Available in Bangladesh</span>
          </div>

          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.4rem', fontWeight: '800', lineHeight: '1.15', letterSpacing: '-0.02em' }}>
            Banking that{' '}
            <span style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              moves<br />with you
            </span>
          </h1>

          <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: '1.7', maxWidth: '320px' }}>
            Send money, cash out, and grow your savings — all in one elegant platform. 10% annual interest on savings.
          </p>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
          {[
            { icon: '⚡', value: 'Instant', label: 'Transfers' },
            { icon: '🔒', value: '5-Digit', label: 'PIN Security' },
            { icon: '📈', value: '10% PA', label: 'Savings Rate' },
          ].map((stat) => (
            <div key={stat.label} style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: '14px 12px',
              textAlign: 'center',
              backdropFilter: 'blur(10px)'
            }}>
              <div style={{ fontSize: '1.3rem', marginBottom: '4px' }}>{stat.icon}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.85rem', fontWeight: '700', color: 'var(--orange)' }}>{stat.value}</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '2px', fontWeight: 600 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* CTA Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '4px' }}>
          <button className="btn btn-primary" onClick={() => navigate('/register')}>
            <span>Create Free Account</span>
            <span>→</span>
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/login')}>
            Already have an account? Sign In
          </button>
        </div>

        {/* Demo hint */}
        <div style={{
          background: 'rgba(255,179,71,0.08)',
          border: '1px dashed rgba(255,179,71,0.3)',
          borderRadius: 'var(--radius-md)',
          padding: '14px 16px',
          fontSize: '0.8rem',
          color: 'var(--amber)',
          lineHeight: '1.6'
        }}>
          <strong>🎓 Demo Mode —</strong> Try: <code style={{ fontFamily: 'monospace', background: 'rgba(0,0,0,0.3)', padding: '1px 6px', borderRadius: '4px' }}>alice@demo.com</code> PIN: <code style={{ fontFamily: 'monospace', background: 'rgba(0,0,0,0.3)', padding: '1px 6px', borderRadius: '4px' }}>11111</code>
        </div>
      </main>
    </div>
  );
};

export default Landing;
