import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import BottomNav from '../components/BottomNav';

const fmt = (n) => '৳' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 });

const LABELS = {
  send_money:       { icon: '💸', label: 'Send Money'       },
  cash_out:         { icon: '🏧', label: 'Cash Out'         },
  cash_in:          { icon: '📥', label: 'Cash In'          },
  savings_deposit:  { icon: '🏦', label: 'Savings Deposit'  },
  savings_withdraw: { icon: '💰', label: 'Savings Withdraw' },
};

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

  // ── Core logic: determine sign and other party correctly ──────────────────
  const resolveTransaction = (txn) => {
    const myId = String(user?.id);
    const senderId   = String(txn.sender?._id   || txn.sender   || '');
    const receiverId = String(txn.receiver?._id || txn.receiver || '');

    const isSelf   = txn.type === 'savings_deposit' || txn.type === 'savings_withdraw';
    const isSender = senderId === myId;

    // For self-transactions (savings), sign depends on type
    let sign;
    if (isSelf) {
      sign = txn.type === 'savings_withdraw' ? '+' : '-';
    } else {
      // Money comes IN when I'm the receiver, goes OUT when I'm the sender
      sign = isSender ? '-' : '+';
    }

    // The "other" party is whoever is NOT me
    // If I'm the sender → other is the receiver; if I'm the receiver → other is the sender
    let otherName = null;
    let direction = null;

    if (isSelf) {
      otherName = 'Savings Account';
      direction = sign === '+' ? 'From' : 'To';
    } else if (isSender) {
      otherName = txn.receiver?.name || null;
      direction = 'To';
    } else {
      otherName = txn.sender?.name || null;
      direction = 'From';
    }

    return { sign, otherName, direction };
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
          ['',               'All'         ],
          ['send_money',     '💸 Send'     ],
          ['cash_out',       '🏧 Cash Out' ],
          ['cash_in',        '📥 Cash In'  ],
          ['savings_deposit','🏦 Savings'  ],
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
            const { sign, otherName, direction } = resolveTransaction(t);
            const meta = LABELS[t.type] || { icon: '📄', label: t.type };

            return (
              <div className="txn-item" key={t._id}>
                <div className="txn-icon">{meta.icon}</div>
                <div className="txn-info">
                  <p className="txn-title">{meta.label}</p>
                  <p className="txn-meta">
                    {otherName
                      ? `${direction}: ${otherName}`
                      : '—'}
                    {t.fee > 0 && ` · Fee: ৳${t.fee}`}
                    {t.note  && ` · ${t.note}`}
                  </p>
                  <p className="txn-date">
                    {new Date(t.createdAt).toLocaleDateString('en-GB', {
                      day: '2-digit', month: 'short', year: 'numeric',
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </p>
                </div>
                <div className="txn-amount" style={{ color: sign === '+' ? '#00D4AA' : '#FF7A2F' }}>
                  {sign}{fmt(t.amount)}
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
