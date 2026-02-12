import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAdmin, isAuthenticated, login, signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showAuthBar, setShowAuthBar] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ email: '', password: '', fullName: '' });

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMenuOpen(false);
  };

  const handleAuthToggle = (mode = 'login') => {
    setAuthMode(mode);
    setShowAuthBar((s) => (s && authMode === mode ? false : true));
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      if (authMode === 'login') {
        await login({ email: authForm.email, password: authForm.password });
      } else {
        await signup({ fullName: authForm.fullName, email: authForm.email, password: authForm.password });
      }
      setShowAuthBar(false);
      setAuthForm({ email: '', password: '', fullName: '' });
    } catch (err) {
      // errors handled in pages; keep navbar minimal
      console.error('Auth error', err);
    }
  };

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/products" className="navbar-brand">
          <span className="brand-icon">◆</span>
          <span className="brand-name">ShopSphere</span>
        </Link>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/products" className={`nav-link ${isActive('/products') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
            Products
          </Link>
          {isAuthenticated && (
            <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
              Dashboard
            </Link>
          )}
          {isAdmin && (
            <Link to="/admin" className={`nav-link nav-link-admin ${isActive('/admin') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
              Admin Panel
            </Link>
          )}
        </div>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <div className="user-menu">
              <div className="user-avatar">
                {user?.fullName?.charAt(0).toUpperCase()}
              </div>
              <div className="user-info">
                <span className="user-name">{user?.fullName}</span>
                <span className={`badge ${user?.role === 'ADMIN' ? 'badge-admin' : 'badge-user'}`}>
                  {user?.role}
                </span>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <div className="auth-area">
              <div className="auth-actions">
                <button className="btn btn-secondary btn-sm" onClick={() => handleAuthToggle('login')}>Login</button>
                <button className="btn btn-primary btn-sm" onClick={() => handleAuthToggle('signup')}>Sign Up</button>
              </div>
              {showAuthBar && (
                <form className="nav-auth-bar" onSubmit={handleAuthSubmit}>
                  {authMode === 'signup' && (
                    <input className="nav-auth-input" placeholder="Full name" value={authForm.fullName} onChange={(e) => setAuthForm({ ...authForm, fullName: e.target.value })} required />
                  )}
                  <input className="nav-auth-input" type="email" placeholder="Email" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} required />
                  <input className="nav-auth-input" type="password" placeholder="Password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} required />
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn btn-primary btn-sm" type="submit">{authMode === 'login' ? 'Login' : 'Create'}</button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowAuthBar(false)}>Cancel</button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
          <span></span><span></span><span></span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;

