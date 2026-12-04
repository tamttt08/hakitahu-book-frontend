import api from './api';

export const OrderService = {
  // Kiểm tra mã giảm giá theo danh sách sản phẩm đang chọn thanh toán
  validateVoucher(code, items = []) {
    return api.post('/orders/voucher/validate', { code, items });
  },

  // Đặt hàng (COD hoặc khởi tạo giao dịch Online)
  checkout(payload) {
    return api.post('/orders/checkout', payload);
  },

  // Gửi kết quả từ cổng thanh toán mô phỏng về Backend
  sendPaymentCallback(payload) {
    return api.post('/orders/payment-callback', payload);
  },

  // Lấy chi tiết 1 đơn hàng
  getOrderById(orderId) {
    return api.get(`/orders/${orderId}`);
  },

  // Lấy danh sách đơn hàng của bản thân
  getMyOrders() {
    return api.get('/orders/my-orders');
  }
};
