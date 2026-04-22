import React, { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import ProductModal from '../components/ProductModal';
import { ProductService } from '../services/productService';
import { useAuth } from '../context/AuthContext';

export default function AdminProductsPage() {
  const { user }                        = useAuth();
  const [products, setProducts]         = useState([]);
  const [modalOpen, setModalOpen]       = useState(false);
  const [editProduct, setEditProduct]   = useState(null);
  const [toast, setToast]               = useState('');
  const [search, setSearch]             = useState('');
  const [confirm, setConfirm]           = useState(null); // id to delete

  const load = () => setProducts(ProductService.getAllProducts());
  useEffect(load, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const handleCreate = () => { setEditProduct(null); setModalOpen(true); };
  const handleEdit   = (p) => { setEditProduct(p);   setModalOpen(true); };

  const handleSave = (form) => {
    try {
      if (editProduct) {
        ProductService.updateProduct(editProduct.id, form, user.role);
        showToast('✅ Product updated');
      } else {
        ProductService.createProduct(form, user.role);
        showToast('✅ Product created');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast('❌ ' + err.message);
    }
  };

  const handleDelete = (id) => setConfirm(id);
  const confirmDelete = () => {
    try {
      ProductService.deleteProduct(confirm, user.role);
      showToast('🗑 Product deleted');
      setConfirm(null);
      load();
    } catch (err) {
      showToast('❌ ' + err.message);
    }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Product Management</h1>
          <p className="admin-sub">{products.length} products in catalog</p>
        </div>
        <div className="admin-header-actions">
          <input
            className="admin-search"
            placeholder="Search…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button className="btn-primary" onClick={handleCreate}>+ Add Product</button>
        </div>
      </div>

      {/* Stats row */}
      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-icon">📦</span>
          <div><strong>{products.length}</strong><span>Total Products</span></div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">⚠️</span>
          <div><strong>{products.filter(p => p.stock <= 5).length}</strong><span>Low Stock</span></div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">🏷️</span>
          <div><strong>{[...new Set(products.map(p => p.category))].length}</strong><span>Categories</span></div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">💰</span>
          <div>
            <strong>${(products.reduce((s,p) => s + p.price * p.stock, 0)).toFixed(0)}</strong>
            <span>Inventory Value</span>
          </div>
        </div>
      </div>

      <div className="product-grid">
        {filtered.length === 0
          ? <div className="empty-state"><span>📭</span><p>No products found</p></div>
          : filtered.map(p => (
            <ProductCard key={p.id} product={p} isManager onEdit={handleEdit} onDelete={handleDelete} />
          ))
        }
      </div>

      {modalOpen && (
        <ProductModal
          product={editProduct}
          onSave={handleSave}
          onClose={() => setModalOpen(false)}
        />
      )}

      {/* Confirm delete dialog */}
      {confirm && (
        <div className="modal-overlay" onClick={() => setConfirm(null)}>
          <div className="confirm-box" onClick={e => e.stopPropagation()}>
            <h3>Delete Product?</h3>
            <p>This action cannot be undone.</p>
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
