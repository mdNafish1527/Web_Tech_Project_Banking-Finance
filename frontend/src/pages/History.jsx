import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getHistory } from '../api';
import { useAuth } from '../context/AuthContext';
import BottomNav from '../components/BottomNav';

const fmt = (n) => new Intl.NumberFormat('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

const History = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchHistory();
  }, [page]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await getHistory({ page, limit: 20 });
      setTransactions(res.data.transactions || []);
      setTotalPages(res.data.pages || 1);
    } catch (_) {}
    finally { setLoading(false); }
  };

  const getTxInfo = (tx) => {
    const isDebit = tx.sender?._id === user?._id || tx.sender === user?._id;
    const typeMap = {
      send_money: isDebit
        ? { label: `Sent to ${tx.receiver?.name || 'User'}`, icon: '📤', dir: 'debit' }
        : { label: `Received from ${tx.sender?.name || 'User'}`, icon: '📥', dir: 'credit' },
      cash_out: isDebit
        ? { label: `Cash Out — ${tx.receiver?.name || 'Agent'}`, icon: '💳', dir: 'debit' }
        : { label: `Cash Out Commission`, icon: '🏪', dir: 'credit' },
      cash_in: isDebit
        ? { label: `Cash In to ${tx.receiver?.name}`, icon: '💵', dir: 'debit' }
        : { label: `Cash In from Agent`, icon: '💵', dir: 'credit' },
      add_savings: { label: 'Deposited to Savings', icon: '🏦', dir: 'debit' },
      withdraw_savings: { label: 'Savings Withdrawal', icon: '💰', dir: 'credit' },
      interest: { label: 'Savings Interest', icon: '📈', dir: 'credit' },
    };
    return typeMap[tx.type] || { label: tx.type, icon: '💱', dir: 'debit' };
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-BD', { day: 'numeric', month: 'short', year: 'numeric' }) +
      ' at ' + d.toLocaleTimeString('en-BD', { hour: '2-digit', minute: '2-digit' });
  };

  const filtered = filter === 'all' ? transactions
    : filter === 'debit' ? transactions.filter((tx) => getTxInfo(tx).dir === 'debit')
    : transactions.filter((tx) => getTxInfo(tx).dir === 'credit');

  const filters = [
    { key: 'all', label: 'All' },
    { key: 'credit', label: '📥 Credits' },
    { key: 'debit', label: '📤 Debits' },
  ];

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <div className="topbar">
        <button className="back-btn" onClick={() => navigate('/dashboard')}>←</button>
        <span className="page-title">Transaction History</span>
      </div>

      <div className="page">
        {/* Filter pills */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {filters.map((f) => (
            <button key={f.key} onClick={() => setFilter(f.key)} style={{
              padding: '8px 16px',
              background: filter === f.key ? 'rgba(255,122,47,0.15)' : 'var(--bg-card)',
              border: `1px solid ${filter === f.key ? 'var(--orange)' : 'var(--border)'}`,
              borderRadius: '100px', cursor: 'pointer', fontFamily: 'var(--font-body)', fontWeight: 700,
              fontSize: '0.8rem', color: filter === f.key ? 'var(--orange)' : 'var(--text-secondary)', transition: 'all 0.2s'
            }}>{f.label}</button>
          ))}
        </div>

        {/* Transactions list */}
        <div className="card" style={{ padding: '0 16px' }}>
          {loading ? (
            <div style={{ padding: '32px 0', textAlign: 'center' }}>
              <div className="spinner" style={{ margin: '0 auto' }} />
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>💸</div>
              <p style={{ fontSize: '0.88rem' }}>No transactions found</p>
            </div>
          ) : (
            filtered.map((tx, idx) => {
              const { label, icon, dir } = getTxInfo(tx);
              const isDebit = dir === 'debit';
              return (
                <div key={tx._id} className="tx-item" style={{ animation: `fadeInUp ${0.1 + idx * 0.04}s ease` }}>
                  <div className={`tx-icon ${dir}`}>{icon}</div>
                  <div className="tx-info">
                    <div className="tx-name">{label}</div>
                    <div className="tx-date">{formatDate(tx.createdAt)}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '1px', fontFamily: 'monospace' }}>
                      #{tx.transactionId}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className={`tx-amount ${dir}`}>
                      {isDebit ? '-' : '+'}৳{fmt(tx.amount)}
                    </div>
                    {tx.fee > 0 && (
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        Fee: ৳{fmt(tx.fee)}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
            <button
              className="btn btn-secondary"
              style={{ width: 'auto', padding: '10px 20px' }}
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >← Prev</button>
            <span style={{ display: 'flex', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)', padding: '0 8px' }}>
              {page} / {totalPages}
            </span>
            <button
              className="btn btn-secondary"
              style={{ width: 'auto', padding: '10px 20px' }}
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
            >Next →</button>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
};

export default History;
