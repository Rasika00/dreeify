import React, { useState } from 'react';
import LoadingScreen from './components/LoadingScreen';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { Search, ShoppingBag, LogOut } from 'lucide-react';
import { ToastProvider } from './components/ToastProvider';
import { AuthProvider, useAuth } from './context/AuthContext';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Categories from './pages/Categories';
import Login from './pages/Login';
import Register from './pages/Register';
import About from './pages/About';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  return children;
}

function TopNav() {
  const location = useLocation();
  const { user, logout } = useAuth();

  if (!user) return null; // Hide TopNav on login/register screens
  
  return (
    <div className="top-nav glass">
      <Link to="/" className="nav-brand">DRESSIFY</Link>
      
      <div className="nav-links">
        <Link to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}>
          [ CATALOG ]
        </Link>
        <Link to="/inventory" className={`nav-item ${location.pathname === '/inventory' ? 'active' : ''}`}>
          [ INVENTORY ]
        </Link>
        <Link to="/categories" className={`nav-item ${location.pathname === '/categories' ? 'active' : ''}`}>
          [ CATEGORIES ]
        </Link>
        <Link to="/about" className={`nav-item ${location.pathname === '/about' ? 'active' : ''}`}>
          [ ABOUT ]
        </Link>
      </div>

      <div className="nav-actions">
        <div className="nav-icon">
          <Search size={16} />
        </div>
        <div className="nav-icon">
          <ShoppingBag size={16} />
        </div>
        <div className="nav-icon" onClick={logout} title="Logout" style={{ color: 'var(--danger-color)' }}>
          <LogOut size={16} />
        </div>
      </div>
    </div>
  );
}

function App() {
  const [isInitializing, setIsInitializing] = useState(true);

  return (
    <ToastProvider>
      <AuthProvider>
        {isInitializing && <LoadingScreen onComplete={() => setIsInitializing(false)} />}
        <Router>
          <div className="app-container">
            <TopNav />
            <main className="main-content">
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/inventory" element={<ProtectedRoute><Inventory /></ProtectedRoute>} />
                <Route path="/categories" element={<ProtectedRoute><Categories /></ProtectedRoute>} />
                <Route path="/about" element={<ProtectedRoute><About /></ProtectedRoute>} />
              </Routes>
            </main>
          </div>
        </Router>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
