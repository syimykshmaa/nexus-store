// ============================================================
// ORDER SERVICE  (Service layer)
// ============================================================
import { OrderRepository, ProductRepository } from '../utils/database';
import { hasPermission } from '../utils/jwt';

export const OrderService = {
  getAllOrders(role) {
    if (!hasPermission(role, 'orders:read'))
      throw new Error('Access denied');
    return OrderRepository.findAllWithDetails();
  },

  getMyOrders(userId) {
    return OrderRepository.findByUserId(Number(userId));
  },

  createOrder(userId, productId, quantity) {
    const product = ProductRepository.findById(Number(productId));
    if (!product)           throw new Error('Product not found');
    if (product.stock < quantity) throw new Error('Not enough stock');
    const totalPrice = product.price * quantity;
    // Decrement stock
    ProductRepository.update(Number(productId), { stock: product.stock - quantity });
    return OrderRepository.create({
      userId:     Number(userId),
      productId:  Number(productId),
      quantity:   Number(quantity),
      totalPrice: parseFloat(totalPrice.toFixed(2)),
      status:     'pending',
    });
  },

  updateOrderStatus(orderId, status, role) {
    if (!hasPermission(role, 'orders:update'))
      throw new Error('Access denied');
    const order = OrderRepository.findById(Number(orderId));
    if (!order) throw new Error('Order not found');
    return OrderRepository.update(Number(orderId), { status });
  },

  deleteOrder(orderId, role) {
    if (!hasPermission(role, 'orders:delete'))
      throw new Error('Access denied');
    OrderRepository.delete(Number(orderId));
    return { success: true };
  },
};
