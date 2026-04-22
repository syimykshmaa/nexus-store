// ============================================================
// USER SERVICE  (Service layer)
// ============================================================
import { UserRepository } from '../utils/database';
import { hasPermission } from '../utils/jwt';

export const UserService = {
  getAllUsers(role) {
    if (!hasPermission(role, 'users:read'))
      throw new Error('Access denied');
    return UserRepository.findAll().map(({ password: _, ...u }) => u);
  },

  createUser(data, role) {
    if (!hasPermission(role, 'users:create'))
      throw new Error('Access denied');
    if (UserRepository.findByEmail(data.email))
      throw new Error('Email already in use');
    const user = UserRepository.create(data);
    const { password: _, ...safeUser } = user;
    return safeUser;
  },

  updateUser(id, patch, role) {
    if (!hasPermission(role, 'users:update'))
      throw new Error('Access denied');
    const updated = UserRepository.update(Number(id), patch);
    if (!updated) throw new Error('User not found');
    const { password: _, ...safeUser } = updated;
    return safeUser;
  },

  deleteUser(id, role) {
    if (!hasPermission(role, 'users:delete'))
      throw new Error('Access denied');
    UserRepository.delete(Number(id));
    return { success: true };
  },
};
