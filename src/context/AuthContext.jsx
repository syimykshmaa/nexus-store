// ============================================================
// AUTH CONTEXT  (React global state)
// ============================================================
import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthService } from '../services/authService';
import { JwtUtils } from '../utils/jwt';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [token,   setToken]   = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('nexus_token');
    if (storedToken) {
      try {
        const payload = AuthService.validateToken(storedToken);
        setToken(storedToken);
        setUser({ id: payload.sub, name: payload.name, email: payload.email, role: payload.role });
      } catch {
        localStorage.removeItem('nexus_token');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { token: t, user: u } = AuthService.login(email, password);
    localStorage.setItem('nexus_token', t);
    setToken(t);
    setUser(u);
    return u;
  };

  const register = async (name, email, password) => {
    const { token: t, user: u } = AuthService.register(name, email, password);
    localStorage.setItem('nexus_token', t);
    setToken(t);
    setUser(u);
    return u;
  };

  const logout = () => {
    localStorage.removeItem('nexus_token');
    setToken(null);
    setUser(null);
  };

  const isAdmin   = () => user?.role === 'admin';
  const isManager = () => user?.role === 'manager' || user?.role === 'admin';
  const isUser    = () => !!user;

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, isAdmin, isManager, isUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
