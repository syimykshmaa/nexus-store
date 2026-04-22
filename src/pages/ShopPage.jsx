import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { ProductService } from '../services/productService';
import { OrderService }   from '../services/orderService';
import { useAuth }  from '../context/AuthContext';
import { useCart }  from '../context/CartContext';

export default function ShopPage() {
  const { user }                   = useAuth();
  const { addItem, items, totalItems, totalPrice, removeItem, updateQty, clearCart } = useCart();
  const navigate                   = useNavigate();
  const [products,    setProducts]  = useState([]);
  const [categories,  setCategories]= useState(['All']);
  const [active,      setActive]    = useState('All');
  const [search,      setSearch]    = useState('');
  const [cartOpen,    setCartOpen]  = useState(false);
  const [toast,       setToast]     = useState('');
  const [orderLoading, setOrderLoading] = useState(false);

  useEffect(() => {
    const all  = ProductService.getAllProducts();
    setProducts(all);
    setCategories(['All', ...ProductService.getCategories()]);
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const handleAddToCart = (product) => {
    if (!user) { navigate('/login'); return; }
    addItem(product);
    showToast(`${product.image} ${product.name} added to cart`);
  };

  const handleCheckout = async () => {
    if (!user) { navigate('/login'); return; }
    setOrderLoading(true);
    try {
      for (const item of items) {
        OrderService.createOrder(user.id, item.id, item.qty);
      }
      clearCart();
      setCartOpen(false);
      showToast('✅ Order placed successfully!');
      // Refresh stock
      setProducts(ProductService.getAllProducts());
    } catch (err) {
      showToast('❌ ' + err.message);
    } finally {
      setOrderLoading(false);
    }
  };

  const filtered = products
    .filter(p => active === 'All' || p.category === active)
    .filter(p => p.name.toLowerCase().includes(search.toLowerCase()) ||
                 p.category.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="shop-page">
      {/* Hero */}
      <div className="shop-hero">
        <h1 className="hero-title">Discover <span className="brand-accent">Premium</span> Products</h1>
        <p className="hero-sub">Curated selection, unbeatable prices</p>
        <div className="search-bar">
          <span className="search-icon">⌕</span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search products…"
          />
          {search && <button className="search-clear" onClick={() => setSearch('')}>✕</button>}
        </div>
      </div>

      {/* Category filter */}
      <div className="category-bar">
        {categories.map(cat => (
          <button
            key={cat}
            className={`cat-chip ${active === cat ? 'active' : ''}`}
            onClick={() => setActive(cat)}
          >{cat}</button>
        ))}
      </div>

      {/* Grid */}
      <div className="product-grid">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <span>🔍</span>
            <p>No products found</p>
          </div>
        ) : filtered.map(p => (
          <ProductCard key={p.id} product={p} onAddToCart={handleAddToCart} />
        ))}
      </div>

      {/* Floating cart button */}
      {user && totalItems > 0 && (
        <button className="cart-fab" onClick={() => setCartOpen(true)}>
          🛒 <span className="cart-count">{totalItems}</span>
          <span className="cart-total">${totalPrice.toFixed(2)}</span>
        </button>
      )}

      {/* Cart sidebar */}
      {cartOpen && (
        <div className="cart-overlay" onClick={() => setCartOpen(false)}>
          <div className="cart-panel" onClick={e => e.stopPropagation()}>
            <div className="cart-header">
              <h2>Your Cart</h2>
              <button onClick={() => setCartOpen(false)}>✕</button>
            </div>
            <div className="cart-items">
              {items.map(item => (
                <div key={item.id} className="cart-item">
                  <span className="ci-emoji">{item.image}</span>
                  <div className="ci-info">
                    <span className="ci-name">{item.name}</span>
                    <span className="ci-price">${(item.price * item.qty).toFixed(2)}</span>
                  </div>
                  <div className="ci-qty">
                    <button onClick={() => updateQty(item.id, item.qty - 1)}>−</button>
                    <span>{item.qty}</span>
                    <button onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
                  </div>
                  <button className="ci-remove" onClick={() => removeItem(item.id)}>🗑</button>
                </div>
              ))}
            </div>
            <div className="cart-footer">
              <div className="cart-total-row">
                <span>Total</span>
                <strong>${totalPrice.toFixed(2)}</strong>
              </div>
              <button className="btn-primary btn-full" onClick={handleCheckout} disabled={orderLoading}>
                {orderLoading ? 'Placing order…' : 'Place Order'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
