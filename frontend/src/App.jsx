import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Landing    from './pages/Landing';
import Login      from './pages/Login';
import Register   from './pages/Register';
import Dashboard  from './pages/Dashboard';
import SendMoney  from './pages/SendMoney';
import CashOut    from './pages/CashOut';
import CashIn     from './pages/CashIn';
import Savings    from './pages/Savings';
import History    from './pages/History';
import Profile    from './pages/Profile';

// Guard: redirect to /login if not authenticated
function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="full-loader">🍊 Loading…</div>;
  return user ? children : <Navigate to="/login" replace />;
}

// Guard: redirect to /dashboard if already logged in
function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="full-loader">🍊 Loading…</div>;
  return !user ? children : <Navigate to="/dashboard" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/login"    element={<GuestRoute><Login /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

      {/* Protected */}
      <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/send-money" element={<PrivateRoute><SendMoney /></PrivateRoute>} />
      <Route path="/cash-out"   element={<PrivateRoute><CashOut /></PrivateRoute>} />
      <Route path="/cash-in"    element={<PrivateRoute><CashIn /></PrivateRoute>} />
      <Route path="/savings"    element={<PrivateRoute><Savings /></PrivateRoute>} />
      <Route path="/history"    element={<PrivateRoute><History /></PrivateRoute>} />
      <Route path="/profile"    element={<PrivateRoute><Profile /></PrivateRoute>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: { background: '#1a2235', color: '#e8edf5', border: '1px solid #243047' },
            success: { iconTheme: { primary: '#00D4AA', secondary: '#1a2235' } },
            error:   { iconTheme: { primary: '#FF7A2F', secondary: '#1a2235' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
