<template>
  <div class="space-y-8">
    <div class="flex items-center justify-between border-b border-slate-200 pb-5">
      <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-[#308ce8]/10 text-[#308ce8] flex items-center justify-center">
          <ShoppingCart class="w-6 h-6" />
        </div>
        <span>Giỏ hàng của bạn</span>
        <span v-if="cartCount > 0" class="text-sm font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
          {{ cartCount }} sản phẩm
        </span>
      </h1>

      <button
        v-if="cartItems.length > 0"
        @click="handleClearCart"
        class="text-xs sm:text-sm font-semibold text-rose-600 hover:text-rose-700 hover:underline flex items-center gap-1.5 transition-colors"
      >
        <Trash2 class="w-4 h-4" />
        <span>Xóa tất cả</span>
      </button>
    </div>

    <!-- Khi giỏ hàng có sản phẩm -->
    <div v-if="cartItems.length > 0" class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      <!-- Product List -->
      <div class="lg:col-span-2 space-y-4">
        <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <!-- Header bảng + Checkbox Chọn tất cả -->
          <div
            class="grid grid-cols-12 gap-3 p-4 bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500 items-center"
          >
            <div class="col-span-12 md:col-span-6 flex items-center gap-3">
              <input
                type="checkbox"
                :checked="isAllSelected"
                @change="toggleSelectAll"
                id="select-all-cart"
                class="w-4 h-4 accent-[#308ce8] rounded cursor-pointer shrink-0"
              />
              <label for="select-all-cart" class="cursor-pointer select-none">
                Chọn tất cả ({{ selectableItems.length }} sản phẩm)
              </label>
            </div>
            <div class="hidden md:block col-span-2 text-center">Đơn giá</div>
            <div class="hidden md:block col-span-2 text-center">Số lượng</div>
            <div class="hidden md:block col-span-2 text-right">Thành tiền</div>
          </div>

          <div
            v-for="(item, index) in cartItems"
            :key="item.cartItemId || item.bookId || index"
            :class="[
              'grid grid-cols-1 md:grid-cols-12 gap-4 p-4 md:p-6 items-center border-b border-slate-100 last:border-0 transition-colors group',
              isItemSelected(item) ? 'bg-blue-50/30' : 'hover:bg-slate-50/50'
            ]"
          >
            <!-- Checkbox + Ảnh & Thông tin sách -->
            <div class="col-span-1 md:col-span-6 flex items-center gap-3 sm:gap-4">
              <input
                type="checkbox"
                :checked="isItemSelected(item)"
                :disabled="(item.stockQuantity ?? 1) <= 0"
                @change="toggleSelectItem(item)"
                class="w-4 h-4 accent-[#308ce8] rounded cursor-pointer shrink-0 disabled:opacity-40"
              />
              <img
                :src="item.bookImage || item.image || 'https://placehold.co/80x112?text=Book'"
                :alt="item.bookTitle || item.title"
                @click="goToDetail(item.bookId)"
                class="w-16 h-24 sm:w-20 sm:h-28 object-cover rounded-xl shadow-sm border border-slate-200 flex-shrink-0 cursor-pointer"
                referrerpolicy="no-referrer"
              />
              <div class="flex flex-col gap-1 min-w-0">
                <h3
                  @click="goToDetail(item.bookId)"
                  class="font-bold text-slate-900 hover:text-[#308ce8] transition-colors cursor-pointer text-sm sm:text-base line-clamp-2"
                >
                  {{ item.bookTitle || item.title }}
                </h3>
                <p v-if="item.bookAuthor || item.author" class="text-xs text-slate-500 truncate">
                  Tác giả: {{ item.bookAuthor || item.author }}
                </p>
                <div v-if="(item.stockQuantity ?? 999) <= 0" class="text-[11px] font-bold text-rose-600">
                  Sản phẩm đã hết hàng
                </div>
                <div v-else-if="item.stockQuantity !== undefined && item.stockQuantity <= 5" class="text-[11px] font-semibold text-amber-600">
                  Chỉ còn {{ item.stockQuantity }} cuốn trong kho
                </div>
                <button
                  @click="removeFromCart(item)"
                  class="md:hidden mt-2 text-xs text-rose-500 hover:text-rose-700 font-semibold flex items-center gap-1 self-start"
                >
                  <Trash2 class="w-3.5 h-3.5" /> Xóa
                </button>
              </div>
            </div>

            <!-- Đơn giá -->
            <div class="col-span-1 md:col-span-2 text-left md:text-center pl-7 md:pl-0">
              <span class="text-slate-400 text-xs md:hidden">Đơn giá: </span>
              <span class="font-bold text-slate-800 text-sm sm:text-base">{{ formatPrice(item.price) }}</span>
            </div>

            <!-- Tăng / Giảm số lượng -->
            <div class="col-span-1 md:col-span-2 flex justify-start md:justify-center pl-7 md:pl-0">
              <div class="flex items-center border border-slate-200 rounded-xl overflow-hidden h-9 bg-white shadow-sm">
                <button
                  @click="updateQuantity(item, -1)"
                  title="Giảm số lượng"
                  class="w-8 h-full flex items-center justify-center hover:bg-slate-100 text-slate-600 font-bold transition-colors"
                >
                  -
                </button>
                <input
                  type="text"
                  :value="item.quantity"
                  readonly
                  class="w-10 text-center border-none focus:ring-0 text-sm font-bold bg-transparent outline-none text-slate-800"
                />
                <button
                  @click="updateQuantity(item, 1)"
                  title="Tăng số lượng"
                  class="w-8 h-full flex items-center justify-center hover:bg-slate-100 text-[#308ce8] font-bold transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            <!-- Thành tiền & Nút xóa trên màn lớn -->
            <div class="col-span-1 md:col-span-2 text-right flex md:flex-col items-center md:items-end justify-between md:justify-center pl-7 md:pl-0">
              <span class="text-slate-400 text-xs md:hidden">Thành tiền: </span>
              <div class="flex flex-col items-end">
                <span class="font-black text-[#308ce8] text-base sm:text-lg">
                  {{ formatPrice((Number(item.price) || 0) * (Number(item.quantity) || 1)) }}
                </span>
                <button
                  @click="removeFromCart(item)"
                  class="hidden md:flex mt-2 text-slate-400 hover:text-rose-500 transition-colors items-center gap-1 text-xs font-semibold"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                  <span>Xóa</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <button
          @click="router.push('/categories')"
          class="inline-flex items-center gap-2 text-[#308ce8] font-bold text-sm hover:underline py-2"
        >
          <ArrowLeft class="w-4 h-4" /> Tiếp tục mua thêm sách
        </button>
      </div>

      <!-- Summary (Cột Tóm tắt thanh toán theo các sản phẩm đang chọn) -->
      <div class="lg:sticky lg:top-28 space-y-5">
        <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 class="text-lg font-black text-slate-900 mb-6 border-b border-slate-100 pb-4">
            Tóm tắt đơn hàng
          </h2>

          <div class="space-y-4 mb-6 text-sm">
            <div class="flex justify-between text-slate-600">
              <span>Đã chọn ({{ selectedTotalQuantity }} cuốn)</span>
              <span class="font-bold text-slate-900">{{ formatPrice(selectedSubtotal) }}</span>
            </div>
            <div class="flex justify-between text-slate-600">
              <div class="flex items-center gap-1.5">
                <span>Phí vận chuyển</span>
                <span v-if="selectedSubtotal > 0 && shippingFee === 0" class="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  Miễn phí
                </span>
              </div>
              <span class="font-bold text-slate-900">
                {{ selectedSubtotal === 0 ? '0 ₫' : (shippingFee === 0 ? '0 ₫' : formatPrice(shippingFee)) }}
              </span>
            </div>

            <!-- Ghi chú freeship -->
            <p v-if="selectedSubtotal > 0 && selectedSubtotal < 250000" class="text-[11px] text-slate-400 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              Chọn mua thêm <strong class="text-[#308ce8]">{{ formatPrice(250000 - selectedSubtotal) }}</strong> để được <strong>Miễn phí vận chuyển</strong> toàn quốc!
            </p>
            <p v-else-if="selectedItems.length === 0" class="text-xs text-amber-600 bg-amber-50 p-2.5 rounded-xl border border-amber-100 font-medium">
              Hãy tích chọn ít nhất 1 sản phẩm bên trái để tiến hành thanh toán.
            </p>

            <div class="pt-4 border-t border-slate-100 flex justify-between items-baseline">
              <span class="font-bold text-slate-900">Tổng thanh toán</span>
              <span class="font-black text-2xl text-[#308ce8]">{{ formatPrice(orderTotal) }}</span>
            </div>
          </div>

          <button
            @click="handleCheckout"
            :disabled="selectedItems.length === 0"
            class="w-full bg-[#308ce8] hover:bg-blue-600 text-white font-extrabold py-4 rounded-xl shadow-lg shadow-[#308ce8]/25 transition-all mb-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            TIẾN HÀNH THANH TOÁN ({{ selectedItems.length }})
          </button>
          <p class="text-center text-xs text-slate-400">
            Chỉ thanh toán những sản phẩm bạn đã đánh dấu chọn
          </p>
        </div>

        <div class="p-4 bg-[#308ce8]/10 border border-[#308ce8]/20 rounded-2xl flex items-start gap-3">
          <Award class="w-5 h-5 text-[#308ce8] shrink-0 mt-0.5" />
          <div>
            <h4 class="font-bold text-sm text-[#308ce8]">Cam kết từ HAKITAHU BOOK</h4>
            <p class="text-xs text-slate-600 mt-1 leading-relaxed">
              100% sách chính hãng, bọc cẩn thận và hỗ trợ đổi trả miễn phí trong 7 ngày nếu lỗi in ấn.
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Khi giỏ hàng trống -->
    <div v-else class="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-xl mx-auto shadow-sm my-8">
      <div class="w-24 h-24 rounded-full bg-blue-50 text-[#308ce8] flex items-center justify-center mx-auto mb-6">
        <ShoppingCart class="w-12 h-12" />
      </div>
      <h2 class="text-2xl font-black text-slate-900 mb-2">Giỏ hàng của bạn đang trống</h2>
      <p class="text-sm text-slate-500 mb-8 max-w-sm mx-auto leading-relaxed">
        Bạn chưa thêm cuốn sách nào vào giỏ. Hãy khám phá hàng ngàn tựa sách hay đang chờ bạn tại HAKITAHU BOOK nhé!
      </p>
      <button
        @click="router.push('/categories')"
        class="inline-flex items-center gap-2 px-8 py-3.5 bg-[#308ce8] hover:bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-[#308ce8]/25 transition-all"
      >
        <span>Khám phá sách ngay</span>
        <ArrowRight class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ShoppingCart, ArrowLeft, ArrowRight, Award, Trash2 } from 'lucide-vue-next';
import { useCart } from '../composables/useCart';

const router = useRouter();
const {
  cartItems,
  cartCount,
  updateQuantity,
  removeFromCart,
  clearCart,
  fetchCart,
  setCheckoutSession
} = useCart();

// Danh sách bookId đang được tick chọn để thanh toán
const selectedBookIds = ref([]);
const selectionInitialized = ref(false);

const getItemKey = (item) => item.bookId ?? item.id;

// Các sản phẩm đủ điều kiện chọn (còn hàng)
const selectableItems = computed(() =>
  cartItems.value.filter(item => (item.stockQuantity ?? 999) > 0)
);

const isItemSelected = (item) => selectedBookIds.value.includes(getItemKey(item));

const isAllSelected = computed(() => {
  if (selectableItems.value.length === 0) return false;
  return selectableItems.value.every(item => isItemSelected(item));
});

const toggleSelectItem = (item) => {
  const key = getItemKey(item);
  if (selectedBookIds.value.includes(key)) {
    selectedBookIds.value = selectedBookIds.value.filter(id => id !== key);
  } else {
    selectedBookIds.value = [...selectedBookIds.value, key];
  }
};

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    selectedBookIds.value = [];
  } else {
    selectedBookIds.value = selectableItems.value.map(getItemKey);
  }
};

// Đồng bộ danh sách tick khi cartItems tải về hoặc thay đổi
watch(
  cartItems,
  (items) => {
    const validKeys = new Set(
      items.filter(i => (i.stockQuantity ?? 999) > 0).map(getItemKey)
    );

    if (!selectionInitialized.value) {
      if (items.length > 0) {
        selectedBookIds.value = Array.from(validKeys);
        selectionInitialized.value = true;
      }
    } else {
      // Giữ lại các lựa chọn cũ còn nằm trong giỏ
      selectedBookIds.value = selectedBookIds.value.filter(key => validKeys.has(key));
    }
  },
  { immediate: true, deep: true }
);

const selectedItems = computed(() =>
  cartItems.value.filter(item => isItemSelected(item) && (item.stockQuantity ?? 999) > 0)
);

const selectedTotalQuantity = computed(() =>
  selectedItems.value.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
);

const selectedSubtotal = computed(() =>
  selectedItems.value.reduce((sum, item) => {
    return sum + (Number(item.price) || 0) * (Number(item.quantity) || 0);
  }, 0)
);

// Phí ship: Đơn từ 250k miễn phí ship, dưới 250k là 30.000đ
const shippingFee = computed(() => {
  if (selectedSubtotal.value <= 0) return 0;
  return selectedSubtotal.value >= 250000 ? 0 : 30000;
});

// Tổng tiền thanh toán
const orderTotal = computed(() => {
  if (selectedSubtotal.value <= 0) return 0;
  return selectedSubtotal.value + shippingFee.value;
});

// Định dạng tiền tệ VNĐ
const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);
};

// Chuyển tới trang chi tiết sách
const goToDetail = (bookId) => {
  if (bookId) {
    router.push({ path: '/product-detail', query: { id: bookId } });
  }
};

const handleClearCart = async () => {
  await clearCart();
  selectedBookIds.value = [];
};

const handleCheckout = () => {
  if (selectedItems.value.length === 0) {
    alert('Vui lòng tích chọn ít nhất 1 sản phẩm để thanh toán!');
    return;
  }

  // Lưu đúng danh sách sản phẩm đã tick vào phiên thanh toán (fromCart = true)
  setCheckoutSession(selectedItems.value, true);

  const token = localStorage.getItem('token');
  if (!token) {
    alert('Vui lòng đăng nhập để tiến hành thanh toán đơn hàng!');
    router.push({ path: '/login', query: { redirect: '/checkout' } });
  } else {
    router.push('/checkout');
  }
};

onMounted(async () => {
  await fetchCart();
  if (cartItems.value.length > 0 && !selectionInitialized.value) {
    selectedBookIds.value = selectableItems.value.map(getItemKey);
    selectionInitialized.value = true;
  }
});
</script>
