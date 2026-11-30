<template>
  <div class="min-h-[80vh] flex items-center justify-center py-10 px-4">
    <div v-if="isLoading" class="bg-white rounded-3xl shadow-xl border border-slate-200 p-10 max-w-lg w-full text-center">
      <div class="w-12 h-12 border-4 border-[#308ce8] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
      <p class="text-sm font-semibold text-slate-600">Đang kết nối đến cổng thanh toán...</p>
    </div>

    <div v-else-if="loadError" class="bg-white rounded-3xl shadow-xl border border-rose-200 p-8 max-w-lg w-full text-center space-y-4">
      <AlertTriangle class="w-12 h-12 text-rose-500 mx-auto" />
      <h2 class="text-xl font-black text-slate-900">Không thể tải phiên giao dịch</h2>
      <p class="text-sm text-slate-600">{{ loadError }}</p>
      <button @click="router.push('/checkout')"
        class="px-6 py-3 bg-[#308ce8] text-white font-bold rounded-xl hover:bg-blue-600 transition-colors">
        Quay lại trang thanh toán
      </button>
    </div>

    <div v-else class="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-xl w-full overflow-hidden">
      <!-- Header cổng thanh toán theo từng loại -->
      <div :class="gatewayTheme.headerBg" class="px-6 py-5 text-white flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <ShieldCheck class="w-6 h-6 text-white" />
          </div>
          <div>
            <p class="text-[11px] font-bold uppercase tracking-wider opacity-85">Cổng Thanh Toán Mô Phỏng (Sandbox)</p>
            <h1 class="text-lg font-black">{{ gatewayTheme.title }}</h1>
          </div>
        </div>
        <div class="text-right">
          <p class="text-[11px] opacity-80">Hết hạn sau</p>
          <p class="font-mono font-black text-base">{{ formattedCountdown }}</p>
        </div>
      </div>

      <!-- Nội dung giao dịch -->
      <div class="p-6 sm:p-8 space-y-6">
        <!-- Số tiền & Mã đơn -->
        <div class="bg-slate-50 rounded-2xl p-5 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Mã đơn hàng</p>
            <p class="text-lg font-black text-slate-900">#{{ order.orderId }}</p>
            <p class="text-xs text-slate-500 mt-0.5">Mã GD: <span class="font-mono font-semibold">{{ order.transactionCode }}</span></p>
          </div>
          <div class="sm:text-right">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Số tiền thanh toán</p>
            <p class="text-2xl sm:text-3xl font-black" :class="gatewayTheme.accentText">
              {{ formatPrice(order.totalPrice) }}
            </p>
          </div>
        </div>

        <!-- Mã QR mô phỏng & Xác thực OTP giả lập -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center border border-slate-100 rounded-2xl p-5 bg-white shadow-inner">
          <div class="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
            <QrCode class="w-28 h-28 text-slate-800" />
            <span class="mt-2 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Mã QR Thanh Toán Giả Lập</span>
          </div>

          <div class="space-y-3">
            <div class="space-y-1 text-xs text-slate-600">
              <p><strong class="text-slate-800">Đơn vị thụ hưởng:</strong> HAKITAHU BOOK</p>
              <p><strong class="text-slate-800">Người nhận hàng:</strong> {{ order.receiverName }}</p>
              <p><strong class="text-slate-800">Trạng thái hiện tại:</strong>
                <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-bold text-[10px]">
                  {{ order.paymentStatus || 'PENDING' }}
                </span>
              </p>
            </div>

            <div class="space-y-1.5 pt-2">
              <label class="text-xs font-bold text-slate-700">Mã xác thực OTP (mô phỏng)</label>
              <input
                v-model="otpCode"
                type="text"
                maxlength="6"
                placeholder="Nhập mã OTP bất kỳ (VD: 123456)"
                class="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#308ce8] text-sm font-mono tracking-widest outline-none"
              />
            </div>
          </div>
        </div>

        <!-- Thông báo hướng dẫn test cho đồ án -->
        <div class="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-800 leading-relaxed flex items-start gap-2.5">
          <Info class="w-4 h-4 text-[#308ce8] shrink-0 mt-0.5" />
          <span>
            Đây là trang mô phỏng cổng thanh toán dùng để kiểm thử 2 nhánh kết quả:
            <strong>Thành công</strong> (xác nhận đã thanh toán & xóa giỏ hàng) hoặc
            <strong>Thất bại</strong> (hủy đơn, hoàn lại số lượng sách vào kho và quay lại trang đặt hàng).
          </span>
        </div>

        <!-- Hai nút hành động mô phỏng kết quả -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            @click="submitCallback(false)"
            :disabled="isProcessing"
            class="h-12 px-5 rounded-xl border-2 border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <XCircle class="w-5 h-5" />
            <span>{{ isProcessing ? 'Đang xử lý...' : 'Giả lập Thất bại / Hủy' }}</span>
          </button>

          <button
            type="button"
            @click="submitCallback(true)"
            :disabled="isProcessing"
            class="h-12 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <CheckCircle2 class="w-5 h-5" />
            <span>{{ isProcessing ? 'Đang xử lý...' : 'Xác nhận Thanh toán' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ShieldCheck, QrCode, CheckCircle2, XCircle, AlertTriangle, Info } from 'lucide-vue-next';
import { OrderService } from '../services/order.service';
import { useCart } from '../composables/useCart';

const router = useRouter();
const route = useRoute();
const { fetchCart, clearCheckoutSession } = useCart();

const order = ref(null);
const isLoading = ref(true);
const loadError = ref('');
const isProcessing = ref(false);
const otpCode = ref('123456');

const secondsLeft = ref(600); // 10 phút đếm ngược
let countdownTimer = null;

const formattedCountdown = computed(() => {
  const m = Math.floor(secondsLeft.value / 60);
  const s = secondsLeft.value % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
});

const gatewayTheme = computed(() => {
  const method = (order.value?.paymentMethod || 'VNPAY').toUpperCase();
  if (method === 'MOMO') {
    return {
      title: 'Ví Điện Tử MoMo',
      headerBg: 'bg-gradient-to-r from-[#a50064] to-[#d82d8b]',
      accentText: 'text-[#a50064]'
    };
  }
  if (method === 'BANK_TRANSFER') {
    return {
      title: 'Internet Banking / Chuyển khoản',
      headerBg: 'bg-gradient-to-r from-slate-800 to-indigo-700',
      accentText: 'text-indigo-700'
    };
  }
  return {
    title: 'Cổng Thanh Toán VNPay',
    headerBg: 'bg-gradient-to-r from-[#005baa] to-[#e11b22]',
    accentText: 'text-[#005baa]'
  };
});

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);
};

const loadOrder = async () => {
  const orderId = route.query.orderId;
  if (!orderId) {
    loadError.value = 'Không tìm thấy mã đơn hàng hợp lệ.';
    isLoading.value = false;
    return;
  }

  try {
    const res = await OrderService.getOrderById(orderId);
    order.value = res.data;

    // Nếu đơn này đã thanh toán xong từ trước thì đưa thẳng tới trang thành công
    if (order.value?.paymentStatus === 'SUCCESS') {
      router.replace({ path: '/order-success', query: { orderId: order.value.orderId, paid: 'true' } });
      return;
    }
    if (order.value?.paymentStatus === 'FAILED' || order.value?.status === 'CANCELED') {
      router.replace({ path: '/checkout', query: { paymentError: '1' } });
      return;
    }
  } catch (err) {
    loadError.value = err.response?.data?.message || 'Không thể tải thông tin đơn hàng!';
  } finally {
    isLoading.value = false;
  }
};

const submitCallback = async (isSuccess) => {
  if (!order.value) return;

  if (isSuccess && !otpCode.value.trim()) {
    alert('Vui lòng nhập mã OTP mô phỏng để xác thực giao dịch!');
    return;
  }

  isProcessing.value = true;
  try {
    await OrderService.sendPaymentCallback({
      orderId: order.value.orderId,
      success: isSuccess,
      transactionCode: order.value.transactionCode,
      reason: isSuccess ? 'Thanh toán thành công qua cổng mô phỏng' : 'Người dùng hủy giao dịch'
    });

    // Đồng bộ lại giỏ hàng (nếu mua từ giỏ -> chỉ xóa các món đã thanh toán; nếu Mua ngay -> giữ nguyên giỏ)
    await fetchCart();

    if (isSuccess) {
      clearCheckoutSession();
      router.replace({
        path: '/order-success',
        query: { orderId: order.value.orderId, paid: 'true' }
      });
    } else {
      // Giữ nguyên checkoutSession để người dùng quay lại Checkout chọn phương thức khác
      router.replace({
        path: '/checkout',
        query: { paymentError: '1' }
      });
    }
  } catch (err) {
    console.error('Lỗi callback thanh toán:', err);
    alert(err.response?.data?.message || 'Có lỗi xảy ra khi xử lý giao dịch!');
  } finally {
    isProcessing.value = false;
  }
};

onMounted(() => {
  loadOrder();
  countdownTimer = setInterval(() => {
    if (secondsLeft.value > 0) {
      secondsLeft.value--;
    } else {
      clearInterval(countdownTimer);
      submitCallback(false);
    }
  }, 1000);
});

onUnmounted(() => {
  if (countdownTimer) clearInterval(countdownTimer);
});
</script>
