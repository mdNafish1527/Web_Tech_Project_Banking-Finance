import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import BottomNav from '../components/BottomNav';

const fmt = (n) => '৳' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 });

export default function History() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [txns,    setTxns]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState('');
  const [page,    setPage]    = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ limit: 15, page, ...(filter ? { type: filter } : {}) });
    api.get(`/transactions/history?${params}`)
      .then(({ data }) => {
        setTxns(data.transactions);
        setHasMore(data.page < data.pages);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filter, page]);

  // Build a human-readable description + sign for each transaction
  const resolve = (txn) => {
    const myId       = String(user?.id);
    const senderId   = String(txn.sender?._id   || txn.sender   || '');
    const receiverId = String(txn.receiver?._id || txn.receiver || '');
    const senderName   = txn.sender?.name   || 'Unknown';
    const receiverName = txn.receiver?.name || 'Unknown';
    const iAmSender   = senderId   === myId;
    const iAmReceiver = receiverId === myId;

    switch (txn.type) {
      case 'send_money':
        if (iAmSender)
          return { icon: '💸', text: `Sent to ${receiverName}`,          sign: '-', credit: false };
        if (iAmReceiver)
          return { icon: '💸', text: `Received from ${senderName}`,      sign: '+', credit: true  };
        break;

      case 'cash_out':
        if (iAmSender)
          return { icon: '🏧', text: `Cash Out to ${receiverName}`,      sign: '-', credit: false };
        if (iAmReceiver)
          return { icon: '🏧', text: `Cash In from ${senderName}`,       sign: '+', credit: true  };
        break;

      case 'cash_in':
        if (iAmSender)
          return { icon: '📥', text: `Cash In to ${receiverName}`,       sign: '-', credit: false };
        if (iAmReceiver)
          return { icon: '📥', text: `Received Cash In from ${senderName}`, sign: '+', credit: true };
        break;

      case 'savings_deposit':
        return { icon: '🏦', text: 'Deposited to Savings',               sign: '-', credit: false };

      case 'savings_withdraw':
        return { icon: '💰', text: 'Withdrawn from Savings',             sign: '+', credit: true  };

      default:
        return { icon: '📄', text: txn.type,                             sign: '-', credit: false };
    }

    // Fallback if neither sender nor receiver matches
    return { icon: '📄', text: txn.type, sign: '-', credit: false };
  };

  return (
    <div className="page">
      <div className="page-header">
        <button className="back-btn" onClick={() => navigate(-1)}>←</button>
        <h2>Transaction History</h2>
      </div>

      {/* Filter tabs */}
      <div className="filter-tabs">
        {[
          ['',               'All'        ],
          ['send_money',     '💸 Send'    ],
          ['cash_out',       '🏧 Cash Out'],
          ['cash_in',        '📥 Cash In' ],
          ['savings_deposit','🏦 Savings' ],
        ].map(([val, label]) => (
          <button
            key={val}
            className={`filter-tab ${filter === val ? 'active' : ''}`}
            onClick={() => { setFilter(val); setPage(1); }}>
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading-state">Loading…</div>
      ) : txns.length === 0 ? (
        <div className="empty-state">No transactions found.</div>
      ) : (
        <div className="txn-list">
          {txns.map((t) => {
            const { icon, text, sign, credit } = resolve(t);
            const color = credit ? '#00D4AA' : '#FF7A2F';

            return (
              <div className="txn-item" key={t._id}>
                <div className="txn-icon">{icon}</div>

                <div className="txn-info">
                  {/* e.g. "Sent to Bob Hassan" or "Received from Alice Rahman" */}
                  <p className="txn-title">{text}</p>
                  <p className="txn-date">
                    {t.fee > 0 && (
                      <span style={{ color: 'var(--text-muted)', marginRight: '8px' }}>
                        Fee: ৳{t.fee}
                      </span>
                    )}
                    {t.note && (
                      <span style={{ color: 'var(--text-muted)', marginRight: '8px' }}>
                        {t.note}
                      </span>
                    )}
                    {new Date(t.createdAt).toLocaleDateString('en-GB', {
                      day: '2-digit', month: 'short', year: 'numeric',
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </p>
                </div>

                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div className="txn-amount" style={{ color }}>
                    {sign}{fmt(t.amount)}
                  </div>
                  <div style={{
                    fontSize: '.68rem', fontWeight: 700, textTransform: 'uppercase',
                    letterSpacing: '.06em', marginTop: '4px',
                    color: credit ? 'rgba(0,212,170,.5)' : 'rgba(255,122,47,.5)',
                  }}>
                    {credit ? 'Credit' : 'Debit'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {hasMore && (
        <button className="btn-secondary load-more" onClick={() => setPage(p => p + 1)}>
          Load More
        </button>
      )}

      <BottomNav active="history" />
    </div>
  );
}
