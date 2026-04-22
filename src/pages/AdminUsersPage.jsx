import React, { useState, useEffect } from 'react';
import { UserService } from '../services/userService';
import { useAuth } from '../context/AuthContext';

const ROLE_COLORS = { admin: '#ef4444', manager: '#f59e0b', user: '#22c55e' };

export default function AdminUsersPage() {
  const { user }             = useAuth();
  const [users,  setUsers]   = useState([]);
  const [toast,  setToast]   = useState('');
  const [confirm, setConfirm]= useState(null);
  const [editingRole, setEditingRole] = useState(null); // { id, role }

  const load = () => {
    try { setUsers(UserService.getAllUsers(user.role)); }
    catch (err) { setToast('❌ ' + err.message); }
  };
  useEffect(load, []);

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const handleRoleChange = (id, role) => {
    try {
      UserService.updateUser(id, { role }, user.role);
      showToast('✅ Role updated');
      setEditingRole(null);
      load();
    } catch (err) { showToast('❌ ' + err.message); }
  };

  const handleDelete = (id) => {
    if (id === user.id) { showToast('❌ Cannot delete your own account'); return; }
    setConfirm(id);
  };

  const confirmDelete = () => {
    try {
      UserService.deleteUser(confirm, user.role);
      showToast('🗑 User deleted');
      setConfirm(null);
      load();
    } catch (err) { showToast('❌ ' + err.message); }
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <h1 className="admin-title">User Management</h1>
          <p className="admin-sub">{users.length} registered users</p>
        </div>
      </div>

      <div className="stats-row">
        {['admin','manager','user'].map(role => (
          <div key={role} className="stat-card">
            <span className="status-dot" style={{ background: ROLE_COLORS[role] }}/>
            <div>
              <strong>{users.filter(u => u.role === role).length}</strong>
              <span style={{ textTransform:'capitalize' }}>{role}s</span>
            </div>
          </div>
        ))}
        <div className="stat-card">
          <span className="stat-icon">👥</span>
          <div><strong>{users.length}</strong><span>Total</span></div>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr><th>#</th><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className={u.id === user.id ? 'current-user-row' : ''}>
                <td>#{u.id}</td>
                <td>
                  <div className="user-cell">
                    <span className="user-avatar-sm">{u.name[0]}</span>
                    {u.name} {u.id === user.id && <span className="you-badge">you</span>}
                  </div>
                </td>
                <td>{u.email}</td>
                <td>
                  {editingRole?.id === u.id ? (
                    <div className="role-edit">
                      <select
                        value={editingRole.role}
                        onChange={e => setEditingRole({ id: u.id, role: e.target.value })}
                      >
                        <option value="user">user</option>
                        <option value="manager">manager</option>
                        <option value="admin">admin</option>
                      </select>
                      <button className="btn-sm" onClick={() => handleRoleChange(u.id, editingRole.role)}>Save</button>
                      <button className="btn-sm-ghost" onClick={() => setEditingRole(null)}>✕</button>
                    </div>
                  ) : (
                    <span className="role-tag" style={{ background: ROLE_COLORS[u.role] + '22', color: ROLE_COLORS[u.role] }}>
                      {u.role}
                    </span>
                  )}
                </td>
                <td>{u.createdAt}</td>
                <td>
                  <div className="row-actions">
                    {u.id !== user.id && (
                      <>
                        <button className="btn-sm" onClick={() => setEditingRole({ id: u.id, role: u.role })}>Edit Role</button>
                        <button className="btn-sm-danger" onClick={() => handleDelete(u.id)}>Delete</button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {confirm && (
        <div className="modal-overlay" onClick={() => setConfirm(null)}>
          <div className="confirm-box" onClick={e => e.stopPropagation()}>
            <h3>Delete User?</h3>
            <p>This will permanently remove the user.</p>
            <div className="confirm-actions">
              <button className="btn-ghost" onClick={() => setConfirm(null)}>Cancel</button>
              <button className="btn-danger" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
