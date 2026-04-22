// ============================================================
// TESTS  (Jest + React Testing Library)
// Run with:  npm test
// ============================================================
import { initDatabase, resetDatabase } from '../utils/database';
import { JwtUtils, hasPermission } from '../utils/jwt';
import { AuthService }    from '../services/authService';
import { ProductService } from '../services/productService';
import { OrderService }   from '../services/orderService';

// Bootstrap localStorage mock (jsdom provides it)
beforeEach(() => {
  localStorage.clear();
  initDatabase();
});

afterEach(() => {
  localStorage.clear();
});

// ── JWT Utils ─────────────────────────────────────────────────
describe('JwtUtils', () => {
  test('generates a token with correct payload', () => {
    const user    = { id: 1, name: 'Alice', email: 'alice@test.com', role: 'admin' };
    const token   = JwtUtils.generateToken(user);
    const payload = JwtUtils.verifyToken(token);
    expect(payload).not.toBeNull();
    expect(payload.role).toBe('admin');
    expect(payload.email).toBe('alice@test.com');
  });

  test('returns null for invalid token', () => {
    expect(JwtUtils.verifyToken('bad.token.here')).toBeNull();
    expect(JwtUtils.verifyToken('')).toBeNull();
    expect(JwtUtils.verifyToken(null)).toBeNull();
  });
});

// ── Role Permissions ──────────────────────────────────────────
describe('hasPermission', () => {
  test('admin can delete products', () => {
    expect(hasPermission('admin', 'products:delete')).toBe(true);
  });
  test('manager cannot delete products', () => {
    expect(hasPermission('manager', 'products:delete')).toBe(false);
  });
  test('manager can create products', () => {
    expect(hasPermission('manager', 'products:create')).toBe(true);
  });
  test('user can only read products', () => {
    expect(hasPermission('user', 'products:read')).toBe(true);
    expect(hasPermission('user', 'products:create')).toBe(false);
  });
  test('unknown role has no permissions', () => {
    expect(hasPermission('guest', 'products:read')).toBe(false);
  });
});

// ── Auth Service ──────────────────────────────────────────────
describe('AuthService', () => {
  test('logs in with correct credentials', () => {
    const result = AuthService.login('admin@nexus.com', 'admin123');
    expect(result.user.role).toBe('admin');
    expect(result.token).toBeTruthy();
    expect(result.user.password).toBeUndefined(); // password stripped
  });

  test('throws on wrong password', () => {
    expect(() => AuthService.login('admin@nexus.com', 'wrongpass')).toThrow('Invalid password');
  });

  test('throws on unknown email', () => {
    expect(() => AuthService.login('nobody@test.com', 'pass')).toThrow('User not found');
  });

  test('registers a new user with role user', () => {
    const result = AuthService.register('Jane', 'jane@test.com', 'secret123');
    expect(result.user.role).toBe('user');
    expect(result.token).toBeTruthy();
  });

  test('prevents duplicate email registration', () => {
    expect(() => AuthService.register('Dup', 'admin@nexus.com', 'pass')).toThrow('Email already in use');
  });
});

// ── Product Service ───────────────────────────────────────────
describe('ProductService', () => {
  test('returns all seeded products', () => {
    const products = ProductService.getAllProducts();
    expect(products.length).toBeGreaterThanOrEqual(6);
  });

  test('admin can create a product', () => {
    const p = ProductService.createProduct({
      name: 'Test Item', category: 'Test', price: 9.99, stock: 10, description: 'desc', image: '🧪'
    }, 'admin');
    expect(p.id).toBeTruthy();
    expect(p.name).toBe('Test Item');
  });

  test('user cannot create a product', () => {
    expect(() => ProductService.createProduct(
      { name: 'X', category: 'Y', price: 1, stock: 1 }, 'user'
    )).toThrow('Access denied');
  });

  test('admin can delete a product', () => {
    const before = ProductService.getAllProducts().length;
    ProductService.deleteProduct(1, 'admin');
    expect(ProductService.getAllProducts().length).toBe(before - 1);
  });

  test('manager cannot delete a product', () => {
    expect(() => ProductService.deleteProduct(1, 'manager')).toThrow('Access denied');
  });

  test('throws when product not found', () => {
    expect(() => ProductService.getProductById(9999)).toThrow('Product not found');
  });

  test('manager can update a product', () => {
    const updated = ProductService.updateProduct(1, { price: 49.99 }, 'manager');
    expect(updated.price).toBe(49.99);
  });
});

// ── Order Service ─────────────────────────────────────────────
describe('OrderService', () => {
  test('user can place an order', () => {
    const order = OrderService.createOrder(3, 5, 1); // user #3 orders yoga mat
    expect(order.status).toBe('pending');
    expect(order.userId).toBe(3);
  });

  test('stock decreases after order', () => {
    const before = ProductService.getProductById(5).stock;
    OrderService.createOrder(3, 5, 2);
    const after  = ProductService.getProductById(5).stock;
    expect(after).toBe(before - 2);
  });

  test('throws when stock insufficient', () => {
    expect(() => OrderService.createOrder(3, 4, 1000)).toThrow('Not enough stock');
  });

  test('admin can view all orders', () => {
    const orders = OrderService.getAllOrders('admin');
    expect(Array.isArray(orders)).toBe(true);
  });

  test('user cannot view all orders', () => {
    expect(() => OrderService.getAllOrders('user')).toThrow('Access denied');
  });

  test('admin can update order status', () => {
    const updated = OrderService.updateOrderStatus(1, 'shipped', 'admin');
    expect(updated.status).toBe('shipped');
  });
});
