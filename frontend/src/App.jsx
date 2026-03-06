import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Landing from './pages/Landing';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import SendMoney from './pages/SendMoney';
import CashOut from './pages/CashOut';
import CashIn from './pages/CashIn';
import Savings from './pages/Savings';
import History from './pages/History';
import Profile from './pages/Profile';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100dvh' }}>
        <div className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" replace /> : children;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<PublicRoute><Landing /></PublicRoute>} />
    <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
    <Route path="/verify-email" element={<VerifyEmail />} />
    <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
    <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
    <Route path="/send-money" element={<ProtectedRoute><SendMoney /></ProtectedRoute>} />
    <Route path="/cash-out" element={<ProtectedRoute><CashOut /></ProtectedRoute>} />
    <Route path="/cash-in" element={<ProtectedRoute><CashIn /></ProtectedRoute>} />
    <Route path="/savings" element={<ProtectedRoute><Savings /></ProtectedRoute>} />
    <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
    <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <div className="app-shell">
        <AppRoutes />
      </div>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3500,
          style: {
            background: '#0D1526',
            color: '#F0F4FF',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '14px',
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            fontSize: '0.875rem',
            fontWeight: '500',
            padding: '12px 16px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)'
          },
          success: {
            iconTheme: { primary: '#00D4AA', secondary: '#0D1526' }
          },
          error: {
            iconTheme: { primary: '#FF4B6E', secondary: '#0D1526' }
          }
        }}
      />
    </AuthProvider>
  </BrowserRouter>
);

export default App;
