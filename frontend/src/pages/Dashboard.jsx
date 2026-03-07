import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import BottomNav from '../components/BottomNav';

const fmt = (n) => '৳' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 });

export default function Dashboard() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [recentTxns, setRecentTxns] = useState([]);
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    refreshUser();
    api.get('/transactions/history?limit=5')
      .then(({ data }) => setRecentTxns(data.transactions))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const getSign = (txn) => {
    if (txn.type === 'cash_in' || txn.type === 'savings_withdraw') return '+';
    if (String(txn.receiver?._id) === String(user?.id) && txn.type === 'send_money') return '+';
    return '-';
  };
  const getColor = (txn) => getSign(txn) === '+' ? '#00D4AA' : '#FF7A2F';

  const txnLabel = {
    send_money:       '💸 Send Money',
    cash_out:         '🏧 Cash Out',
    cash_in:          '📥 Cash In',
    savings_deposit:  '🏦 Savings Deposit',
    savings_withdraw: '💰 Savings Withdraw',
  };

  return (
    <div className="page dashboard-page">
      {/* Header */}
      <div className="dash-header">
        <div>
          <p className="dash-greeting">Good day,</p>
          <h2 className="dash-name">{user?.name} 👋</h2>
        </div>
        <button className="logout-btn" onClick={logout} title="Logout">⏻</button>
      </div>

      {/* Balance Card */}
      <div className="balance-card">
        <p className="balance-label">Available Balance</p>
        <h1 className="balance-amount">{fmt(user?.balance ?? 0)}</h1>
        <p className="balance-actype">{user?.accountType === 'agent' ? '🏪 Agent Account' : '👤 Personal Account'}</p>
        <p className="balance-email">{user?.email}</p>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <button className="action-btn" onClick={() => navigate('/send-money')}>
          <span>💸</span><span>Send</span>
        </button>
        <button className="action-btn" onClick={() => navigate('/cash-out')}>
          <span>🏧</span><span>Cash Out</span>
        </button>
        {user?.accountType === 'agent' && (
          <button className="action-btn" onClick={() => navigate('/cash-in')}>
            <span>📥</span><span>Cash In</span>
          </button>
        )}
        <button className="action-btn" onClick={() => navigate('/savings')}>
          <span>🏦</span><span>Savings</span>
        </button>
        <button className="action-btn" onClick={() => navigate('/history')}>
          <span>📋</span><span>History</span>
        </button>
      </div>

      {/* Recent Transactions */}
      <div className="section-header">
        <h3>Recent Transactions</h3>
        <button className="view-all" onClick={() => navigate('/history')}>View All →</button>
      </div>

      {loading ? (
        <div className="loading-state">Loading…</div>
      ) : recentTxns.length === 0 ? (
        <div className="empty-state">No transactions yet. Start by sending money! 💸</div>
      ) : (
        <div className="txn-list">
          {recentTxns.map((t) => {
            const sign  = getSign(t);
            const color = getColor(t);
            const other = sign === '+' ? t.sender : t.receiver;
            return (
              <div className="txn-item" key={t._id}>
                <div className="txn-icon">{txnLabel[t.type]?.split(' ')[0]}</div>
                <div className="txn-info">
                  <p className="txn-title">{txnLabel[t.type] || t.type}</p>
                  <p className="txn-meta">
                    {other?.name && `${sign === '+' ? 'From' : 'To'}: ${other.name}`}
                    {t.fee > 0 && ` · Fee: ৳${t.fee}`}
                  </p>
                  <p className="txn-date">{new Date(t.createdAt).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' })}</p>
                </div>
                <div className="txn-amount" style={{ color }}>
                  {sign}{fmt(t.amount)}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <BottomNav active="home" />
    </div>
  );
}
