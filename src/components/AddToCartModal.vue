<template>
  <div
    v-if="addToCartModal.open && addToCartModal.book"
    @click.self="closeAddToCartModal"
    class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
  >
    <div class="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">
      <!-- Header -->
      <div class="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-xl bg-[#308ce8]/10 text-[#308ce8] flex items-center justify-center">
            <ShoppingCart class="w-5 h-5" />
          </div>
          <div>
            <h3 class="text-base font-black text-slate-900">Thêm vào giỏ hàng</h3>
            <p class="text-xs text-slate-500">Chọn số lượng sản phẩm muốn thêm</p>
          </div>
        </div>
        <button @click="closeAddToCartModal" class="p-1.5 hover:bg-slate-200 rounded-full transition-colors">
          <XCircle class="w-6 h-6 text-slate-400" />
        </button>
      </div>

      <!-- Body -->
      <div class="p-6 space-y-5">
        <!-- Thông tin sách -->
        <div class="flex gap-4 items-center bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
          <img
            :src="bookImage"
            :alt="bookTitle"
            class="w-16 h-24 object-cover rounded-xl shadow-sm border border-slate-200 shrink-0"
            referrerpolicy="no-referrer"
          />
          <div class="min-w-0 flex-1">
            <h4 class="font-bold text-slate-900 text-sm line-clamp-2">{{ bookTitle }}</h4>
            <p v-if="bookAuthor" class="text-xs text-slate-500 mt-0.5 truncate">{{ bookAuthor }}</p>
            <div class="mt-2 flex items-baseline gap-2">
              <span class="font-black text-base" :class="hasDiscount ? 'text-rose-600' : 'text-[#308ce8]'">
                {{ formatPrice(unitPrice) }}
              </span>
              <span v-if="hasDiscount" class="text-xs text-slate-400 line-through">
                {{ formatPrice(originalPrice) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Chọn số lượng -->
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-bold text-slate-800">Số lượng</p>
            <p class="text-xs text-slate-400">Kho còn {{ maxStock }} cuốn</p>
          </div>
          <div class="flex items-center border border-slate-200 rounded-xl overflow-hidden h-10 bg-white shadow-sm">
            <button
              type="button"
              @click="decreaseQty"
              class="w-10 h-full flex items-center justify-center hover:bg-slate-100 text-slate-600 font-bold transition-colors"
            >
              -
            </button>
            <input
              type="text"
              :value="addToCartModal.quantity"
              readonly
              class="w-12 text-center text-sm font-bold bg-transparent outline-none text-slate-900"
            />
            <button
              type="button"
              @click="increaseQty"
              class="w-10 h-full flex items-center justify-center hover:bg-slate-100 text-[#308ce8] font-bold transition-colors"
            >
              +
            </button>
          </div>
        </div>

        <!-- Tạm tính -->
        <div class="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-center justify-between">
          <span class="text-sm font-semibold text-slate-700">Thành tiền:</span>
          <span class="text-xl font-black text-[#308ce8]">
            {{ formatPrice(unitPrice * addToCartModal.quantity) }}
          </span>
        </div>
      </div>

      <!-- Footer -->
      <div class="px-6 pb-6 flex gap-3">
        <button
          type="button"
          @click="closeAddToCartModal"
          :disabled="isSubmitting"
          class="flex-1 h-11 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-xl transition-colors"
        >
          Hủy
        </button>
        <button
          type="button"
          @click="confirmAdd"
          :disabled="isSubmitting"
          class="flex-[2] h-11 bg-[#308ce8] hover:bg-blue-600 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-[#308ce8]/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <ShoppingCart class="w-4 h-4" />
          <span>{{ isSubmitting ? 'Đang thêm...' : 'Xác nhận thêm vào giỏ' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { ShoppingCart, XCircle } from 'lucide-vue-next';
import { useCart } from '../composables/useCart';

const { addToCartModal, closeAddToCartModal, addToCart } = useCart();
const isSubmitting = ref(false);

const book = computed(() => addToCartModal.value.book || {});
const bookTitle = computed(() => book.value.title || book.value.bookTitle || 'Sách');
const bookAuthor = computed(() => book.value.author || book.value.bookAuthor || '');
const bookImage = computed(() => book.value.image || book.value.bookImage || 'https://placehold.co/120x160?text=Book');
const maxStock = computed(() => Number(book.value.quantity ?? book.value.stockQuantity ?? 999));

const hasDiscount = computed(() => !!book.value.hasDiscount);
const originalPrice = computed(() => Number(book.value.originalPrice ?? book.value.price ?? 0));
const unitPrice = computed(() => {
  return Number(hasDiscount.value ? (book.value.salePrice ?? book.value.price ?? 0) : (book.value.price ?? 0));
});

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);
};

const decreaseQty = () => {
  if (addToCartModal.value.quantity > 1) {
    addToCartModal.value.quantity--;
  }
};

const increaseQty = () => {
  if (addToCartModal.value.quantity < maxStock.value) {
    addToCartModal.value.quantity++;
  }
};

const confirmAdd = async () => {
  if (!addToCartModal.value.book || isSubmitting.value) return;
  isSubmitting.value = true;
  try {
    const ok = await addToCart(addToCartModal.value.book, addToCartModal.value.quantity);
    if (ok) {
      closeAddToCartModal();
    }
  } finally {
    isSubmitting.value = false;
  }
};
</script>
