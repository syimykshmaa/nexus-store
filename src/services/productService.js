// ============================================================
// PRODUCT SERVICE  (Service layer)
// ============================================================
import { ProductRepository } from '../utils/database';
import { hasPermission } from '../utils/jwt';

export const ProductService = {
  getAllProducts() {
    return ProductRepository.findAll();
  },

  getProductById(id) {
    const p = ProductRepository.findById(Number(id));
    if (!p) throw new Error('Product not found');
    return p;
  },

  getCategories() {
    const all = ProductRepository.findAll();
    return [...new Set(all.map(p => p.category))];
  },

  createProduct(data, role) {
    if (!hasPermission(role, 'products:create'))
      throw new Error('Access denied: insufficient permissions');
    const { name, category, price, stock, description, image } = data;
    if (!name || !category || price === undefined || stock === undefined)
      throw new Error('Missing required fields');
    return ProductRepository.create({
      name, category,
      price:       parseFloat(price),
      stock:       parseInt(stock, 10),
      description: description || '',
      image:       image || '📦',
    });
  },

  updateProduct(id, data, role) {
    if (!hasPermission(role, 'products:update'))
      throw new Error('Access denied: insufficient permissions');
    const existing = ProductRepository.findById(Number(id));
    if (!existing) throw new Error('Product not found');
    const patch = {};
    if (data.name        !== undefined) patch.name        = data.name;
    if (data.category    !== undefined) patch.category    = data.category;
    if (data.price       !== undefined) patch.price       = parseFloat(data.price);
    if (data.stock       !== undefined) patch.stock       = parseInt(data.stock, 10);
    if (data.description !== undefined) patch.description = data.description;
    if (data.image       !== undefined) patch.image       = data.image;
    return ProductRepository.update(Number(id), patch);
  },

  deleteProduct(id, role) {
    if (!hasPermission(role, 'products:delete'))
      throw new Error('Access denied: insufficient permissions');
    const existing = ProductRepository.findById(Number(id));
    if (!existing) throw new Error('Product not found');
    ProductRepository.delete(Number(id));
    return { success: true };
  },
};
