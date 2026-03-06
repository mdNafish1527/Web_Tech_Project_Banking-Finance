import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { changePin } from '../api';
import PinInput from '../components/PinInput';
import BottomNav from '../components/BottomNav';

const fmt = (n) => new Intl.NumberFormat('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

const Profile = () => {
  const navigate = useNavigate();
  const { user, logoutUser } = useAuth();
  const [showChangePin, setShowChangePin] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [changing, setChanging] = useState(false);

  const handleChangePin = async () => {
    if (currentPin.length !== 5) return toast.error('Enter your current PIN');
    if (newPin.length !== 5) return toast.error('New PIN must be 5 digits');
    if (newPin !== confirmPin) return toast.error('New PINs do not match');
    setChanging(true);
    try {
      await changePin({ currentPin, newPin });
      toast.success('PIN changed successfully!');
      setShowChangePin(false);
      setCurrentPin(''); setNewPin(''); setConfirmPin('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change PIN');
    } finally { setChanging(false); }
  };

  const handleLogout = () => {
    logoutUser();
    toast('Logged out. See you soon! 🍊', { icon: '👋' });
    navigate('/');
  };

  if (!user) return null;

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <div className="topbar">
        <button className="back-btn" onClick={() => navigate('/dashboard')}>←</button>
        <span className="page-title">Profile</span>
      </div>

      <div className="page">
        {/* Avatar & name */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '12px 0', animation: 'fadeInUp 0.4s ease' }}>
          <div style={{
            width: '80px', height: '80px',
            background: 'var(--gradient-primary)',
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '2rem',
            color: 'white', boxShadow: 'var(--shadow-orange)'
          }}>
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div style={{ textAlign: 'center' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: '800' }}>{user.name}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '2px' }}>{user.email}</p>
            <span className={`badge ${user.accountType === 'agent' ? 'badge-agent' : 'badge-personal'}`} style={{ marginTop: '8px', display: 'inline-flex' }}>
              {user.accountType === 'agent' ? '🏪' : '👤'} {user.accountType} account
            </span>
          </div>
        </div>

        {/* Balance overview */}
        <div className="card" style={{ animation: 'fadeInUp 0.5s ease' }}>
          <p className="section-title">Account Overview</p>
          {[
            { label: 'Wallet Balance', value: `৳${fmt(user.balance)}`, icon: '💰', color: 'var(--orange)' },
            { label: 'Savings Balance', value: `৳${fmt(user.savingsBalance || 0)}`, icon: '🏦', color: 'var(--teal)' },
            { label: 'Total Assets', value: `৳${fmt((user.balance || 0) + (user.savingsBalance || 0))}`, icon: '📊', color: 'var(--amber)' },
          ].map((item) => (
            <div key={item.label} className="stat-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.1rem' }}>{item.icon}</span>
                <span className="stat-label" style={{ fontSize: '0.88rem' }}>{item.label}</span>
              </div>
              <span className="stat-value" style={{ color: item.color }}>{item.value}</span>
            </div>
          ))}
        </div>

        {/* Account details */}
        <div className="card" style={{ animation: 'fadeInUp 0.55s ease' }}>
          <p className="section-title">Account Details</p>
          {[
            { label: 'Full Name', value: user.name },
            { label: 'Email', value: user.email },
            { label: 'Phone', value: user.phone },
            { label: 'Account Type', value: user.accountType === 'agent' ? '🏪 Agent' : '👤 Personal' },
            { label: 'Status', value: user.isVerified ? '✅ Verified' : '⚠ Unverified' },
          ].map((item) => (
            <div key={item.label} className="stat-row">
              <span className="stat-label">{item.label}</span>
              <span className="stat-value" style={{ fontSize: '0.85rem' }}>{item.value}</span>
            </div>
          ))}
        </div>

        {/* Security */}
        <div className="card" style={{ animation: 'fadeInUp 0.6s ease' }}>
          <p className="section-title">Security</p>
          <button
            onClick={() => setShowChangePin(!showChangePin)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '12px 0', background: 'none', border: 'none',
              color: 'var(--text-primary)', fontFamily: 'var(--font-body)',
              cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '1.1rem' }}>🔐</span>
              Change PIN
            </div>
            <span style={{ color: 'var(--text-muted)' }}>{showChangePin ? '▲' : '▼'}</span>
          </button>

          {showChangePin && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px', paddingTop: '16px', borderTop: '1px solid var(--border)', animation: 'fadeInUp 0.3s ease', alignItems: 'center' }}>
              <PinInput label="Current PIN" value={currentPin} onChange={setCurrentPin} />
              <PinInput label="New PIN" value={newPin} onChange={setNewPin} />
              <PinInput label="Confirm New PIN" value={confirmPin} onChange={setConfirmPin} />
              <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
                <button className="btn btn-secondary" onClick={() => setShowChangePin(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleChangePin} disabled={changing}>
                  {changing ? <><div className="spinner" />Updating...</> : 'Update PIN'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Demo accounts reminder */}
        <div style={{
          background: 'rgba(255,179,71,0.06)', border: '1px dashed rgba(255,179,71,0.25)',
          borderRadius: 'var(--radius-md)', padding: '14px 16px', fontSize: '0.78rem', lineHeight: '1.7', color: 'var(--text-secondary)'
        }}>
          <strong style={{ color: 'var(--amber)' }}>🎓 Demo Accounts</strong><br />
          alice@demo.com (11111) • bob@demo.com (22222) • carol@demo.com (33333)<br />
          david@demo.com (55555) • agent@demo.com (44444) • agent2@demo.com (66666)
        </div>

        {/* Logout */}
        <button className="btn btn-danger" onClick={handleLogout}>
          👋 Sign Out
        </button>
      </div>

      <BottomNav />
    </div>
  );
};

export default Profile;
