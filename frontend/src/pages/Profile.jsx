import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import toast from 'react-hot-toast';
import PinInput from '../components/PinInput';
import BottomNav from '../components/BottomNav';

const fmt = (n) => '৳' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 });

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [showPinForm, setShowPinForm] = useState(false);
  const [currentPin,  setCurrentPin]  = useState('');
  const [newPin,      setNewPin]      = useState('');
  const [loading,     setLoading]     = useState(false);

  const handleChangePin = async () => {
    if (currentPin.length !== 5) { toast.error('Enter current PIN'); return; }
    if (newPin.length !== 5)     { toast.error('Enter new PIN'); return; }
    if (currentPin === newPin)   { toast.error('New PIN must be different'); return; }
    setLoading(true);
    try {
      const { data } = await api.put('/auth/change-pin', { currentPin, newPin });
      toast.success(data.message);
      setShowPinForm(false);
      setCurrentPin('');
      setNewPin('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change PIN');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <button className="back-btn" onClick={() => navigate(-1)}>←</button>
        <h2>Profile</h2>
      </div>

      {/* Avatar */}
      <div className="profile-hero">
        <div className="profile-avatar-lg">{user?.name?.[0]}</div>
        <h2 className="profile-name">{user?.name}</h2>
        <p className="profile-email">{user?.email}</p>
        <span className={`account-badge ${user?.accountType}`}>
          {user?.accountType === 'agent' ? '🏪 Agent' : '👤 Personal'}
        </span>
      </div>

      {/* Info rows */}
      <div className="info-card">
        {[
          ['Balance',         fmt(user?.balance ?? 0)],
          ['Savings',         fmt(user?.savingsBalance ?? 0)],
          ['Account Type',    user?.accountType === 'agent' ? 'Agent' : 'Personal'],
          ['Email',           user?.email],
        ].map(([k, v]) => (
          <div className="info-row" key={k}>
            <span className="info-label">{k}</span>
            <span className="info-value">{v}</span>
          </div>
        ))}
      </div>

      {/* Change PIN */}
      {!showPinForm ? (
        <button className="btn-secondary" style={{ marginTop: '16px' }} onClick={() => setShowPinForm(true)}>
          🔒 Change PIN
        </button>
      ) : (
        <div className="form-section" style={{ marginTop: '16px' }}>
          <h3 style={{ marginBottom: '16px', color: '#e8edf5' }}>Change PIN</h3>
          <div className="form-group">
            <label>Current PIN</label>
            <PinInput value={currentPin} onChange={setCurrentPin} disabled={loading} />
          </div>
          <div className="form-group">
            <label>New PIN</label>
            <PinInput value={newPin} onChange={setNewPin} disabled={loading} />
          </div>
          <button className="btn-primary" onClick={handleChangePin} disabled={loading}>
            {loading ? 'Saving…' : 'Update PIN'}
          </button>
          <button className="btn-secondary" onClick={() => setShowPinForm(false)} style={{ marginTop: '8px' }}>
            Cancel
          </button>
        </div>
      )}

      {/* Logout */}
      <button
        className="btn-danger"
        style={{ marginTop: '24px', width: '100%' }}
        onClick={() => { logout(); navigate('/login'); }}>
        ⏻ Sign Out
      </button>

      <BottomNav active="profile" />
    </div>
  );
}
