<template>
  <div class="space-y-6">
    <!-- Thanh tìm kiếm & Làm mới -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="relative flex-1 max-w-md group">
        <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 group-focus-within:text-[#308ce8] transition-colors" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Tìm theo mã đơn (#) hoặc tên sách..."
          class="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#308ce8] outline-none transition-all"
        />
      </div>

      <button
        type="button"
        @click="fetchMyOrders"
        :disabled="isLoading"
        class="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-sm rounded-xl shadow-sm transition-all self-start sm:self-auto"
      >
        <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': isLoading }" />
        <span>Làm mới</span>
      </button>
    </div>

    <!-- Tabs lọc trạng thái -->
    <div class="flex gap-2 overflow-x-auto pb-2 no-scrollbar border-b border-slate-200">
      <button
        v-for="tab in STATUS_TABS"
        :key="tab.value"
        @click="activeTab = tab.value"
        :class="[
          'px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all inline-flex items-center gap-1.5',
          activeTab === tab.value
            ? 'bg-[#308ce8] text-white shadow-sm'
            : 'text-slate-600 hover:bg-slate-100'
        ]"
      >
        <span>{{ tab.label }}</span>
        <span
          :class="[
            'text-[11px] px-1.5 py-0.5 rounded-full font-extrabold',
            activeTab === tab.value ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-500'
          ]"
        >
          {{ tab.value === 'ALL' ? orders.length : countByStatus(tab.value) }}
        </span>
      </button>
    </div>

    <!-- Loading -->
    <div v-if="isLoading" class="py-16 text-center text-slate-500 font-medium bg-white rounded-2xl border border-slate-200">
      Đang tải lịch sử đơn hàng của bạn...
    </div>

    <!-- Danh sách đơn hàng -->
    <div v-else-if="filteredOrders.length > 0" class="space-y-4">
      <div
        v-for="order in filteredOrders"
        :key="order.orderId"
        class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-all"
      >
        <!-- Header đơn hàng -->
        <div class="px-5 py-4 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div :class="['w-9 h-9 rounded-xl flex items-center justify-center', getStatusIconBox(order.status)]">
              <Clock v-if="order.status === 'PENDING'" class="w-4 h-4" />
              <PackageCheck v-else-if="order.status === 'CONFIRMED'" class="w-4 h-4" />
              <Truck v-else-if="order.status === 'SHIPPING'" class="w-4 h-4" />
              <CheckCircle2 v-else-if="order.status === 'COMPLETED'" class="w-4 h-4" />
              <XCircle v-else class="w-4 h-4" />
            </div>
            <div>
              <p class="font-black text-slate-900 text-sm sm:text-base">Đơn hàng #{{ order.orderId }}</p>
              <p class="text-xs text-slate-500">Đặt lúc {{ formatDateTime(order.orderDate) }}</p>
            </div>
          </div>

          <div class="flex items-center gap-2 flex-wrap">
            <span :class="['px-2.5 py-1 rounded-full text-[11px] font-bold', getPaymentBadgeClass(order.paymentStatus)]">
              {{ order.paymentMethod || 'COD' }} • {{ formatPaymentStatus(order.paymentStatus) }}
            </span>
            <span :class="['px-3 py-1 rounded-full text-xs font-extrabold uppercase', getStatusBadgeClass(order.status)]">
              {{ formatOrderStatus(order.status) }}
            </span>
          </div>
        </div>

        <!-- Sản phẩm đầu tiên & tóm tắt -->
        <div class="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div v-if="order.orderDetails && order.orderDetails.length > 0" class="flex items-center gap-4 min-w-0 flex-1">
            <img
              :src="order.orderDetails[0].bookImage || 'https://placehold.co/64x88?text=Book'"
              :alt="order.orderDetails[0].bookTitle"
              class="w-16 h-22 object-cover rounded-xl border border-slate-200 shrink-0"
              referrerpolicy="no-referrer"
            />
            <div class="min-w-0">
              <h4 class="font-bold text-slate-900 text-sm sm:text-base line-clamp-1">
                {{ order.orderDetails[0].bookTitle }}
              </h4>
              <p class="text-xs text-slate-500 mt-1">
                Số lượng: {{ order.orderDetails[0].quantity }} × {{ formatPrice(order.orderDetails[0].price) }}
              </p>
              <p v-if="order.orderDetails.length > 1" class="text-xs text-[#308ce8] font-semibold mt-1">
                + {{ order.orderDetails.length - 1 }} sản phẩm khác trong đơn
              </p>
            </div>
          </div>

          <div class="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
            <div class="sm:text-right">
              <p class="text-xs text-slate-400">Tổng thanh toán</p>
              <p
                :class="[
                  'text-lg sm:text-xl font-black',
                  order.status === 'CANCELED' ? 'text-slate-400 line-through' : 'text-[#308ce8]'
                ]"
              >
                {{ formatPrice(order.totalPrice) }}
              </p>
            </div>

            <div class="flex items-center gap-2">
              <button
                v-if="order.status === 'PENDING'"
                type="button"
                @click="handleCancelOrder(order)"
                :disabled="cancelingId === order.orderId"
                class="px-3.5 py-2 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors disabled:opacity-50"
              >
                {{ cancelingId === order.orderId ? 'Đang hủy...' : 'Hủy đơn' }}
              </button>
              <button
                type="button"
                @click="selectedOrder = order"
                class="px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-[#308ce8] hover:text-white rounded-xl transition-colors inline-flex items-center gap-1"
              >
                <span>Xem chi tiết</span>
                <ChevronRight class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
      <div class="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto">
        <ShoppingBasket class="w-10 h-10 text-slate-400" />
      </div>
      <h3 class="text-lg font-bold text-slate-900">Chưa có đơn hàng nào</h3>
      <p class="text-sm text-slate-500 max-w-sm mx-auto">
        Bạn chưa có đơn hàng nào trong trạng thái này. Hãy khám phá kho sách tại HAKITAHU BOOK nhé!
      </p>
      <button
        @click="router.push('/categories')"
        class="inline-flex items-center px-6 py-3 bg-[#308ce8] text-white font-bold text-sm rounded-xl shadow-md hover:bg-blue-600 transition-all"
      >
        Khám phá sách ngay
      </button>
    </div>

    <!-- Modal Chi tiết đơn hàng -->
    <div
      v-if="selectedOrder"
      @click.self="selectedOrder = null"
      class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
    >
      <div class="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <!-- Header -->
        <div class="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div>
            <div class="flex items-center gap-2">
              <h3 class="text-lg font-black text-slate-900">Chi tiết đơn hàng #{{ selectedOrder.orderId }}</h3>
              <span :class="['px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase', getStatusBadgeClass(selectedOrder.status)]">
                {{ formatOrderStatus(selectedOrder.status) }}
              </span>
            </div>
            <p class="text-xs text-slate-500 mt-0.5">Đặt lúc {{ formatDateTime(selectedOrder.orderDate) }}</p>
          </div>
          <button @click="selectedOrder = null" class="p-1.5 hover:bg-slate-200 rounded-full transition-colors">
            <XCircle class="w-6 h-6 text-slate-400" />
          </button>
        </div>

        <!-- Body -->
        <div class="p-6 overflow-y-auto space-y-5 text-sm">
          <!-- Thông tin giao hàng & Thanh toán -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <p class="text-xs font-black uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                <MapPin class="w-3.5 h-3.5 text-[#308ce8]" /> Địa chỉ nhận hàng
              </p>
              <p class="font-bold text-slate-900">{{ selectedOrder.receiverName }}</p>
              <p class="text-slate-600 text-xs">{{ selectedOrder.receiverPhone }}</p>
              <p class="text-slate-600 text-xs leading-relaxed">{{ selectedOrder.receiverAddress }}</p>
              <p v-if="selectedOrder.note" class="text-xs text-amber-700 bg-amber-50 px-2.5 py-1.5 rounded-lg mt-1">
                Ghi chú: {{ selectedOrder.note }}
              </p>
            </div>

            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <p class="text-xs font-black uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                <CreditCard class="w-3.5 h-3.5 text-[#308ce8]" /> Thanh toán & Vận chuyển
              </p>
              <p class="text-xs"><strong class="text-slate-700">Phương thức:</strong> {{ selectedOrder.paymentMethod || 'COD' }}</p>
              <p class="text-xs flex items-center gap-1.5">
                <strong class="text-slate-700">Thanh toán:</strong>
                <span :class="['px-2 py-0.5 rounded-full text-[10px] font-bold', getPaymentBadgeClass(selectedOrder.paymentStatus)]">
                  {{ formatPaymentStatus(selectedOrder.paymentStatus) }}
                </span>
              </p>
              <p v-if="selectedOrder.shipperName" class="text-xs">
                <strong class="text-slate-700">Shipper:</strong> {{ selectedOrder.shipperName }}
              </p>
              <p v-if="selectedOrder.transactionCode" class="text-xs">
                <strong class="text-slate-700">Mã GD:</strong>
                <span class="font-mono text-[11px]">{{ selectedOrder.transactionCode }}</span>
              </p>
            </div>
          </div>

          <!-- Danh sách sách -->
          <div class="border border-slate-200 rounded-2xl overflow-hidden">
            <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-black uppercase text-slate-500">
              Sản phẩm đã đặt
            </div>
            <div class="divide-y divide-slate-100">
              <div v-for="item in (selectedOrder.orderDetails || [])" :key="item.orderDetailId" class="p-3.5 flex items-center gap-3.5">
                <img
                  :src="item.bookImage || 'https://placehold.co/56x80?text=Book'"
                  :alt="item.bookTitle"
                  class="w-12 h-16 object-cover rounded-lg border border-slate-200 shrink-0"
                  referrerpolicy="no-referrer"
                />
                <div class="flex-1 min-w-0">
                  <p class="font-bold text-slate-900 line-clamp-1">{{ item.bookTitle }}</p>
                  <p class="text-xs text-slate-500 mt-0.5">{{ formatPrice(item.price) }} × {{ item.quantity }}</p>
                </div>
                <p class="font-bold text-slate-900 whitespace-nowrap">
                  {{ formatPrice(Number(item.price) * Number(item.quantity)) }}
                </p>
              </div>
            </div>
            <div class="px-4 py-3.5 bg-slate-50 border-t border-slate-200 space-y-1.5 text-xs">
              <div class="flex justify-between text-slate-600">
                <span>Phí vận chuyển</span>
                <span class="font-semibold">{{ formatPrice(selectedOrder.shippingFee || 0) }}</span>
              </div>
              <div v-if="(selectedOrder.discountAmount || 0) > 0" class="flex justify-between text-emerald-600 font-semibold">
                <span>Giảm giá ({{ selectedOrder.voucherCode }})</span>
                <span>-{{ formatPrice(selectedOrder.discountAmount) }}</span>
              </div>
              <div class="flex justify-between items-baseline pt-2 border-t border-slate-200 text-sm">
                <span class="font-bold text-slate-800">Tổng thanh toán</span>
                <span class="text-lg font-black text-[#308ce8]">{{ formatPrice(selectedOrder.totalPrice) }}</span>
              </div>
            </div>
          </div>

          <!-- Lịch sử trạng thái -->
          <div v-if="selectedOrder.statusHistory?.length > 0" class="space-y-2">
            <p class="text-xs font-black uppercase tracking-wider text-slate-500">Tiến trình đơn hàng</p>
            <div class="space-y-1.5">
              <div
                v-for="h in selectedOrder.statusHistory"
                :key="h.historyId"
                class="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-xl border border-slate-100"
              >
                <div class="flex items-center gap-2">
                  <span class="font-semibold text-slate-600">{{ formatOrderStatus(h.oldStatus || 'MỚI TẠO') }}</span>
                  <span class="text-slate-400">→</span>
                  <span class="font-bold text-[#308ce8]">{{ formatOrderStatus(h.newStatus) }}</span>
                </div>
                <span class="text-slate-400">{{ formatDateTime(h.changedAt) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <button
            v-if="selectedOrder.status === 'PENDING'"
            type="button"
            @click="handleCancelOrder(selectedOrder)"
            :disabled="cancelingId === selectedOrder.orderId"
            class="px-5 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-bold text-xs rounded-xl transition-colors disabled:opacity-50"
          >
            {{ cancelingId === selectedOrder.orderId ? 'Đang hủy...' : 'Hủy đơn hàng' }}
          </button>
          <span v-else class="text-xs text-slate-400">
            {{ selectedOrder.status === 'CONFIRMED' ? 'Đơn đã được xác nhận, không thể tự hủy.' : '' }}
          </span>
          <button
            type="button"
            @click="selectedOrder = null"
            class="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors ml-auto"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  Search, RefreshCw, Truck, CheckCircle2, XCircle, ChevronRight,
  ShoppingBasket, Clock, PackageCheck, MapPin, CreditCard
} from 'lucide-vue-next';
import { OrderService } from '../services/order.service';

const router = useRouter();

const STATUS_TABS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING', label: 'Chờ xác nhận' },
  { value: 'CONFIRMED', label: 'Đã xác nhận' },
  { value: 'SHIPPING', label: 'Đang giao' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
  { value: 'CANCELED', label: 'Đã hủy' }
];

const orders = ref([]);
const searchQuery = ref('');
const activeTab = ref('ALL');
const isLoading = ref(true);
const selectedOrder = ref(null);
const cancelingId = ref(null);

const fetchMyOrders = async () => {
  isLoading.value = true;
  try {
    const res = await OrderService.getMyOrders();
    orders.value = Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    console.error('Lỗi tải lịch sử đơn hàng:', err);
  } finally {
    isLoading.value = false;
  }
};

onMounted(fetchMyOrders);

const countByStatus = (status) => {
  return orders.value.filter(o => (o.status || '').toUpperCase() === status).length;
};

const filteredOrders = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return orders.value.filter(order => {
    const matchTab = activeTab.value === 'ALL' || (order.status || '').toUpperCase() === activeTab.value;
    if (!matchTab) return false;
    if (!q) return true;

    const idMatch = String(order.orderId).includes(q.replace('#', ''));
    const bookMatch = (order.orderDetails || []).some(d =>
      (d.bookTitle || '').toLowerCase().includes(q)
    );
    return idMatch || bookMatch;
  });
});

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);
};

const formatDateTime = (dt) => {
  if (!dt) return '-';
  return new Date(dt).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const formatOrderStatus = (status) => {
  const s = (status || '').toUpperCase();
  if (s === 'PENDING') return 'Chờ xác nhận';
  if (s === 'CONFIRMED') return 'Đã xác nhận';
  if (s === 'SHIPPING') return 'Đang giao';
  if (s === 'COMPLETED') return 'Hoàn thành';
  if (s === 'CANCELED') return 'Đã hủy';
  return status || '-';
};

const getStatusBadgeClass = (status) => {
  const s = (status || '').toUpperCase();
  if (s === 'COMPLETED') return 'bg-emerald-50 text-emerald-700';
  if (s === 'SHIPPING') return 'bg-blue-50 text-blue-700';
  if (s === 'CONFIRMED') return 'bg-indigo-50 text-indigo-700';
  if (s === 'CANCELED') return 'bg-rose-50 text-rose-700';
  return 'bg-amber-50 text-amber-700';
};

const getStatusIconBox = (status) => {
  const s = (status || '').toUpperCase();
  if (s === 'COMPLETED') return 'bg-emerald-50 text-emerald-600';
  if (s === 'SHIPPING') return 'bg-blue-50 text-blue-600';
  if (s === 'CONFIRMED') return 'bg-indigo-50 text-indigo-600';
  if (s === 'CANCELED') return 'bg-rose-50 text-rose-600';
  return 'bg-amber-50 text-amber-600';
};

const formatPaymentStatus = (status) => {
  const s = (status || 'PENDING').toUpperCase();
  if (s === 'SUCCESS') return 'Đã thanh toán';
  if (s === 'FAILED') return 'Thất bại';
  if (s === 'REFUNDED') return 'Đã hoàn tiền';
  return 'Chờ thanh toán';
};

const getPaymentBadgeClass = (status) => {
  const s = (status || 'PENDING').toUpperCase();
  if (s === 'SUCCESS') return 'bg-emerald-100 text-emerald-700';
  if (s === 'FAILED') return 'bg-rose-100 text-rose-700';
  if (s === 'REFUNDED') return 'bg-purple-100 text-purple-700';
  return 'bg-amber-100 text-amber-700';
};

const handleCancelOrder = async (order) => {
  if (!confirm(`Cậu có chắc muốn hủy đơn hàng #${order.orderId} không?`)) return;

  cancelingId.value = order.orderId;
  try {
    const res = await OrderService.cancelOrder(order.orderId);
    const idx = orders.value.findIndex(o => o.orderId === order.orderId);
    if (idx !== -1) {
      orders.value[idx] = res.data;
    }
    if (selectedOrder.value?.orderId === order.orderId) {
      selectedOrder.value = res.data;
    }
  } catch (err) {
    alert(err.response?.data?.message || 'Không thể hủy đơn hàng này!');
  } finally {
    cancelingId.value = null;
  }
};
</script>
