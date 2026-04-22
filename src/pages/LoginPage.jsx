import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form,  setForm]  = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const QUICK_FILL = [
    { label: 'Admin',   email: 'admin@nexus.com',   password: 'admin123'   },
    { label: 'Manager', email: 'manager@nexus.com', password: 'manager123' },
    { label: 'User',    email: 'user@nexus.com',    password: 'user123'    },
  ];

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <span className="brand-icon-lg">◈</span>
          <h1>NEXUS<span className="brand-accent">STORE</span></h1>
          <p className="auth-subtitle">Sign in to your account</p>
        </div>

        <div className="quick-fill">
          <p className="quick-fill-label">Quick Demo Login:</p>
          <div className="quick-fill-btns">
            {QUICK_FILL.map(q => (
              <button key={q.label} type="button" className={`qf-btn qf-${q.label.toLowerCase()}`}
                onClick={() => setForm({ email: q.email, password: q.password })}>
                {q.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="form-error">{error}</div>}
          <div className="form-group">
            <label>Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange}
              placeholder="you@example.com" required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input name="password" type="password" value={form.password} onChange={handleChange}
              placeholder="••••••••" required />
          </div>
          <button type="submit" className="btn-primary btn-full" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p className="auth-switch">
          No account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
}
