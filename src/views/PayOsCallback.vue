<template>
  <div class="max-w-lg mx-auto px-4 py-16 text-center">
    <div class="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-5">
      <div v-if="status === 'loading'" class="space-y-4">
        <div class="w-12 h-12 border-4 border-[#308ce8] border-t-transparent rounded-full animate-spin mx-auto"></div>
        <h2 class="text-xl font-black text-slate-900">Đang xác nhận chuyển khoản PayOS...</h2>
        <p class="text-sm text-slate-500">Vui lòng chờ trong giây lát.</p>
      </div>

      <div v-else-if="status === 'success'" class="space-y-4">
        <div class="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-2xl font-black">
          ✓
        </div>
        <h2 class="text-xl font-black text-emerald-700">Thanh toán VietQR thành công!</h2>
        <p class="text-sm text-slate-500">{{ message }}</p>
      </div>

      <div v-else class="space-y-4">
        <div class="w-14 h-14 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto text-2xl font-black">
          ✕
        </div>
        <h2 class="text-xl font-black text-rose-600">Thanh toán chưa hoàn tất</h2>
        <p class="text-sm text-slate-600">{{ message }}</p>
        <div class="flex flex-col sm:flex-row gap-3 pt-2 justify-center">
          <button
            @click="router.push('/profile?tab=orders')"
            class="px-5 py-2.5 bg-[#308ce8] hover:bg-blue-600 text-white font-bold text-sm rounded-xl transition-colors"
          >
            Xem đơn hàng của tôi
          </button>
          <button
            @click="router.push('/')"
            class="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-xl transition-colors"
          >
            Về trang chủ
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { OrderService } from '../services/order.service';
import { useCart } from '../composables/useCart';

const route = useRoute();
const router = useRouter();
const { fetchCart, clearCheckoutSession } = useCart();

const status = ref('loading');
const message = ref('');

onMounted(async () => {
  const params = {};
  for (const [k, v] of Object.entries(route.query)) {
    params[k] = Array.isArray(v) ? String(v[0]) : String(v ?? '');
  }

  if (!params.orderCode) {
    status.value = 'error';
    message.value = 'Không tìm thấy mã giao dịch trả về từ PayOS.';
    return;
  }

  try {
    const res = await OrderService.verifyPayOsReturn(params);
    const data = res.data || {};
    if (data.success) {
      status.value = 'success';
      message.value = data.message || 'Đang chuyển hướng đến trang xác nhận đơn hàng...';
      clearCheckoutSession();
      await fetchCart().catch(() => {});
      setTimeout(() => {
        router.replace({ path: '/order-success', query: { orderId: data.orderId } });
      }, 1000);
    } else {
      status.value = 'error';
      message.value = data.message || 'Giao dịch PayOS đã bị hủy hoặc chưa thanh toán.';
    }
  } catch (err) {
    status.value = 'error';
    message.value = err.response?.data?.message || 'Lỗi xác nhận giao dịch PayOS!';
  }
});
</script>
