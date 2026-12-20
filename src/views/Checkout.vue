<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Progress Stepper -->
    <nav class="flex items-center justify-center mb-10 overflow-x-auto pb-4">
      <ol class="flex items-center w-full max-w-3xl">
        <li class="flex items-center text-[#308ce8] shrink-0">
          <span
            class="flex items-center justify-center w-8 h-8 rounded-full border-2 border-[#308ce8] bg-[#308ce8]/10 mr-2">
            <Check class="w-4 h-4" />
          </span>
          <span class="text-sm font-semibold">Giỏ hàng</span>
        </li>
        <li class="flex w-full items-center">
          <div class="w-full h-0.5 bg-[#308ce8]/30 mx-4"></div>
        </li>
        <li class="flex items-center text-[#308ce8] shrink-0">
          <span
            class="flex items-center justify-center w-8 h-8 rounded-full border-2 border-[#308ce8] bg-[#308ce8] mr-2 text-white font-bold">2</span>
          <span class="text-sm font-bold">Thanh toán</span>
        </li>
        <li class="flex w-full items-center">
          <div class="w-full h-0.5 bg-slate-200 mx-4"></div>
        </li>
        <li class="flex items-center text-slate-400 shrink-0">
          <span class="flex items-center justify-center w-8 h-8 rounded-full border-2 border-slate-200 mr-2">3</span>
          <span class="text-sm font-medium">Hoàn tất</span>
        </li>
      </ol>
    </nav>

    <!-- Banner thông báo lỗi (ví dụ thanh toán Online thất bại quay lại hoặc hết hàng) -->
    <div
      v-if="errorBanner"
      class="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start justify-between gap-3 shadow-sm"
    >
      <div class="flex items-start gap-3">
        <AlertCircle class="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
        <div class="text-sm font-medium leading-relaxed">{{ errorBanner }}</div>
      </div>
      <button @click="errorBanner = ''" class="text-rose-500 hover:text-rose-700 font-bold text-lg leading-none">&times;</button>
    </div>

    <!-- Nếu không có sản phẩm nào cần thanh toán -->
    <div v-if="!isLoading && checkoutItems.length === 0" class="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-xl mx-auto shadow-sm">
      <div class="w-20 h-20 rounded-full bg-blue-50 text-[#308ce8] flex items-center justify-center mx-auto mb-5">
        <ShoppingCart class="w-10 h-10" />
      </div>
      <h2 class="text-xl font-black text-slate-900 mb-2">Chưa có sản phẩm nào để thanh toán</h2>
      <p class="text-sm text-slate-500 mb-6">Hãy chọn sản phẩm trong giỏ hàng hoặc nhấn Mua ngay tại trang sách trước khi thanh toán nhé.</p>
      <button @click="router.push('/categories')"
        class="px-6 py-3 bg-[#308ce8] hover:bg-blue-600 text-white font-bold rounded-xl shadow-md transition-all">
        Khám phá sách ngay
      </button>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <!-- Left Column: Forms -->
      <div class="lg:col-span-8 space-y-6">
        <!-- Shipping Info -->
        <section class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="p-6 border-b border-slate-100 flex items-center justify-between">
            <h2 class="text-lg font-bold flex items-center gap-2 text-slate-900">
              <Truck class="w-5 h-5 text-[#308ce8]" />
              Thông tin giao hàng
            </h2>
            <span class="text-xs text-slate-400">Các trường * là bắt buộc</span>
          </div>
          <div class="p-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div class="space-y-1.5">
                <label class="text-sm font-semibold text-slate-700">Họ và tên người nhận *</label>
                <input v-model="shippingInfo.receiverName"
                  placeholder="VD: Nguyễn Văn A"
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#308ce8] px-4 py-2.5 outline-none transition-all text-sm"
                  type="text" />
              </div>
              <div class="space-y-1.5">
                <label class="text-sm font-semibold text-slate-700">Số điện thoại nhận hàng *</label>
                <input v-model="shippingInfo.receiverPhone"
                  placeholder="VD: 0901234567"
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#308ce8] px-4 py-2.5 outline-none transition-all text-sm"
                  type="tel" />
              </div>
              <div class="md:col-span-2 space-y-1.5">
                <label class="text-sm font-semibold text-slate-700">Địa chỉ Email</label>
                <input v-model="shippingInfo.receiverEmail"
                  placeholder="VD: email@gmail.com"
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#308ce8] px-4 py-2.5 outline-none transition-all text-sm"
                  type="email" />
              </div>
              <div class="md:col-span-2 space-y-1.5">
                <div class="flex items-center justify-between">
                  <label class="text-sm font-semibold text-slate-700">Địa chỉ nhận hàng chi tiết *</label>
                  <button type="button" @click="showAddressMapModal = true"
                    class="text-xs font-semibold text-[#308ce8] hover:underline flex items-center gap-1">
                    <MapPin class="w-3.5 h-3.5" /> Chọn trên bản đồ
                  </button>
                </div>
                <textarea v-model="shippingInfo.receiverAddress"
                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố..."
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#308ce8] px-4 py-2.5 outline-none transition-all text-sm"
                  rows="3"></textarea>
              </div>
              <div class="md:col-span-2 space-y-1.5">
                <label class="text-sm font-semibold text-slate-700">Ghi chú cho đơn hàng (tùy chọn)</label>
                <input v-model="shippingInfo.note"
                  placeholder="VD: Giao giờ hành chính, gọi trước khi giao..."
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#308ce8] px-4 py-2.5 outline-none transition-all text-sm"
                  type="text" />
              </div>
            </div>
          </div>
        </section>

        <!-- Payment Methods -->
        <section class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="p-6 border-b border-slate-100">
            <h2 class="text-lg font-bold flex items-center gap-2 text-slate-900">
              <CreditCard class="w-5 h-5 text-[#308ce8]" />
              Phương thức thanh toán
            </h2>
          </div>
          <div class="p-6 space-y-3.5">
            <label
              v-for="method in PAYMENT_METHODS"
              :key="method.value"
              :class="[
                'relative flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all',
                paymentMethod === method.value
                  ? 'border-[#308ce8] bg-[#308ce8]/5 shadow-sm'
                  : 'border-slate-100 hover:border-[#308ce8]/40 bg-white'
              ]"
            >
              <input type="radio" :value="method.value" v-model="paymentMethod"
                class="text-[#308ce8] focus:ring-[#308ce8] h-5 w-5" />
              <div class="ml-4 flex items-center gap-4 flex-1">
                <component :is="method.icon" class="w-7 h-7 shrink-0" :class="paymentMethod === method.value ? 'text-[#308ce8]' : 'text-slate-400'" />
                <div>
                  <div class="flex items-center gap-2">
                    <p class="font-bold text-slate-900 text-sm sm:text-base">{{ method.label }}</p>
                    <span v-if="method.badge" class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-[#308ce8]">
                      {{ method.badge }}
                    </span>
                  </div>
                  <p class="text-xs text-slate-500 mt-0.5">{{ method.desc }}</p>
                </div>
              </div>
            </label>
          </div>
        </section>

        <div class="mt-4">
          <button @click="goBack"
            class="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#308ce8] transition-colors">
            <ArrowLeft class="w-4 h-4" /> {{ isFromCart ? 'Quay lại giỏ hàng' : 'Quay lại chi tiết sách' }}
          </button>
        </div>
      </div>

      <!-- Right Column: Order Summary -->
      <aside class="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
        <div class="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
          <div class="p-6 border-b border-slate-100 flex justify-between items-center">
            <div class="flex items-center gap-2">
              <h2 class="text-lg font-bold text-slate-900">Đơn hàng ({{ checkoutCount }} cuốn)</h2>
              <span v-if="!isFromCart" class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                Mua ngay
              </span>
            </div>
            <button v-if="isFromCart" @click="router.push('/cart')"
              class="text-sm font-semibold text-[#308ce8] hover:underline">Sửa</button>
          </div>

          <div class="p-6 max-h-64 overflow-y-auto space-y-4 divide-y divide-slate-50">
            <div v-for="(item, idx) in checkoutItems" :key="item.cartItemId || item.bookId || idx" class="flex gap-3 pt-3 first:pt-0">
              <div class="w-14 h-20 rounded-lg bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                <img class="w-full h-full object-cover"
                  :src="item.bookImage || item.image || 'https://placehold.co/80x112?text=Book'"
                  :alt="item.bookTitle || item.title"
                  referrerpolicy="no-referrer" />
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-bold text-slate-900 line-clamp-2 leading-snug">{{ item.bookTitle || item.title }}</p>
                <p class="text-xs text-slate-500 mt-1">Số lượng: <strong class="text-slate-700">{{ item.quantity }}</strong></p>
                <p class="text-sm font-bold text-[#308ce8] mt-0.5">{{ formatPrice(Number(item.price) * Number(item.quantity)) }}</p>
              </div>
            </div>
          </div>

          <!-- Mã giảm giá (Voucher) -->
          <div class="px-6 py-4 border-t border-slate-100 bg-white space-y-3">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Ticket class="w-4 h-4 text-[#308ce8]" /> Mã giảm giá (Voucher)
            </label>
            <div class="flex gap-2">
              <input
                v-model="voucherInput"
                @keyup.enter.prevent="applyVoucher"
                type="text"
                placeholder="Nhập mã (VD: SALE10)..."
                :disabled="isApplyingVoucher"
                class="flex-1 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#308ce8] px-3.5 py-2 text-sm uppercase outline-none transition-all"
              />
              <button
                v-if="!appliedVoucher"
                type="button"
                @click="applyVoucher"
                :disabled="isApplyingVoucher || !voucherInput.trim()"
                class="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors disabled:opacity-40 shrink-0"
              >
                {{ isApplyingVoucher ? 'Đang kiểm...' : 'Áp dụng' }}
              </button>
              <button
                v-else
                type="button"
                @click="removeVoucher"
                class="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold rounded-xl transition-colors shrink-0"
              >
                Gỡ mã
              </button>
            </div>

            <!-- Thông báo kết quả kiểm tra voucher -->
            <p v-if="voucherFeedback.text"
              :class="['text-xs font-medium', voucherFeedback.valid ? 'text-emerald-600' : 'text-rose-500']">
              {{ voucherFeedback.text }}
            </p>

            <!-- Gợi ý nhanh các voucher giảm giá sản phẩm đang hoạt động -->
            <div v-if="productVouchers.length > 0 && !appliedVoucher" class="flex flex-wrap gap-1.5 pt-1">
              <button
                v-for="v in productVouchers.slice(0, 4)"
                :key="v.voucherId"
                type="button"
                @click="selectQuickVoucher(v.code)"
                class="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-blue-50 text-[#308ce8] border border-blue-200 hover:bg-blue-100 transition-colors"
                :title="`Đơn tối thiểu ${formatPrice(v.minOrderValue)}`"
              >
                {{ v.code }}
              </button>
            </div>

            <!-- Ô nhập Mã Freeship riêng -->
            <div class="pt-3 border-t border-slate-100 space-y-2">
              <label class="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                <Truck class="w-4 h-4 text-emerald-600" /> Mã miễn phí vận chuyển (Freeship)
              </label>
              <div class="flex gap-2">
                <input
                  v-model="freeshipInput"
                  type="text"
                  placeholder="Nhập mã Freeship..."
                  :disabled="isApplyingFreeship"
                  class="flex-1 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 px-3.5 py-2 text-sm uppercase outline-none transition-all"
                />
                <button
                  v-if="!appliedFreeship"
                  type="button"
                  @click="applyFreeship"
                  :disabled="isApplyingFreeship || !freeshipInput.trim()"
                  class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors disabled:opacity-40 shrink-0"
                >
                  {{ isApplyingFreeship ? 'Đang kiểm...' : 'Áp dụng' }}
                </button>
                <button
                  v-else
                  type="button"
                  @click="removeFreeship"
                  class="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold rounded-xl transition-colors shrink-0"
                >
                  Gỡ mã
                </button>
              </div>
              <p v-if="freeshipFeedback.text"
                :class="['text-xs font-medium', freeshipFeedback.valid ? 'text-emerald-600' : 'text-rose-500']">
                {{ freeshipFeedback.text }}
              </p>
              <div v-if="freeshipVouchers.length > 0 && !appliedFreeship" class="flex flex-wrap gap-1.5 pt-1">
                <button
                  v-for="v in freeshipVouchers.slice(0, 4)"
                  :key="v.voucherId"
                  type="button"
                  @click="selectQuickFreeship(v.code)"
                  class="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                  :title="`Đơn tối thiểu ${formatPrice(v.minOrderValue)}`"
                >
                  {{ v.code }}
                </button>
              </div>
            </div>
          </div>

          <div class="p-6 bg-slate-50 space-y-3 border-t border-slate-100">
            <div class="flex justify-between text-sm">
              <span class="text-slate-600">Tạm tính</span>
              <span class="font-semibold text-slate-900">{{ formatPrice(checkoutSubtotal) }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-slate-600">Phí vận chuyển</span>
              <span class="font-semibold text-slate-900">
                {{ shippingFee === 0 ? 'Miễn phí' : formatPrice(shippingFee) }}
              </span>
            </div>
            <div v-if="productDiscountAmount > 0" class="flex justify-between text-sm text-emerald-600 font-semibold">
              <span>Giảm giá ({{ appliedVoucher?.code }})</span>
              <span>-{{ formatPrice(productDiscountAmount) }}</span>
            </div>
            <div v-if="freeshipDiscountAmount > 0" class="flex justify-between text-sm text-emerald-600 font-semibold">
              <span>Miễn phí vận chuyển ({{ appliedFreeship?.code }})</span>
              <span>-{{ formatPrice(freeshipDiscountAmount) }}</span>
            </div>
            <div class="pt-3 border-t border-slate-200 flex justify-between items-end">
              <div>
                <p class="text-sm font-bold text-slate-700 leading-none">Tổng thanh toán</p>
                <p class="text-[11px] text-slate-400 mt-1">(Đã bao gồm VAT)</p>
              </div>
              <span class="text-2xl font-black text-[#308ce8]">{{ formatPrice(totalPrice) }}</span>
            </div>
          </div>

          <div class="p-6">
            <button
              type="button"
              @click="submitOrder"
              :disabled="isSubmitting || checkoutItems.length === 0"
              class="w-full bg-[#308ce8] hover:bg-blue-600 text-white font-extrabold py-4 rounded-xl shadow-lg shadow-[#308ce8]/25 transition-all flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{{ isSubmitting ? 'Đang xử lý đơn hàng...' : 'XÁC NHẬN ĐẶT HÀNG' }}</span>
              <ArrowRight v-if="!isSubmitting" class="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <p class="text-center text-[10px] text-slate-400 mt-4 px-2 uppercase tracking-wider">
              Nhấn Đặt hàng đồng nghĩa bạn đồng ý với Điều khoản HAKITAHU BOOK
            </p>
          </div>
        </div>
      </aside>
    </div>

    <!-- Modal chọn địa chỉ bản đồ -->
    <AddressMapModal
      v-if="showAddressMapModal"
      :initial-address="shippingInfo.receiverAddress"
      :is-saving="false"
      @close="showAddressMapModal = false"
      @save="handlePickMapAddress"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import {
  Check, Truck, CreditCard, Handshake, Wallet, Landmark, QrCode,
  ArrowLeft, ArrowRight, ShoppingCart, AlertCircle, Ticket, MapPin
} from 'lucide-vue-next';
import { useCart } from '../composables/useCart';
import { OrderService } from '../services/order.service';
import { ProfileService } from '../services/profile.service';
import { VoucherService } from '../services/voucher.service';
import AddressMapModal from '../components/AddressMapModal.vue';

const router = useRouter();
const route = useRoute();
const {
  cartItems,
  isLoading,
  fetchCart,
  getCheckoutSession,
  clearCheckoutSession
} = useCart();

// Xác định danh sách sản phẩm thanh toán: ưu tiên từ phiên Checkout (Mua ngay / các món tick trong Giỏ)
const isFromCart = computed(() => {
  const s = getCheckoutSession();
  return s && Array.isArray(s.items) && s.items.length > 0 ? s.fromCart !== false : true;
});

const checkoutItems = computed(() => {
  const s = getCheckoutSession();
  if (s && Array.isArray(s.items) && s.items.length > 0) {
    return s.items;
  }
  return cartItems.value;
});

const checkoutCount = computed(() =>
  checkoutItems.value.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
);

const checkoutSubtotal = computed(() =>
  checkoutItems.value.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0), 0)
);

const goBack = () => {
  if (isFromCart.value) {
    router.push('/cart');
  } else {
    const firstBookId = checkoutItems.value[0]?.bookId;
    if (firstBookId) {
      router.push({ path: '/product-detail', query: { id: firstBookId } });
    } else {
      router.push('/');
    }
  }
};

const PAYMENT_METHODS = [
  {
    value: 'COD',
    label: 'Thanh toán khi nhận hàng (COD)',
    desc: 'Thanh toán tiền mặt trực tiếp cho Shipper khi nhận sách',
    icon: Handshake,
    badge: 'Phổ biến'
  },
  {
    value: 'VNPAY',
    label: 'Cổng thanh toán VNPay',
    desc: 'Thanh toán qua mã QR VNPay hoặc thẻ ATM nội địa (VNPay Sandbox)',
    icon: QrCode,
    badge: 'Online'
  },
  {
    value: 'MOMO',
    label: 'Ví điện tử MoMo',
    desc: 'Quét mã thanh toán siêu tốc qua ví MoMo',
    icon: Wallet,
    badge: 'Online'
  },
  {
    value: 'BANK_TRANSFER',
    label: 'Chuyển khoản ngân hàng (Internet Banking)',
    desc: 'Chuyển khoản trực tiếp qua hệ thống ngân hàng (VietQR / PayOS)',
    icon: Landmark,
    badge: 'Online'
  }
];

const userStorage = (() => {
  try {
    return JSON.parse(localStorage.getItem('user')) || {};
  } catch {
    return {};
  }
})();

const shippingInfo = reactive({
  receiverName: userStorage.fullName || '',
  receiverPhone: userStorage.phone || '',
  receiverEmail: userStorage.email || '',
  receiverAddress: userStorage.address || '',
  note: ''
});

const paymentMethod = ref('COD');
const errorBanner = ref('');
const isSubmitting = ref(false);
const showAddressMapModal = ref(false);

// Voucher state
const voucherInput = ref('');
const isApplyingVoucher = ref(false);
const appliedVoucher = ref(null);
const voucherFeedback = reactive({ valid: false, text: '' });
const activeVouchers = ref([]);

const shippingFee = computed(() => {
  if (checkoutSubtotal.value <= 0) return 0;
  return checkoutSubtotal.value >= 250000 ? 0 : 30000;
});

const discountAmount = computed(() => {
  return appliedVoucher.value ? Number(appliedVoucher.value.discountAmount || 0) : 0;
});

const totalPrice = computed(() => {
  if (checkoutSubtotal.value <= 0) return 0;
  const fsDiscount = appliedFreeship.value ? Number(appliedFreeship.value.discountAmount || 0) : 0;
  return Math.max(0, checkoutSubtotal.value + shippingFee.value - discountAmount.value - fsDiscount);
});

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);
};

const handlePickMapAddress = (addr) => {
  shippingInfo.receiverAddress = addr;
  showAddressMapModal.value = false;
};

const buildItemsPayload = () => {
  return checkoutItems.value.map(item => ({
    bookId: item.bookId ?? item.id,
    quantity: Number(item.quantity || 1),
    cartItemId: item.cartItemId ?? null
  }));
};

const applyVoucher = async () => {
  const code = voucherInput.value.trim();
  if (!code) return;

  isApplyingVoucher.value = true;
  voucherFeedback.text = '';
  try {
    const res = await OrderService.validateVoucher(code, buildItemsPayload());
    appliedVoucher.value = res.data;
    voucherInput.value = res.data.code;
    voucherFeedback.valid = true;
    voucherFeedback.text = `${res.data.message} (-${formatPrice(res.data.discountAmount)})`;
  } catch (err) {
    appliedVoucher.value = null;
    voucherFeedback.valid = false;
    voucherFeedback.text = err.response?.data?.message || 'Mã giảm giá không hợp lệ!';
  } finally {
    isApplyingVoucher.value = false;
  }
};

const selectQuickVoucher = (code) => {
  voucherInput.value = code;
  applyVoucher();
};

const removeVoucher = () => {
  appliedVoucher.value = null;
  voucherInput.value = '';
  voucherFeedback.text = '';
};

const freeshipInput = ref('');
const appliedFreeship = ref(null);
const isApplyingFreeship = ref(false);
const freeshipFeedback = reactive({ valid: false, text: '' });

const productVouchers = computed(() =>
  activeVouchers.value.filter(v => (v.discountType || '').toUpperCase() !== 'FREESHIP')
);
const freeshipVouchers = computed(() =>
  activeVouchers.value.filter(v => (v.discountType || '').toUpperCase() === 'FREESHIP')
);

const applyFreeship = async () => {
  const code = freeshipInput.value.trim();
  if (!code) return;

  isApplyingFreeship.value = true;
  freeshipFeedback.text = '';
  try {
    const res = await OrderService.validateVoucher(code, buildItemsPayload());
    appliedFreeship.value = res.data;
    freeshipInput.value = res.data.code;
    freeshipFeedback.valid = true;
    freeshipFeedback.text = `${res.data.message} (-${formatPrice(res.data.discountAmount)})`;
  } catch (err) {
    appliedFreeship.value = null;
    freeshipFeedback.valid = false;
    freeshipFeedback.text = err.response?.data?.message || 'Mã Freeship không hợp lệ!';
  } finally {
    isApplyingFreeship.value = false;
  }
};

const selectQuickFreeship = (code) => {
  freeshipInput.value = code;
  applyFreeship();
};

const removeFreeship = () => {
  appliedFreeship.value = null;
  freeshipInput.value = '';
  freeshipFeedback.text = '';
};

const productDiscountAmount = computed(() =>
  appliedVoucher.value ? Number(appliedVoucher.value.discountAmount || 0) : 0
);
const freeshipDiscountAmount = computed(() =>
  appliedFreeship.value ? Number(appliedFreeship.value.discountAmount || 0) : 0
);

const submitOrder = async () => {
  errorBanner.value = '';

  const name = shippingInfo.receiverName.trim();
  const phone = shippingInfo.receiverPhone.trim();
  const address = shippingInfo.receiverAddress.trim();

  if (!name || !phone || !address) {
    errorBanner.value = 'Vui lòng điền đầy đủ Họ tên người nhận, Số điện thoại và Địa chỉ giao hàng!';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!/^(0|\+84)[0-9]{9,10}$/.test(phone)) {
    errorBanner.value = 'Số điện thoại nhận hàng chưa đúng định dạng Việt Nam (10–11 chữ số, bắt đầu bằng 0 hoặc +84)!';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  isSubmitting.value = true;
  try {
    const payload = {
      receiverName: name,
      receiverPhone: phone,
      receiverEmail: shippingInfo.receiverEmail.trim(),
      receiverAddress: address,
      note: shippingInfo.note.trim(),
      paymentMethod: paymentMethod.value,
      voucherCode: appliedVoucher.value ? appliedVoucher.value.code : null,
      freeshipCode: appliedFreeship.value ? appliedFreeship.value.code : null,
      fromCart: isFromCart.value,
      items: buildItemsPayload()
    };

    const res = await OrderService.checkout(payload);
    const data = res.data;

    if (data.paymentUrl) {
      if (data.paymentUrl.startsWith('http://') || data.paymentUrl.startsWith('https://')) {
        window.location.href = data.paymentUrl;
      } else {
        router.push(data.paymentUrl);
      }
    } else {
      // Nhánh COD -> xóa phiên checkout, đồng bộ lại giỏ hàng & sang trang Đặt hàng thành công
      clearCheckoutSession();
      await fetchCart();
      router.push({ path: '/order-success', query: { orderId: data.orderId } });
    }
  } catch (err) {
    console.error('Lỗi khi đặt hàng:', err);
    errorBanner.value = err.response?.data?.message || 'Không thể hoàn tất đặt hàng. Vui lòng kiểm tra lại giỏ hàng và thông tin giao hàng!';
    // Tải lại giỏ hàng để đồng bộ nếu có sản phẩm vừa thay đổi tồn kho
    await fetchCart();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } finally {
    isSubmitting.value = false;
  }
};

onMounted(async () => {
  // Hiển thị thông báo nếu vừa bị hủy/thất bại từ cổng thanh toán quay lại
  if (route.query.paymentError) {
    errorBanner.value =
      'Giao dịch thanh toán trực tuyến không thành công hoặc đã bị hủy. Đơn hàng đã được hủy và hoàn lại tồn kho; bạn có thể chọn phương thức khác để đặt lại!';
  }

  await fetchCart();

  // Lấy thông tin hồ sơ mới nhất từ backend để điền sẵn form giao hàng
  try {
    const profileRes = await ProfileService.getMyProfile();
    if (profileRes.data) {
      if (!shippingInfo.receiverName) shippingInfo.receiverName = profileRes.data.fullName || '';
      if (!shippingInfo.receiverPhone) shippingInfo.receiverPhone = profileRes.data.phone || '';
      if (!shippingInfo.receiverEmail) shippingInfo.receiverEmail = profileRes.data.email || '';
      if (!shippingInfo.receiverAddress) shippingInfo.receiverAddress = profileRes.data.address || '';
    }
  } catch {
    // Bỏ qua nếu chưa lấy được profile
  }

  // Lấy danh sách voucher khả dụng để gợi ý nhanh
  try {
    const vRes = await VoucherService.getActiveVouchers();
    activeVouchers.value = Array.isArray(vRes.data) ? vRes.data : [];
  } catch {
    activeVouchers.value = [];
  }
});
</script>
