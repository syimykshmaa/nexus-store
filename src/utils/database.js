// ============================================================
// DATABASE LAYER (simulates SQL tables in localStorage)
// Tables: users, products, orders
// ============================================================

const DB_KEYS = {
  USERS: 'nexus_db_users',
  PRODUCTS: 'nexus_db_products',
  ORDERS: 'nexus_db_orders',
};

// ── Seed data ────────────────────────────────────────────────
const SEED_USERS = [
  { id: 1, name: 'Alice Admin',   email: 'admin@nexus.com',   password: 'admin123',   role: 'admin',   createdAt: '2024-01-01' },
  { id: 2, name: 'Mark Manager',  email: 'manager@nexus.com', password: 'manager123', role: 'manager', createdAt: '2024-01-02' },
  { id: 3, name: 'Bob Buyer',     email: 'user@nexus.com',    password: 'user123',    role: 'user',    createdAt: '2024-01-03' },
];

const SEED_PRODUCTS = [
  { id: 1, name: 'Wireless Headphones', category: 'Electronics', price: 89.99,  stock: 42, description: 'Premium noise-cancelling headphones with 30h battery life.', image: '🎧', createdBy: 1, createdAt: '2024-01-10' },
  { id: 2, name: 'Mechanical Keyboard',  category: 'Electronics', price: 129.99, stock: 18, description: 'Tactile switches, RGB backlight, compact TKL layout.', image: '⌨️', createdBy: 1, createdAt: '2024-01-11' },
  { id: 3, name: 'Running Shoes',        category: 'Sports',      price: 74.99,  stock: 55, description: 'Lightweight trail runners with carbon-fibre midsole.', image: '👟', createdBy: 2, createdAt: '2024-01-12' },
  { id: 4, name: 'Coffee Maker Pro',     category: 'Kitchen',     price: 149.00, stock: 9,  description: 'Programmable drip machine with thermal carafe.', image: '☕', createdBy: 2, createdAt: '2024-01-13' },
  { id: 5, name: 'Yoga Mat',             category: 'Sports',      price: 34.99,  stock: 70, description: '6mm thick non-slip eco-rubber, 183 × 61 cm.', image: '🧘', createdBy: 1, createdAt: '2024-01-14' },
  { id: 6, name: 'Smart Watch',          category: 'Electronics', price: 199.99, stock: 25, description: 'Health monitoring, GPS, 7-day battery, water-resistant.', image: '⌚', createdBy: 2, createdAt: '2024-01-15' },
];

const SEED_ORDERS = [
  { id: 1, userId: 3, productId: 1, quantity: 1, totalPrice: 89.99,  status: 'delivered', createdAt: '2024-02-01' },
  { id: 2, userId: 3, productId: 3, quantity: 2, totalPrice: 149.98, status: 'shipped',   createdAt: '2024-02-10' },
];

// ── Generic helpers ──────────────────────────────────────────
function read(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch { return []; }
}
function write(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}
function nextId(arr) {
  return arr.length ? Math.max(...arr.map(r => r.id)) + 1 : 1;
}

// ── Bootstrap ────────────────────────────────────────────────
export function initDatabase() {
  if (!localStorage.getItem(DB_KEYS.USERS))    write(DB_KEYS.USERS,    SEED_USERS);
  if (!localStorage.getItem(DB_KEYS.PRODUCTS)) write(DB_KEYS.PRODUCTS, SEED_PRODUCTS);
  if (!localStorage.getItem(DB_KEYS.ORDERS))   write(DB_KEYS.ORDERS,   SEED_ORDERS);
}

export function resetDatabase() {
  write(DB_KEYS.USERS,    SEED_USERS);
  write(DB_KEYS.PRODUCTS, SEED_PRODUCTS);
  write(DB_KEYS.ORDERS,   SEED_ORDERS);
}

// ── User Repository ──────────────────────────────────────────
export const UserRepository = {
  findAll:          ()     => read(DB_KEYS.USERS),
  findById:         (id)   => read(DB_KEYS.USERS).find(u => u.id === id) || null,
  findByEmail:      (email)=> read(DB_KEYS.USERS).find(u => u.email === email) || null,
  create(data) {
    const users = read(DB_KEYS.USERS);
    const user  = { ...data, id: nextId(users), createdAt: new Date().toISOString().split('T')[0] };
    write(DB_KEYS.USERS, [...users, user]);
    return user;
  },
  update(id, patch) {
    const users   = read(DB_KEYS.USERS);
    const updated = users.map(u => u.id === id ? { ...u, ...patch } : u);
    write(DB_KEYS.USERS, updated);
    return updated.find(u => u.id === id);
  },
  delete(id) {
    const users = read(DB_KEYS.USERS).filter(u => u.id !== id);
    write(DB_KEYS.USERS, users);
  },
};

// ── Product Repository ───────────────────────────────────────
export const ProductRepository = {
  findAll:    ()       => read(DB_KEYS.PRODUCTS),
  findById:   (id)     => read(DB_KEYS.PRODUCTS).find(p => p.id === id) || null,
  findByCategory: (cat)=> read(DB_KEYS.PRODUCTS).filter(p => p.category === cat),
  create(data) {
    const products = read(DB_KEYS.PRODUCTS);
    const product  = { ...data, id: nextId(products), createdAt: new Date().toISOString().split('T')[0] };
    write(DB_KEYS.PRODUCTS, [...products, product]);
    return product;
  },
  update(id, patch) {
    const products = read(DB_KEYS.PRODUCTS);
    const updated  = products.map(p => p.id === id ? { ...p, ...patch } : p);
    write(DB_KEYS.PRODUCTS, updated);
    return updated.find(p => p.id === id);
  },
  delete(id) {
    const products = read(DB_KEYS.PRODUCTS).filter(p => p.id !== id);
    write(DB_KEYS.PRODUCTS, products);
  },
};

// ── Order Repository ─────────────────────────────────────────
export const OrderRepository = {
  findAll:        ()       => read(DB_KEYS.ORDERS),
  findById:       (id)     => read(DB_KEYS.ORDERS).find(o => o.id === id) || null,
  findByUserId:   (uid)    => read(DB_KEYS.ORDERS).filter(o => o.userId === uid),
  findByProductId:(pid)    => read(DB_KEYS.ORDERS).filter(o => o.productId === pid),
  // join with user + product
  findAllWithDetails() {
    const orders   = read(DB_KEYS.ORDERS);
    const users    = read(DB_KEYS.USERS);
    const products = read(DB_KEYS.PRODUCTS);
    return orders.map(o => ({
      ...o,
      user:    users.find(u => u.id === o.userId)    || null,
      product: products.find(p => p.id === o.productId) || null,
    }));
  },
  create(data) {
    const orders = read(DB_KEYS.ORDERS);
    const order  = { ...data, id: nextId(orders), createdAt: new Date().toISOString().split('T')[0] };
    write(DB_KEYS.ORDERS, [...orders, order]);
    return order;
  },
  update(id, patch) {
    const orders  = read(DB_KEYS.ORDERS);
    const updated = orders.map(o => o.id === id ? { ...o, ...patch } : o);
    write(DB_KEYS.ORDERS, updated);
    return updated.find(o => o.id === id);
  },
  delete(id) {
    const orders = read(DB_KEYS.ORDERS).filter(o => o.id !== id);
    write(DB_KEYS.ORDERS, orders);
  },
};
