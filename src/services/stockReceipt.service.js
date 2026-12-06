import api from './api';

export const StockReceiptService = {
  getAllReceipts() {
    return api.get('/stock-receipts');
  },
  createReceipt(payload) {
    return api.post('/stock-receipts', payload);
  }
};
