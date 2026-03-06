import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getHistory, getMe } from '../api';
import BottomNav from '../components/BottomNav';

const fmt = (n) =>
  new Intl.NumberFormat('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, updateUser, logoutUser } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loadingTx, setLoadingTx] = useState(true);
  const [balanceVisible, setBalanceVisible] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setRefreshing(true);
    try {
      const [meRes, txRes] = await Promise.all([getMe(), getHistory({ limit: 5 })]);
      updateUser(meRes.data);
      setTransactions(txRes.data.transactions || []);
    } catch (_) {}
    finally {
      setRefreshing(false);
      setLoadingTx(false);
    }
  };

  const getTxLabel = (tx) => {
    const isDebit = tx.sender?._id === user?._id || tx.sender === user?._id;
    if (tx.type === 'add_savings') return { label: 'Added to Savings', icon: '🏦', dir: 'debit' };
    if (tx.type === 'withdraw_savings') return { label: 'Savings Withdrawal', icon: '💰', dir: 'credit' };
    if (tx.type === 'cash_out') return isDebit ? { label: `Cash Out via ${tx.receiver?.name || 'Agent'}`, icon: '💳', dir: 'debit' } : { label: `Cash In from ${tx.sender?.name}`, icon: '💵', dir: 'credit' };
    if (tx.type === 'cash_in') return isDebit ? { label: `Cash In to ${tx.receiver?.name}`, icon: '💵', dir: 'debit' } : { label: `Cash In from Agent`, icon: '💵', dir: 'credit' };
    if (tx.type === 'send_money') return isDebit ? { label: `Sent to ${tx.receiver?.name || 'User'}`, icon: '📤', dir: 'debit' } : { label: `Received from ${tx.sender?.name || 'User'}`, icon: '📥', dir: 'credit' };
    return { label: tx.type, icon: '💱', dir: 'debit' };
  };

  const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr);
    const mins = Math.floor(diff / 60000);
    const hrs = Math.floor(mins / 60);
    const days = Math.floor(hrs / 24);
    if (days > 0) return `${days}d ago`;
    if (hrs > 0) return `${hrs}h ago`;
    if (mins > 0) return `${mins}m ago`;
    return 'Just now';
  };

  if (!user) return null;

  const quickActions = user.accountType === 'agent'
    ? [
        { label: 'Cash In', icon: '💵', route: '/cash-in' },
        { label: 'Cash Out', icon: '💳', route: '/cash-out' },
        { label: 'Send', icon: '📤', route: '/send-money' },
        { label: 'History', icon: '📋', route: '/history' },
      ]
    : [
        { label: 'Send', icon: '📤', route: '/send-money' },
        { label: 'Cash Out', icon: '💳', route: '/cash-out' },
        { label: 'Savings', icon: '🏦', route: '/savings' },
        { label: 'History', icon: '📋', route: '/history' },
      ];

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Header */}
      <div style={{ padding: '20px 20px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}
          </p>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: '800', marginTop: '2px' }}>
            {user.name.split(' ')[0]} 👋
          </h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={fetchData}
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '50%', width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '1rem' }}
            className={refreshing ? 'spin' : ''}
          >
            ↻
          </button>
          <div style={{
            width: '42px', height: '42px',
            background: 'var(--gradient-primary)',
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.1rem', fontWeight: '700', fontFamily: 'var(--font-display)',
            color: 'white', cursor: 'pointer', boxShadow: 'var(--shadow-orange)'
          }} onClick={() => navigate('/profile')}>
            {user.name.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>

      <div className="page">
        {/* Balance Card */}
        <div className="balance-card">
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.6)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Total Balance
              </p>
              <button
                onClick={() => setBalanceVisible(!balanceVisible)}
                style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '1rem', padding: '0' }}
              >
                {balanceVisible ? '👁' : '🙈'}
              </button>
            </div>

            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.4rem', fontWeight: '800', letterSpacing: '-0.02em', marginBottom: '4px' }}>
              {balanceVisible ? (
                <span>৳ <span style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{fmt(user.balance)}</span></span>
              ) : (
                <span style={{ letterSpacing: '0.3em', color: 'var(--text-secondary)' }}>••••••</span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '16px' }}>
              <span className={`badge ${user.accountType === 'agent' ? 'badge-agent' : 'badge-personal'}`}>
                {user.accountType === 'agent' ? '🏪' : '👤'} {user.accountType}
              </span>
              <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)', fontFamily: 'monospace' }}>{user.email}</span>
            </div>

            {user.savingsBalance > 0 && (
              <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)' }}>🏦 Savings</div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9rem', color: 'var(--amber)' }}>
                  {balanceVisible ? `৳ ${fmt(user.savingsBalance)}` : '••••'}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <p className="section-title">Quick Actions</p>
          <div className="quick-actions">
            {quickActions.map((action) => (
              <button key={action.route} className="action-btn" onClick={() => navigate(action.route)}>
                <div className="action-icon">{action.icon}</div>
                <span className="action-label">{action.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Promo Banner */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(0,212,170,0.15) 0%, rgba(0,150,100,0.08) 100%)',
          border: '1px solid rgba(0,212,170,0.2)',
          borderRadius: 'var(--radius-lg)',
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          cursor: 'pointer'
        }} onClick={() => navigate('/savings')}>
          <div style={{ fontSize: '2rem' }}>📈</div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem', color: 'var(--teal)', marginBottom: '2px' }}>
              Earn 10% Per Year
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Grow your savings with ClemenTine Savings →
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <p className="section-title" style={{ margin: 0 }}>Recent Activity</p>
            <button
              onClick={() => navigate('/history')}
              style={{ background: 'none', border: 'none', color: 'var(--orange)', fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}
            >
              See All →
            </button>
          </div>

          <div className="card" style={{ padding: '0 16px' }}>
            {loadingTx ? (
              <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                <div className="spinner" style={{ margin: '0 auto 8px' }} />
                Loading...
              </div>
            ) : transactions.length === 0 ? (
              <div style={{ padding: '32px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>💸</div>
                <p style={{ fontSize: '0.85rem' }}>No transactions yet</p>
                <p style={{ fontSize: '0.78rem', marginTop: '4px' }}>Your activity will appear here</p>
              </div>
            ) : (
              transactions.map((tx) => {
                const { label, icon, dir } = getTxLabel(tx);
                const isDebit = dir === 'debit';
                return (
                  <div key={tx._id} className="tx-item">
                    <div className={`tx-icon ${dir}`}>{icon}</div>
                    <div className="tx-info">
                      <div className="tx-name">{label}</div>
                      <div className="tx-date">{timeAgo(tx.createdAt)} · #{tx.transactionId}</div>
                    </div>
                    <div className={`tx-amount ${dir}`}>
                      {isDebit ? '-' : '+'}৳{fmt(tx.amount)}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default Dashboard;
