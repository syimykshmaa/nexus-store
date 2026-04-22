import React from 'react';

export default function ProductCard({ product, onAddToCart, onEdit, onDelete, isManager }) {
  const lowStock = product.stock <= 5;

  return (
    <div className="product-card">
      <div className="product-emoji">{product.image}</div>
      <div className="product-info">
        <span className="product-category">{product.category}</span>
        <h3 className="product-name">{product.name}</h3>
        <p className="product-desc">{product.description}</p>
        <div className="product-footer">
          <span className="product-price">${product.price.toFixed(2)}</span>
          <span className={`stock-badge ${lowStock ? 'low' : ''}`}>
            {product.stock === 0 ? 'Out of stock' : `${product.stock} left`}
          </span>
        </div>
        <div className="product-actions">
          {!isManager && (
            <button
              className="btn-cart"
              disabled={product.stock === 0}
              onClick={() => onAddToCart && onAddToCart(product)}
            >
              {product.stock === 0 ? 'Unavailable' : 'Add to Cart'}
            </button>
          )}
          {isManager && (
            <div className="manager-actions">
              <button className="btn-edit" onClick={() => onEdit && onEdit(product)}>Edit</button>
              <button className="btn-delete" onClick={() => onDelete && onDelete(product.id)}>Delete</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
