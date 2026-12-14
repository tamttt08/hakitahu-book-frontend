<template>
  <div class="min-h-screen flex flex-col">
    <Header v-if="!isAuthLayout" />

    <!-- Chỉ áp dụng thu hẹp (max-w-7xl) nếu KHÔNG phải admin/shipper VÀ KHÔNG phải các trang cần full viền -->
    <main class="flex-1 w-full" :class="{ 'max-w-7xl mx-auto px-4 lg:px-8 py-6': !isAuthLayout && !isFullWidthPage }">
      <router-view />
    </main>

    <Footer v-if="!isAuthLayout" />

    <!-- Modal chọn số lượng thêm vào giỏ hàng toàn cục -->
    <AddToCartModal />

    <!-- Chat trực tuyến với người bán -->
    <ChatWidget />

    <!-- Toast thông báo Giỏ hàng toàn cục -->
    <div
      v-if="cartToast.show"
      class="fixed bottom-6 right-6 z-[9999] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl transition-all duration-300"
      :class="cartToast.type === 'error' ? 'bg-rose-600 text-white shadow-rose-600/30' : 'bg-slate-900/95 text-white shadow-slate-900/40 border border-slate-700'"
    >
      <span class="text-xl shrink-0">{{ cartToast.type === 'error' ? '⚠️' : '🛒' }}</span>
      <span class="text-sm font-bold">{{ cartToast.message }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import Header from './components/Header.vue';
import Footer from './components/Footer.vue';
import AddToCartModal from './components/AddToCartModal.vue';
import ChatWidget from './components/ChatWidget.vue';
import { useCart } from './composables/useCart';

const route = useRoute();
const { cartToast } = useCart();

// 1. Logic ẩn Header/Footer (Dành cho khu vực quản trị)
const isAuthLayout = computed(() => {
  return route.path.startsWith('/admin') || route.path.startsWith('/shipper');
});

// 2. Logic bung full viền màn hình (Dành cho các trang có ảnh nền rộng)
const isFullWidthPage = computed(() => {
  return ['/login', '/register', '/forgot-password', '/reset-password'].includes(route.path);
});
</script>