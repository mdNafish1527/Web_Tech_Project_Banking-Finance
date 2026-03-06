import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const path = location.pathname;

  const items = [
    { label: 'Home', icon: '🏠', route: '/dashboard' },
    { label: 'History', icon: '📋', route: '/history' },
    { label: 'Savings', icon: '🏦', route: '/savings' },
    { label: 'Profile', icon: '👤', route: '/profile' },
  ];

  return (
    <nav className="bottom-nav">
      {items.map((item) => (
        <button
          key={item.route}
          className={`nav-item ${path === item.route ? 'active' : ''}`}
          onClick={() => navigate(item.route)}
        >
          <span className="nav-icon">{item.icon}</span>
          <span className="nav-label">{item.label}</span>
        </button>
      ))}
    </nav>
  );
};

export default BottomNav;
