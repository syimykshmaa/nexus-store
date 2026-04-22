import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function UnauthorizedPage() {
  const { user } = useAuth();
  return (
    <div className="error-page">
      <div className="error-card">
        <span className="error-icon">🚫</span>
        <h1>Access Denied</h1>
        <p>You don't have permission to view this page.</p>
        <p className="error-sub">Logged in as <strong>{user?.role || 'guest'}</strong></p>
        <Link to="/" className="btn-primary">Back to Shop</Link>
      </div>
    </div>
  );
}
