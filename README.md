# ◈ NexusStore

> A full-stack online store with JWT authentication, role-based access control, and a clean React UI.

---

## 👥 Team Members & Roles

| Name | Role |
|------|------|
| *(Your Name)* | Full-Stack Developer |
| *(Partner)* | UI/UX & Testing |

---

## 📌 Project Description

**NexusStore** is a role-based e-commerce platform where:
- **Admins** can manage products, orders, and users
- **Managers** can manage products and view/update orders
- **Users (Buyers)** can browse products, add to cart, and place orders

---

## 🗂️ API / Service List

| Layer | File | Responsibility |
|-------|------|----------------|
| **Repository** | `utils/database.js` | CRUD on localStorage (simulates DB) |
| **Service** | `services/authService.js` | Login, register, token validation |
| **Service** | `services/productService.js` | Product CRUD with permission checks |
| **Service** | `services/orderService.js` | Order creation, status updates |
| **Service** | `services/userService.js` | User management (admin only) |
| **Util** | `utils/jwt.js` | JWT generation, verification, role permissions |
| **Context** | `context/AuthContext.jsx` | Global auth state |
| **Context** | `context/CartContext.jsx` | Shopping cart state |

---

## 🏗️ Backend Architecture

```
Controller (React Pages)
    │
    ▼
Service Layer (authService, productService, orderService, userService)
    │
    ▼
Repository Layer (UserRepository, ProductRepository, OrderRepository)
    │
    ▼
Database (localStorage — simulates 3 SQL tables)
```

### Tables (simulated)
| Table | Fields |
|-------|--------|
| `users` | id, name, email, password, role, createdAt |
| `products` | id, name, category, price, stock, description, image, createdBy, createdAt |
| `orders` | id, userId, productId, quantity, totalPrice, status, createdAt |

**Relationships:**
- `orders.userId → users.id` (many-to-one)
- `orders.productId → products.id` (many-to-one)

---

## 🔐 Security (JWT + Roles)

### Roles
| Role | Permissions |
|------|-------------|
| **admin** | Full access: products, orders, users CRUD |
| **manager** | Products (read/create/update), Orders (read/update), Users (read) |
| **user** | Products (read), own Orders (read/create) |

### JWT Flow
1. User submits credentials → `AuthService.login()`
2. Token generated with `JwtUtils.generateToken()` (payload: id, name, email, role, exp)
3. Token stored in `localStorage`
4. On each request, `AuthContext` validates token and exposes `user` globally
5. `ProtectedRoute` checks role before rendering pages
6. Service layer calls `hasPermission(role, action)` before every mutation

### Demo Credentials
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@nexus.com | admin123 |
| Manager | manager@nexus.com | manager123 |
| User | user@nexus.com | user123 |

---

## 🖥️ Frontend Structure

```
src/
├── components/
│   ├── Navbar.jsx          # Navigation with role-aware links
│   ├── ProductCard.jsx     # Product display (buyer + manager modes)
│   ├── ProductModal.jsx    # Create/edit product form
│   └── ProtectedRoute.jsx  # Auth + role guard for routes
├── context/
│   ├── AuthContext.jsx     # JWT-based auth state
│   └── CartContext.jsx     # Shopping cart state
├── pages/
│   ├── ShopPage.jsx        # Buyer: browse, search, filter, cart
│   ├── LoginPage.jsx       # Auth: sign in
│   ├── RegisterPage.jsx    # Auth: register
│   ├── MyOrdersPage.jsx    # User: view own orders
│   ├── AdminProductsPage.jsx  # Manager/Admin: product CRUD
│   ├── AdminOrdersPage.jsx    # Manager/Admin: order management
│   ├── AdminUsersPage.jsx     # Admin: user management
│   └── UnauthorizedPage.jsx   # 403 page
├── services/
│   ├── authService.js
│   ├── productService.js
│   ├── orderService.js
│   └── userService.js
├── utils/
│   ├── database.js         # Repository layer
│   └── jwt.js              # JWT utilities & permissions
├── tests/
│   └── services.test.js    # 20+ unit tests
├── App.jsx                 # Router + providers
├── index.js                # Entry point
└── styles.css              # Global dark-theme styles
```

---

## ⚙️ Frontend Setup

### Prerequisites
- Node.js ≥ 18
- npm ≥ 9

### Install & Run

```bash
# Clone / extract the project
cd nexus-store

# Install dependencies
npm install

# Start development server
npm start
# → Opens http://localhost:3000

# Run tests
npm test

# Build for production
npm run build
```

---

## 🧪 Testing

Tests are in `src/tests/services.test.js` using **Jest** + **React Testing Library**.

```bash
npm test
```

**Coverage:**
- ✅ JWT token generation and verification
- ✅ Role permission checks (5 tests)
- ✅ AuthService: login, register, validation (5 tests)
- ✅ ProductService: CRUD with role guards (6 tests)
- ✅ OrderService: create order, stock decrement, access control (5 tests)

**Total: 20+ test cases**

---

## 🎯 Feature Checklist

- [x] JWT authentication (login / register / logout)
- [x] Role-based routing (`ProtectedRoute`)
- [x] Permission checks at service layer
- [x] Product CRUD (admin/manager)
- [x] Order placement with stock management
- [x] Order status management (admin/manager)
- [x] User management (admin)
- [x] Shopping cart
- [x] Product search & category filter
- [x] Responsive design (mobile-friendly)
- [x] Dark industrial UI theme
- [x] 20+ unit tests

---

## 🖼️ Pages Overview

| Route | Access | Description |
|-------|--------|-------------|
| `/` | Public | Shop — browse products |
| `/login` | Public | Sign in |
| `/register` | Public | Create account |
| `/orders` | User+ | View own orders |
| `/admin/products` | Manager+ | Product management |
| `/admin/orders` | Manager+ | Order management |
| `/admin/users` | Admin | User management |
| `/unauthorized` | — | 403 page |
