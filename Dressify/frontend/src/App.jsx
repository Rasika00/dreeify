import React, { useState } from 'react';
import LoadingScreen from './components/LoadingScreen';
import CartDrawer from './components/CartDrawer';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { Search, ShoppingBag, LogOut } from 'lucide-react';
import { ToastProvider } from './components/ToastProvider';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import Dashboard from './pages/Dashboard';
import Catalog from './pages/Catalog';
import Inventory from './pages/Inventory';
import Categories from './pages/Categories';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  return children;
}

function TopNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { totalCount, setIsDrawerOpen } = useCart();

  if (!user) return null; // Hide TopNav on login/register/forgot-password screens
  
  return (
    <div className="top-nav glass">
      <Link to="/" className="nav-brand">DRESSIFY</Link>
      
      <div className="nav-links">
        <Link to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}>
          [ DASHBOARD ]
        </Link>
        <Link to="/catalog" className={`nav-item ${location.pathname === '/catalog' ? 'active' : ''}`}>
          [ CATALOG ]
        </Link>
        <Link to="/inventory" className={`nav-item ${location.pathname === '/inventory' ? 'active' : ''}`}>
          [ INVENTORY ]
        </Link>
        <Link to="/categories" className={`nav-item ${location.pathname === '/categories' ? 'active' : ''}`}>
          [ CATEGORIES ]
        </Link>
      </div>

      <div className="nav-actions">
        <div
          className="nav-icon"
          onClick={() => navigate('/catalog')}
          title="Browse Catalog"
        >
          <Search size={16} />
        </div>
        <div
          className="nav-icon"
          onClick={() => setIsDrawerOpen(true)}
          title="Selected Bag"
          style={{ position: 'relative' }}
        >
          <ShoppingBag size={16} />
          {totalCount > 0 && <span className="nav-badge">{totalCount}</span>}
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
        <CartProvider>
          {isInitializing && <LoadingScreen onComplete={() => setIsInitializing(false)} />}
          <Router>
            <div className="app-container">
              <TopNav />
              <CartDrawer />
              <main className="main-content">
                <Routes>
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                  <Route path="/catalog" element={<ProtectedRoute><Catalog /></ProtectedRoute>} />
                  <Route path="/inventory" element={<ProtectedRoute><Inventory /></ProtectedRoute>} />
                  <Route path="/categories" element={<ProtectedRoute><Categories /></ProtectedRoute>} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
            </div>
          </Router>
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
