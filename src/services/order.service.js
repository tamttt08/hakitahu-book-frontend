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

  // Gửi các tham số vnp_* trả về từ VNPay Sandbox về Backend để xác thực chữ ký
  verifyVnPayReturn(params) {
    return api.post('/orders/vnpay-return', params);
  },

  // Gửi kết quả trả về từ PayOS VietQR về Backend để xác nhận thanh toán
  verifyPayOsReturn(params) {
    return api.post('/orders/payos-return', params);
  },

  // Lấy chi tiết 1 đơn hàng
  getOrderById(orderId) {
    return api.get(`/orders/${orderId}`);
  },

  // Lấy danh sách đơn hàng của bản thân
  getMyOrders() {
    return api.get('/orders/my-orders');
  },

  // Người dùng tự hủy đơn hàng (khi đang Chờ xác nhận)
  cancelOrder(orderId) {
    return api.put(`/orders/${orderId}/cancel`);
  },

  // Người dùng xác nhận đã nhận được hàng (DELIVERED -> COMPLETED)
  confirmReceived(orderId) {
    return api.put(`/orders/${orderId}/confirm-received`);
  },

  // Người dùng yêu cầu trả hàng / hoàn tiền (DELIVERED -> RETURN_REQUESTED)
  requestReturn(orderId, reason) {
    return api.put(`/orders/${orderId}/return-request`, { reason });
  },

  // === DÀNH CHO ADMIN ===
  adminGetAllOrders() {
    return api.get('/orders/admin/all');
  },

  adminGetShippers() {
    return api.get('/orders/admin/shippers');
  },

  adminUpdateOrder(orderId, payload) {
    return api.put(`/orders/admin/${orderId}`, payload);
  },

  // === DÀNH CHO SHIPPER ===
  shipperGetMyDeliveries() {
    return api.get('/orders/shipper/my-deliveries');
  },

  shipperUpdateOrder(orderId, payload) {
    return api.put(`/orders/shipper/${orderId}`, payload);
  },

  uploadDeliveryProof(file) {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
};
