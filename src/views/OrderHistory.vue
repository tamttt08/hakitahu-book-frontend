<template>
  <div class="max-w-5xl mx-auto px-4 py-8 mt-4">
    <!-- Back Link -->
    <div class="mb-6 flex items-center justify-between">
      <button @click="router.push('/')"
        class="inline-flex items-center text-sm font-medium text-slate-500 hover:text-[#308ce8] transition-colors group">
        <ArrowLeft class="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" />
        Tiếp tục mua sắm
      </button>
      <button @click="router.push('/profile')"
        class="text-sm font-semibold text-[#308ce8] hover:underline">
        ← Về trang tài khoản
      </button>
    </div>

    <div class="mb-8">
      <h2 class="text-3xl font-black text-slate-900 tracking-tight">Lịch sử đơn hàng</h2>
      <p class="mt-1 text-sm text-slate-500">Theo dõi chi tiết các đơn hàng bạn đã đặt tại HAKITAHU BOOK.</p>
    </div>

    <OrderHistoryList />
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { ArrowLeft } from 'lucide-vue-next';
import OrderHistoryList from '../components/OrderHistoryList.vue';

const router = useRouter();
</script>
