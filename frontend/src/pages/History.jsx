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

  const [txns,     setTxns]     = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState('');
  const [page,     setPage]     = useState(1);
  const [hasMore,  setHasMore]  = useState(false);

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

  const getSign = (txn) => {
    if (['cash_in', 'savings_withdraw'].includes(txn.type)) return '+';
    if (txn.type === 'send_money' && String(txn.receiver?._id) === String(user?.id)) return '+';
    if (txn.type === 'savings_deposit') return '-';
    return '-';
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
          ['', 'All'],
          ['send_money', '💸 Send'],
          ['cash_out',   '🏧 Cash Out'],
          ['cash_in',    '📥 Cash In'],
          ['savings_deposit','🏦 Savings'],
        ].map(([val, label]) => (
          <button key={val}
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
            const sign  = getSign(t);
            const meta  = LABELS[t.type] || { icon: '📄', label: t.type };
            const other = sign === '+' ? t.sender : t.receiver;
            return (
              <div className="txn-item" key={t._id}>
                <div className="txn-icon">{meta.icon}</div>
                <div className="txn-info">
                  <p className="txn-title">{meta.label}</p>
                  <p className="txn-meta">
                    {other?.name ? `${sign === '+' ? 'From' : 'To'}: ${other.name}` : 'Self'}
                    {t.fee > 0 && ` · Fee: ৳${t.fee}`}
                    {t.note && ` · ${t.note}`}
                  </p>
                  <p className="txn-date">
                    {new Date(t.createdAt).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' })}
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
