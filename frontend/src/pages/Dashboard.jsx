import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import BottomNav from '../components/BottomNav';

const fmt = (n) => '৳' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 });

// Same resolve logic as History.jsx
const resolve = (txn, myId) => {
  const senderId   = String(txn.sender?._id   || txn.sender   || '');
  const receiverId = String(txn.receiver?._id || txn.receiver || '');
  const senderName   = txn.sender?.name   || 'Unknown';
  const receiverName = txn.receiver?.name || 'Unknown';
  const iAmSender   = senderId   === myId;
  const iAmReceiver = receiverId === myId;

  switch (txn.type) {
    case 'send_money':
      if (iAmSender)   return { icon: '💸', text: `Sent to ${receiverName}`,                  credit: false };
      if (iAmReceiver) return { icon: '💸', text: `Received from ${senderName}`,              credit: true  };
      break;
    case 'cash_out':
      if (iAmSender)   return { icon: '🏧', text: `Cash Out to ${receiverName}`,              credit: false };
      if (iAmReceiver) return { icon: '🏧', text: `Cash In from ${senderName}`,               credit: true  };
      break;
    case 'cash_in':
      if (iAmSender)   return { icon: '📥', text: `Cash In to ${receiverName}`,               credit: false };
      if (iAmReceiver) return { icon: '📥', text: `Received Cash In from ${senderName}`,      credit: true  };
      break;
    case 'savings_deposit':
      return { icon: '🏦', text: 'Deposited to Savings',                                      credit: false };
    case 'savings_withdraw':
      return { icon: '💰', text: 'Withdrawn from Savings',                                    credit: true  };
    default:
      return { icon: '📄', text: txn.type,                                                    credit: false };
  }
  return { icon: '📄', text: txn.type, credit: false };
};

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
            const { icon, text, credit } = resolve(t, String(user?.id));
            const color = credit ? '#00D4AA' : '#FF7A2F';
            const sign  = credit ? '+' : '-';
            return (
              <div className="txn-item" key={t._id}>
                <div className="txn-icon">{icon}</div>
                <div className="txn-info">
                  <p className="txn-title">{text}</p>
                  <p className="txn-date">
                    {t.fee > 0 && (
                      <span style={{ color: 'var(--text-muted)', marginRight: '6px' }}>
                        Fee: ৳{t.fee} ·
                      </span>
                    )}
                    {new Date(t.createdAt).toLocaleDateString('en-GB', {
                      day: '2-digit', month: 'short', year: 'numeric',
                    })}
                  </p>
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
