<template>
  <div
    v-if="order"
    @click.self="$emit('close')"
    class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
  >
    <div class="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
      <!-- Modal Header -->
      <div class="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-[#ec5b13]/10 text-[#ec5b13] flex items-center justify-center">
            <Printer class="w-5 h-5" />
          </div>
          <div>
            <h3 class="text-lg font-black text-slate-900">Xem trước Hóa đơn #{{ order.orderId }}</h3>
            <p class="text-xs text-slate-500">Kiểm tra thông tin trước khi in hoặc lưu PDF</p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button
            @click="handlePrint"
            class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#ec5b13] hover:bg-[#d94e0c] text-white font-bold text-sm shadow-sm transition-colors"
          >
            <Printer class="w-4 h-4" />
            <span>In hóa đơn / Lưu PDF</span>
          </button>
          <button
            @click="$emit('close')"
            class="p-1.5 hover:bg-slate-200 rounded-full transition-colors"
            title="Đóng"
          >
            <XCircle class="w-6 h-6 text-slate-400" />
          </button>
        </div>
      </div>

      <!-- Invoice Preview Body -->
      <div class="p-6 overflow-y-auto bg-slate-100">
        <div class="bg-white mx-auto max-w-[720px] p-8 rounded-2xl border border-slate-200 shadow-sm text-slate-800 space-y-6">
          <!-- Store & Invoice Header -->
          <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-slate-900 pb-5">
            <div>
              <h2 class="text-2xl font-black tracking-tight text-[#ec5b13]">HAKITAHU BOOK</h2>
              <p class="text-xs text-slate-500 mt-1">Hệ thống nhà sách trực tuyến HAKITAHU</p>
              <p class="text-xs text-slate-500">Website: http://localhost:5173 • Hotline: 1900 6868</p>
            </div>
            <div class="sm:text-right">
              <p class="text-lg font-black uppercase tracking-wide text-slate-900">HÓA ĐƠN BÁN HÀNG</p>
              <p class="text-xs text-slate-600 mt-1">
                Mã hóa đơn: <strong class="text-slate-900">HD-{{ String(order.orderId).padStart(5, '0') }}</strong>
              </p>
              <p class="text-xs text-slate-600">Ngày đặt: {{ formatDateTime(order.orderDate) }}</p>
              <p class="text-xs text-slate-600">Ngày in: {{ formatDateTime(new Date()) }}</p>
            </div>
          </div>

          <!-- Customer & Order Info -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <p class="font-black uppercase tracking-wider text-slate-500 mb-1">Thông tin người nhận</p>
              <p><span class="text-slate-500">Họ tên:</span> <strong class="text-slate-900">{{ order.receiverName || '-' }}</strong></p>
              <p><span class="text-slate-500">Điện thoại:</span> <strong class="text-slate-900">{{ order.receiverPhone || '-' }}</strong></p>
              <p v-if="order.receiverEmail"><span class="text-slate-500">Email:</span> {{ order.receiverEmail }}</p>
              <p><span class="text-slate-500">Địa chỉ:</span> {{ order.receiverAddress || '-' }}</p>
              <p v-if="order.note" class="text-amber-700 pt-1">
                <span class="font-bold">Ghi chú:</span> {{ order.note }}
              </p>
            </div>

            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <p class="font-black uppercase tracking-wider text-slate-500 mb-1">Thông tin đơn & Thanh toán</p>
              <p><span class="text-slate-500">Mã đơn hàng:</span> <strong>#{{ order.orderId }}</strong></p>
              <p><span class="text-slate-500">Trạng thái đơn:</span> <strong>{{ formatOrderStatus(order.status) }}</strong></p>
              <p><span class="text-slate-500">Thanh toán:</span> <strong>{{ order.paymentMethod || 'COD' }}</strong> ({{ formatPaymentStatus(order.paymentStatus) }})</p>
              <p v-if="order.transactionCode">
                <span class="text-slate-500">Mã giao dịch:</span> <span class="font-mono">{{ order.transactionCode }}</span>
              </p>
              <p v-if="order.shipperName">
                <span class="text-slate-500">Shipper:</span> <strong>{{ order.shipperName }}</strong>
              </p>
              <p v-if="codCollectAmount > 0" class="mt-2 inline-block px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 font-black">
                Thu hộ (COD): {{ formatPrice(codCollectAmount) }}
              </p>
            </div>
          </div>

          <!-- Items Table -->
          <div class="border border-slate-200 rounded-xl overflow-hidden">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-100 text-slate-700 uppercase font-bold border-b border-slate-200">
                <tr>
                  <th class="px-3 py-2.5 w-10 text-center">STT</th>
                  <th class="px-3 py-2.5">Tên sách</th>
                  <th class="px-3 py-2.5 text-right">Đơn giá</th>
                  <th class="px-3 py-2.5 text-center w-14">SL</th>
                  <th class="px-3 py-2.5 text-right">Thành tiền</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="(item, idx) in (order.orderDetails || [])" :key="item.orderDetailId || idx">
                  <td class="px-3 py-2.5 text-center text-slate-500">{{ idx + 1 }}</td>
                  <td class="px-3 py-2.5 font-semibold text-slate-900">{{ item.bookTitle }}</td>
                  <td class="px-3 py-2.5 text-right whitespace-nowrap">{{ formatPrice(item.price) }}</td>
                  <td class="px-3 py-2.5 text-center font-bold">{{ item.quantity }}</td>
                  <td class="px-3 py-2.5 text-right font-bold text-slate-900 whitespace-nowrap">
                    {{ formatPrice(Number(item.price) * Number(item.quantity)) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Summary -->
          <div class="flex justify-end">
            <div class="w-full sm:w-72 space-y-1.5 text-xs">
              <div class="flex justify-between text-slate-600">
                <span>Tạm tính ({{ totalItems }} cuốn):</span>
                <span class="font-semibold">{{ formatPrice(itemsSubtotal) }}</span>
              </div>
              <div class="flex justify-between text-slate-600">
                <span>Phí vận chuyển:</span>
                <span class="font-semibold">{{ formatPrice(order.shippingFee || 0) }}</span>
              </div>
              <div v-if="(order.discountAmount || 0) > 0" class="flex justify-between text-emerald-600 font-semibold">
                <span>Giảm giá ({{ order.voucherCode || 'Voucher' }}):</span>
                <span>-{{ formatPrice(order.discountAmount) }}</span>
              </div>
              <div class="flex justify-between items-baseline pt-2 border-t-2 border-slate-900 text-sm">
                <span class="font-black text-slate-900">TỔNG THANH TOÁN:</span>
                <span class="text-lg font-black text-[#ec5b13]">{{ formatPrice(order.totalPrice) }}</span>
              </div>
            </div>
          </div>

          <!-- Footer Signatures -->
          <div class="grid grid-cols-2 gap-6 pt-6 border-t border-dashed border-slate-300 text-center text-xs">
            <div>
              <p class="font-bold text-slate-800">Người lập phiếu</p>
              <p class="text-[11px] text-slate-400 italic mt-0.5">(Ký, ghi rõ họ tên)</p>
              <div class="h-14"></div>
              <p class="font-semibold text-slate-700">HAKITAHU BOOK ADMIN</p>
            </div>
            <div>
              <p class="font-bold text-slate-800">Khách hàng / Người nhận</p>
              <p class="text-[11px] text-slate-400 italic mt-0.5">(Ký xác nhận khi nhận hàng)</p>
              <div class="h-14"></div>
              <p class="font-semibold text-slate-700">{{ order.receiverName || '' }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { Printer, XCircle } from 'lucide-vue-next';

const props = defineProps({
  order: {
    type: Object,
    default: null
  }
});

defineEmits(['close']);

const itemsSubtotal = computed(() => {
  if (!props.order?.orderDetails) return 0;
  return props.order.orderDetails.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
    0
  );
});

const totalItems = computed(() => {
  if (!props.order?.orderDetails) return 0;
  return props.order.orderDetails.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
});

const codCollectAmount = computed(() => {
  if (!props.order) return 0;
  const isCod = (props.order.paymentMethod || 'COD').toUpperCase() === 'COD';
  const isPaid = (props.order.paymentStatus || '').toUpperCase() === 'SUCCESS';
  const isCanceled = (props.order.status || '').toUpperCase() === 'CANCELED';
  if (isCod && !isPaid && !isCanceled) {
    return Number(props.order.totalPrice) || 0;
  }
  return 0;
});

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);
};

const formatDateTime = (dt) => {
  if (!dt) return '-';
  return new Date(dt).toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

const formatOrderStatus = (status) => {
  const s = (status || '').toUpperCase();
  if (s === 'PENDING') return 'Chờ xác nhận';
  if (s === 'CONFIRMED') return 'Đã xác nhận';
  if (s === 'SHIPPING') return 'Đang giao';
  if (s === 'COMPLETED') return 'Hoàn thành';
  if (s === 'CANCELED') return 'Đã hủy';
  return s || '-';
};

const formatPaymentStatus = (status) => {
  const s = (status || '').toUpperCase();
  if (s === 'SUCCESS') return 'Đã thanh toán';
  if (s === 'REFUNDED') return 'Đã hoàn tiền';
  if (s === 'FAILED') return 'Thất bại';
  return 'Chờ thanh toán';
};

const escapeHtml = (str) => {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
};

const handlePrint = () => {
  if (!props.order) return;
  const o = props.order;
  const rowsHtml = (o.orderDetails || [])
    .map((item, idx) => {
      const lineTotal = (Number(item.price) || 0) * (Number(item.quantity) || 0);
      return `
        <tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td>${escapeHtml(item.bookTitle)}</td>
          <td style="text-align:right;white-space:nowrap;">${escapeHtml(formatPrice(item.price))}</td>
          <td style="text-align:center;">${Number(item.quantity) || 0}</td>
          <td style="text-align:right;font-weight:700;white-space:nowrap;">${escapeHtml(formatPrice(lineTotal))}</td>
        </tr>
      `;
    })
    .join('');

  const discountRow =
    (Number(o.discountAmount) || 0) > 0
      ? `<div class="sum-row discount"><span>Giảm giá (${escapeHtml(o.voucherCode || 'Voucher')}):</span><span>-${escapeHtml(formatPrice(o.discountAmount))}</span></div>`
      : '';

  const codBadge =
    codCollectAmount.value > 0
      ? `<p class="cod-badge">Thu hộ (COD): ${escapeHtml(formatPrice(codCollectAmount.value))}</p>`
      : '';

  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>Hóa đơn #${escapeHtml(o.orderId)} - HAKITAHU BOOK</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body { font-family: 'Be Vietnam Pro', 'Segoe UI', Tahoma, sans-serif; color: #1e293b; margin: 0; padding: 0; font-size: 12px; line-height: 1.55; -webkit-font-smoothing: antialiased; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 16px; }
    .brand { font-size: 22px; font-weight: 800; color: #ec5b13; margin: 0; letter-spacing: -0.02em; }
    .muted { color: #64748b; font-size: 11px; margin: 2px 0; }
    .inv-title { font-size: 17px; font-weight: 800; margin: 0; text-align: right; }
    .inv-meta { text-align: right; font-size: 11px; margin: 2px 0; color: #475569; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; }
    .box { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; }
    .box-title { font-size: 10px; font-weight: 700; text-transform: uppercase; color: #64748b; margin: 0 0 6px; letter-spacing: 0.04em; }
    .box p { margin: 3px 0; }
    .cod-badge { display: inline-block; margin-top: 6px; padding: 3px 8px; background: #fef3c7; color: #92400e; font-weight: 700; border-radius: 4px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
    th, td { border: 1px solid #cbd5e1; padding: 7px 8px; }
    th { background: #f1f5f9; font-size: 11px; text-transform: uppercase; font-weight: 700; }
    .summary { width: 280px; margin-left: auto; }
    .sum-row { display: flex; justify-content: space-between; margin: 4px 0; font-size: 12px; }
    .sum-row.discount { color: #059669; font-weight: 600; }
    .sum-total { display: flex; justify-content: space-between; border-top: 2px solid #0f172a; padding-top: 6px; margin-top: 6px; font-size: 14px; font-weight: 700; }
    .sum-total .amount { color: #ec5b13; font-size: 16px; font-weight: 800; }
    .signatures { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 28px; padding-top: 16px; border-top: 1px dashed #94a3b8; text-align: center; }
    .sig-space { height: 56px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1 class="brand">HAKITAHU BOOK</h1>
      <p class="muted">Hệ thống nhà sách trực tuyến HAKITAHU</p>
      <p class="muted">Website: http://localhost:5173 • Hotline: 1900 6868</p>
    </div>
    <div>
      <p class="inv-title">HÓA ĐƠN BÁN HÀNG</p>
      <p class="inv-meta">Mã hóa đơn: <strong>HD-${String(o.orderId).padStart(5, '0')}</strong></p>
      <p class="inv-meta">Ngày đặt: ${escapeHtml(formatDateTime(o.orderDate))}</p>
      <p class="inv-meta">Ngày in: ${escapeHtml(formatDateTime(new Date()))}</p>
    </div>
  </div>

  <div class="grid">
    <div class="box">
      <p class="box-title">Thông tin người nhận</p>
      <p>Họ tên: <strong>${escapeHtml(o.receiverName || '-')}</strong></p>
      <p>Điện thoại: <strong>${escapeHtml(o.receiverPhone || '-')}</strong></p>
      ${o.receiverEmail ? `<p>Email: ${escapeHtml(o.receiverEmail)}</p>` : ''}
      <p>Địa chỉ: ${escapeHtml(o.receiverAddress || '-')}</p>
      ${o.note ? `<p style="color:#b45309;"><strong>Ghi chú:</strong> ${escapeHtml(o.note)}</p>` : ''}
    </div>
    <div class="box">
      <p class="box-title">Thông tin đơn &amp; Thanh toán</p>
      <p>Mã đơn hàng: <strong>#${escapeHtml(o.orderId)}</strong></p>
      <p>Trạng thái đơn: <strong>${escapeHtml(formatOrderStatus(o.status))}</strong></p>
      <p>Thanh toán: <strong>${escapeHtml(o.paymentMethod || 'COD')}</strong> (${escapeHtml(formatPaymentStatus(o.paymentStatus))})</p>
      ${o.transactionCode ? `<p>Mã giao dịch: ${escapeHtml(o.transactionCode)}</p>` : ''}
      ${o.shipperName ? `<p>Shipper: <strong>${escapeHtml(o.shipperName)}</strong></p>` : ''}
      ${codBadge}
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width:42px;text-align:center;">STT</th>
        <th style="text-align:left;">Tên sách</th>
        <th style="text-align:right;">Đơn giá</th>
        <th style="width:48px;text-align:center;">SL</th>
        <th style="text-align:right;">Thành tiền</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>

  <div class="summary">
    <div class="sum-row"><span>Tạm tính (${totalItems.value} cuốn):</span><span>${escapeHtml(formatPrice(itemsSubtotal.value))}</span></div>
    <div class="sum-row"><span>Phí vận chuyển:</span><span>${escapeHtml(formatPrice(o.shippingFee || 0))}</span></div>
    ${discountRow}
    <div class="sum-total"><span>TỔNG THANH TOÁN:</span><span class="amount">${escapeHtml(formatPrice(o.totalPrice))}</span></div>
  </div>

  <div class="signatures">
    <div>
      <p><strong>Người lập phiếu</strong></p>
      <p class="muted">(Ký, ghi rõ họ tên)</p>
      <div class="sig-space"></div>
      <p><strong>HAKITAHU BOOK ADMIN</strong></p>
    </div>
    <div>
      <p><strong>Khách hàng / Người nhận</strong></p>
      <p class="muted">(Ký xác nhận khi nhận hàng)</p>
      <div class="sig-space"></div>
      <p><strong>${escapeHtml(o.receiverName || '')}</strong></p>
    </div>
  </div>
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  iframe.onload = async () => {
    try {
      if (iframe.contentDocument?.fonts?.ready) {
        await iframe.contentDocument.fonts.ready;
      }
    } catch {
      // Bỏ qua nếu trình duyệt không hỗ trợ chờ fonts
    }
    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }, 1000);
    }, 150);
  };
};
</script>
