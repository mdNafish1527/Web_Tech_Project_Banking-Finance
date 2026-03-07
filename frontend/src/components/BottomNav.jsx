import { useNavigate } from 'react-router-dom';

export default function BottomNav({ active }) {
  const navigate = useNavigate();
  const items = [
    { id: 'home',    icon: '🏠', label: 'Home',    path: '/dashboard' },
    { id: 'send',    icon: '💸', label: 'Send',    path: '/send-money' },
    { id: 'history', icon: '📋', label: 'History', path: '/history'   },
    { id: 'profile', icon: '👤', label: 'Profile', path: '/profile'   },
  ];

  return (
    <nav className="bottom-nav">
      {items.map((item) => (
        <button
          key={item.id}
          className={`nav-item ${active === item.id ? 'active' : ''}`}
          onClick={() => navigate(item.path)}>
          <span className="nav-icon">{item.icon}</span>
          <span className="nav-label">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
