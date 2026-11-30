import api from './api';

export const CartService = {
  // Lấy giỏ hàng từ server
  getMyCart() {
    return api.get('/cart');
  },

  // Thêm sách vào giỏ hàng
  addToCart(bookId, quantity = 1) {
    return api.post('/cart/add', { bookId, quantity });
  },

  // Cập nhật số lượng sản phẩm trong giỏ
  updateQuantity(cartItemId, quantity) {
    return api.put(`/cart/update/${cartItemId}`, { quantity });
  },

  // Xóa một sản phẩm khỏi giỏ
  removeItem(cartItemId) {
    return api.delete(`/cart/item/${cartItemId}`);
  },

  // Xóa toàn bộ giỏ hàng
  clearCart() {
    return api.delete('/cart/clear');
  },

  // Đồng bộ giỏ hàng từ khách (localStorage) lên database khi đăng nhập
  syncCart(items) {
    return api.post('/cart/sync', { items });
  }
};
