import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Search, ShoppingBag } from 'lucide-react';
import { ToastProvider } from './components/ToastProvider';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Categories from './pages/Categories';

function TopNav() {
  const location = useLocation();
  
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
      </div>

      <div className="nav-actions">
        <div className="nav-icon">
          <Search size={16} />
        </div>
        <div className="nav-icon">
          <ShoppingBag size={16} />
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <Router>
        <div className="app-container">
          <TopNav />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/categories" element={<Categories />} />
            </Routes>
          </main>
        </div>
      </Router>
    </ToastProvider>
  );
}

export default App;
