import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_BADGE = { admin: '#ef4444', manager: '#f59e0b', user: '#22c55e' };

export default function Navbar() {
  const { user, logout, isAdmin, isManager } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };
  const active = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">◈</span>
          <span className="brand-text">NEXUS<span className="brand-accent">STORE</span></span>
        </Link>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <Link className={`nav-link ${active('/')}`}         to="/"         onClick={() => setMenuOpen(false)}>Shop</Link>
          {user && (
            <Link className={`nav-link ${active('/orders')}`} to="/orders"   onClick={() => setMenuOpen(false)}>My Orders</Link>
          )}
          {isManager() && (
            <Link className={`nav-link ${active('/admin/products')}`} to="/admin/products" onClick={() => setMenuOpen(false)}>Products</Link>
          )}
          {isAdmin() && (
            <>
              <Link className={`nav-link ${active('/admin/orders')}`} to="/admin/orders"   onClick={() => setMenuOpen(false)}>All Orders</Link>
              <Link className={`nav-link ${active('/admin/users')}`}  to="/admin/users"    onClick={() => setMenuOpen(false)}>Users</Link>
            </>
          )}
        </div>

        <div className="navbar-actions">
          {user ? (
            <div className="user-menu">
              <div className="user-pill">
                <span className="user-avatar">{user.name[0]}</span>
                <span className="user-name">{user.name.split(' ')[0]}</span>
                <span className="role-badge" style={{ background: ROLE_BADGE[user.role] }}>{user.role}</span>
              </div>
              <button className="btn-logout" onClick={handleLogout}>Sign out</button>
            </div>
          ) : (
            <div className="auth-links">
              <Link to="/login"    className="btn-ghost">Sign in</Link>
              <Link to="/register" className="btn-primary">Register</Link>
            </div>
          )}
          <button className="hamburger" onClick={() => setMenuOpen(v => !v)}>
            <span/><span/><span/>
          </button>
        </div>
      </div>
    </nav>
  );
}
