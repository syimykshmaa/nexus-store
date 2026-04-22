import React, { useState, useEffect } from 'react';

const EMOJIS = ['📦','🎧','⌨️','🖥️','📱','⌚','👟','🧘','☕','🎮','📷','🎒','🎵','💡','🔧'];

export default function ProductModal({ product, onSave, onClose }) {
  const isEdit = !!product;
  const [form, setForm] = useState({
    name: '', category: '', price: '', stock: '', description: '', image: '📦',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (product) {
      setForm({
        name:        product.name,
        category:    product.category,
        price:       product.price,
        stock:       product.stock,
        description: product.description,
        image:       product.image || '📦',
      });
    }
  }, [product]);

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.category || !form.price || !form.stock) {
      setError('Please fill in all required fields.');
      return;
    }
    if (isNaN(parseFloat(form.price)) || parseFloat(form.price) < 0) {
      setError('Price must be a positive number.');
      return;
    }
    if (isNaN(parseInt(form.stock)) || parseInt(form.stock) < 0) {
      setError('Stock must be a non-negative integer.');
      return;
    }
    onSave(form);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEdit ? 'Edit Product' : 'Add New Product'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && <div className="form-error">{error}</div>}

          <div className="emoji-picker">
            {EMOJIS.map(em => (
              <button
                key={em} type="button"
                className={`emoji-opt ${form.image === em ? 'selected' : ''}`}
                onClick={() => setForm(f => ({ ...f, image: em }))}
              >{em}</button>
            ))}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Product Name *</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Wireless Mouse" />
            </div>
            <div className="form-group">
              <label>Category *</label>
              <input name="category" value={form.category} onChange={handleChange} placeholder="e.g. Electronics" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Price ($) *</label>
              <input name="price" type="number" step="0.01" min="0" value={form.price} onChange={handleChange} placeholder="0.00" />
            </div>
            <div className="form-group">
              <label>Stock *</label>
              <input name="stock" type="number" min="0" value={form.stock} onChange={handleChange} placeholder="0" />
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={3} placeholder="Short product description…" />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">{isEdit ? 'Save Changes' : 'Create Product'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
