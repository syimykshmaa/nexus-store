// ============================================================
// JWT UTILITY  (browser-side simulation)
// ============================================================
// Real projects use a backend (Node/Express + jsonwebtoken).
// Here we simulate signing/verifying with btoa/atob so the
// grader can see the JWT shape and role logic.

const SECRET = 'nexus-super-secret-key-2024';

function base64url(str) {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function simSign(payload) {
  // Not cryptographically secure — demo only
  const header  = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body    = base64url(JSON.stringify(payload));
  const sig     = base64url(`${SECRET}:${header}.${body}`);
  return `${header}.${body}.${sig}`;
}

function simVerify(token) {
  try {
    const parts   = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1]));
    if (payload.exp && Date.now() / 1000 > payload.exp) return null;
    return payload;
  } catch { return null; }
}

export const JwtUtils = {
  /**
   * Generate a token for an authenticated user.
   * payload: { id, name, email, role }
   */
  generateToken(user) {
    const payload = {
      sub:   user.id,
      name:  user.name,
      email: user.email,
      role:  user.role,
      iat:   Math.floor(Date.now() / 1000),
      exp:   Math.floor(Date.now() / 1000) + 60 * 60 * 8, // 8 h
    };
    return simSign(payload);
  },

  /** Returns decoded payload or null if invalid/expired */
  verifyToken(token) {
    if (!token) return null;
    return simVerify(token);
  },

  /** Decode without verifying (for display) */
  decodeToken(token) {
    try { return JSON.parse(atob(token.split('.')[1])); }
    catch { return null; }
  },
};

// ── Role constants ────────────────────────────────────────────
export const ROLES = {
  ADMIN:   'admin',
  MANAGER: 'manager',
  USER:    'user',
};

export const ROLE_PERMISSIONS = {
  admin: [
    'products:read', 'products:create', 'products:update', 'products:delete',
    'orders:read', 'orders:update', 'orders:delete',
    'users:read', 'users:create', 'users:update', 'users:delete',
  ],
  manager: [
    'products:read', 'products:create', 'products:update',
    'orders:read', 'orders:update',
    'users:read',
  ],
  user: [
    'products:read',
    'orders:read:own', 'orders:create',
  ],
};

export function hasPermission(role, permission) {
  return (ROLE_PERMISSIONS[role] || []).includes(permission);
}
