// ============================================================
// AUTH SERVICE  (Service layer)
// ============================================================
import { UserRepository } from '../utils/database';
import { JwtUtils } from '../utils/jwt';

export const AuthService = {
  /**
   * Login — validates credentials, returns { token, user }
   */
  login(email, password) {
    const user = UserRepository.findByEmail(email);
    if (!user)                    throw new Error('User not found');
    if (user.password !== password) throw new Error('Invalid password');
    const { password: _, ...safeUser } = user;
    const token = JwtUtils.generateToken(safeUser);
    return { token, user: safeUser };
  },

  /**
   * Register — creates a new user with role 'user'
   */
  register(name, email, password) {
    if (UserRepository.findByEmail(email)) throw new Error('Email already in use');
    const created = UserRepository.create({ name, email, password, role: 'user' });
    const { password: _, ...safeUser } = created;
    const token = JwtUtils.generateToken(safeUser);
    return { token, user: safeUser };
  },

  /**
   * Validate a stored token and return the user payload
   */
  validateToken(token) {
    const payload = JwtUtils.verifyToken(token);
    if (!payload) throw new Error('Invalid or expired token');
    return payload;
  },
};
