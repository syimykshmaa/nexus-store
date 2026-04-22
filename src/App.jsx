import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider }  from './context/AuthContext';
import { CartProvider }  from './context/CartContext';
import { initDatabase }  from './utils/database';
import ProtectedRoute    from './components/ProtectedRoute';
import Navbar            from './components/Navbar';

// Pages
import ShopPage          from './pages/ShopPage';
import LoginPage         from './pages/LoginPage';
import RegisterPage      from './pages/RegisterPage';
import MyOrdersPage      from './pages/MyOrdersPage';
import AdminProductsPage from './pages/AdminProductsPage';
import AdminOrdersPage   from './pages/AdminOrdersPage';
import AdminUsersPage    from './pages/AdminUsersPage';
import UnauthorizedPage  from './pages/UnauthorizedPage';

function AppShell() {
  useEffect(() => { initDatabase(); }, []);

  return (
    <BrowserRouter>
      <Navbar />
      <main className="main-content">
        <Routes>
          {/* Public */}
          <Route path="/"         element={<ShopPage />} />
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          {/* Authenticated users */}
          <Route path="/orders" element={
            <ProtectedRoute><MyOrdersPage /></ProtectedRoute>
          } />

          {/* Manager + Admin */}
          <Route path="/admin/products" element={
            <ProtectedRoute roles={['admin','manager']}><AdminProductsPage /></ProtectedRoute>
          } />
          <Route path="/admin/orders" element={
            <ProtectedRoute roles={['admin','manager']}><AdminOrdersPage /></ProtectedRoute>
          } />

          {/* Admin only */}
          <Route path="/admin/users" element={
            <ProtectedRoute roles={['admin']}><AdminUsersPage /></ProtectedRoute>
          } />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppShell />
      </CartProvider>
    </AuthProvider>
  );
}
