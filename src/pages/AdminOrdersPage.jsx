import React, { useState, useEffect } from 'react';
import { OrderService } from '../services/orderService';
import { useAuth } from '../context/AuthContext';

const STATUS_COLORS = { pending: '#f59e0b', shipped: '#3b82f6', delivered: '#22c55e', cancelled: '#ef4444' };
const STATUSES = ['pending', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrdersPage() {
  const { user }              = useAuth();
  const [orders, setOrders]   = useState([]);
  const [toast,  setToast]    = useState('');

  const load = () => {
    try { setOrders(OrderService.getAllOrders(user.role)); }
    catch (err) { setToast('❌ ' + err.message); }
  };
  useEffect(load, []);

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const handleStatus = (orderId, status) => {
    try {
      OrderService.updateOrderStatus(orderId, status, user.role);
      showToast('✅ Status updated');
      load();
    } catch (err) { showToast('❌ ' + err.message); }
  };

  const handleDelete = (orderId) => {
    try {
      OrderService.deleteOrder(orderId, user.role);
      showToast('🗑 Order deleted');
      load();
    } catch (err) { showToast('❌ ' + err.message); }
  };

  const total = orders.reduce((s, o) => s + o.totalPrice, 0);

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Order Management</h1>
          <p className="admin-sub">{orders.length} orders · ${total.toFixed(2)} revenue</p>
        </div>
      </div>

      <div className="stats-row">
        {STATUSES.map(s => (
          <div key={s} className="stat-card">
            <span className="status-dot" style={{ background: STATUS_COLORS[s] }} />
            <div>
              <strong>{orders.filter(o => o.status === s).length}</strong>
              <span style={{ textTransform: 'capitalize' }}>{s}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th><th>Customer</th><th>Product</th><th>Qty</th>
              <th>Total</th><th>Date</th><th>Status</th>
              {user.role === 'admin' && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && (
              <tr><td colSpan={8} className="empty-td">No orders yet</td></tr>
            )}
            {orders.map(o => (
              <tr key={o.id}>
                <td>#{o.id}</td>
                <td>{o.user?.name || `User #${o.userId}`}</td>
                <td>{o.product ? `${o.product.image} ${o.product.name}` : `#${o.productId}`}</td>
                <td>{o.quantity}</td>
                <td>${o.totalPrice.toFixed(2)}</td>
                <td>{o.createdAt}</td>
                <td>
                  <select
                    className="status-select"
                    value={o.status}
                    style={{ borderColor: STATUS_COLORS[o.status] }}
                    onChange={e => handleStatus(o.id, e.target.value)}
                  >
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
                {user.role === 'admin' && (
                  <td>
                    <button className="btn-sm-danger" onClick={() => handleDelete(o.id)}>Delete</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
