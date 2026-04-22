import React, { useState, useEffect } from 'react';
import { OrderService }   from '../services/orderService';
import { ProductRepository } from '../utils/database';
import { useAuth } from '../context/AuthContext';

const STATUS_COLORS = { pending: '#f59e0b', shipped: '#3b82f6', delivered: '#22c55e', cancelled: '#ef4444' };
const STATUS_ICONS  = { pending: '⏳', shipped: '🚚', delivered: '✅', cancelled: '❌' };

export default function MyOrdersPage() {
  const { user }           = useAuth();
  const [orders, setOrders]= useState([]);

  useEffect(() => {
    const raw = OrderService.getMyOrders(user.id);
    const enriched = raw.map(o => ({
      ...o,
      product: ProductRepository.findById(o.productId),
    }));
    setOrders(enriched);
  }, [user.id]);

  if (orders.length === 0) {
    return (
      <div className="admin-page">
        <div className="admin-header">
          <h1 className="admin-title">My Orders</h1>
        </div>
        <div className="empty-state large">
          <span>📭</span>
          <p>You haven't placed any orders yet.</p>
          <a href="/" className="btn-primary" style={{ textDecoration:'none', display:'inline-block', marginTop:'1rem' }}>
            Start Shopping
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <h1 className="admin-title">My Orders</h1>
          <p className="admin-sub">{orders.length} orders</p>
        </div>
      </div>

      <div className="orders-list">
        {orders.map(o => (
          <div key={o.id} className="order-card">
            <div className="order-card-left">
              <span className="order-emoji">{o.product?.image || '📦'}</span>
              <div className="order-info">
                <strong>{o.product?.name || `Product #${o.productId}`}</strong>
                <span>Qty: {o.quantity} · ${o.totalPrice.toFixed(2)}</span>
                <span className="order-date">{o.createdAt}</span>
              </div>
            </div>
            <div
              className="order-status-badge"
              style={{ background: STATUS_COLORS[o.status] + '22', color: STATUS_COLORS[o.status] }}
            >
              {STATUS_ICONS[o.status]} {o.status}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
