<template>
  <div class="flex-grow flex items-center justify-center py-12 px-4">
    <section class="max-w-2xl w-full bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-slate-200">
      <div class="text-center">
        <div class="mb-6 flex justify-center">
          <div class="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center border border-emerald-100">
            <Check class="w-11 h-11 text-emerald-500" stroke-width="3" />
          </div>
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-slate-900 mb-3">Đặt hàng thành công!</h1>
        <p class="text-slate-600 text-sm sm:text-base max-w-md mx-auto leading-relaxed">
          Cảm ơn <span class="font-bold text-slate-900">{{ order?.receiverName || 'bạn' }}</span> đã tin tưởng đặt sách tại
          <span class="text-[#308ce8] font-bold">HAKITAHU BOOK</span>.
        </p>
      </div>

      <!-- Chi tiết đơn hàng vừa tạo -->
      <div v-if="order" class="mt-8 bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3 text-sm">
        <div class="flex justify-between items-center pb-3 border-b border-slate-200">
          <span class="text-slate-500 font-medium">Mã đơn hàng</span>
          <span class="font-black text-slate-900 text-base">#{{ order.orderId }}</span>
        </div>

        <div class="flex justify-between items-center">
          <span class="text-slate-500">Phương thức thanh toán</span>
          <span class="font-bold text-slate-800">{{ order.paymentMethod }}</span>
        </div>

        <div class="flex justify-between items-center">
          <span class="text-slate-500">Trạng thái thanh toán</span>
          <span
            v-if="order.paymentStatus === 'SUCCESS'"
            class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs"
          >
            Đã thanh toán
          </span>
          <span
            v-else
            class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 font-bold text-xs"
          >
            Chờ thanh toán khi nhận hàng
          </span>
        </div>

        <div class="flex justify-between items-start gap-4">
          <span class="text-slate-500 shrink-0">Giao tới</span>
          <span class="text-right font-medium text-slate-800">
            {{ order.receiverName }} - {{ order.receiverPhone }}<br />
            <span class="text-xs text-slate-500">{{ order.receiverAddress }}</span>
          </span>
        </div>

        <div class="pt-3 border-t border-slate-200 flex justify-between items-baseline">
          <span class="font-bold text-slate-700">Tổng thanh toán</span>
          <span class="text-xl font-black text-[#308ce8]">{{ formatPrice(order.totalPrice) }}</span>
        </div>
      </div>

      <div class="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
        <button @click="router.push('/')"
          class="px-8 py-3.5 bg-[#308ce8] text-white font-bold rounded-xl hover:bg-blue-600 transition-all shadow-md shadow-[#308ce8]/25 inline-flex items-center justify-center">
          Tiếp tục mua sắm
        </button>
        <button @click="router.push('/order-history')"
          class="px-8 py-3.5 bg-white text-slate-700 font-bold rounded-xl border border-slate-300 hover:bg-slate-50 transition-all inline-flex items-center justify-center">
          Xem lịch sử đơn hàng
        </button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { Check } from 'lucide-vue-next';
import { OrderService } from '../services/order.service';

const router = useRouter();
const route = useRoute();
const order = ref(null);

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);
};

onMounted(async () => {
  const orderId = route.query.orderId;
  if (orderId) {
    try {
      const res = await OrderService.getOrderById(orderId);
      order.value = res.data;
    } catch (err) {
      console.error('Không thể tải thông tin đơn hàng vừa đặt:', err);
    }
  }
});
</script>
