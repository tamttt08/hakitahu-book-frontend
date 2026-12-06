<template>
  <div class="flex h-screen overflow-hidden bg-[#f8f6f6] font-sans">
    <ShipperSidebar />
    <main class="flex-1 flex flex-col min-w-0 overflow-hidden">
      <!-- Header -->
      <header class="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 gap-4">
        <div class="relative w-full max-w-xl">
          <Search class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            v-model="searchQuery"
            class="w-full pl-11 pr-4 py-2.5 bg-slate-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-[#308ce8]/30 outline-none"
            placeholder="Tìm mã đơn (#), tên người nhận, SĐT hoặc địa chỉ..."
            type="text"
          />
        </div>

        <button
          @click="fetchDeliveries"
          :disabled="isLoading"
          class="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-sm rounded-xl shadow-sm transition-all shrink-0"
        >
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': isLoading }" />
          <span class="hidden sm:inline">Làm mới</span>
        </button>
      </header>

      <!-- Content -->
      <div class="flex-1 overflow-y-auto p-6 sm:p-8 no-scrollbar">
        <div class="flex flex-col gap-6 max-w-7xl mx-auto">
          <div>
            <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Đơn hàng cần giao</h2>
            <p class="text-sm text-slate-500 font-medium mt-1">
              Theo dõi các đơn hàng được phân công cho bạn, xác nhận giao thành công hoặc báo hủy giao.
            </p>
          </div>

          <!-- Thống kê nhanh -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Tổng đơn được giao</p>
              <p class="text-2xl font-black text-slate-900 mt-1">{{ orders.length }}</p>
            </div>
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-blue-500">Đang giao</p>
              <p class="text-2xl font-black text-blue-600 mt-1">{{ countByStatus('SHIPPING') }}</p>
            </div>
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-emerald-500">Giao thành công</p>
              <p class="text-2xl font-black text-emerald-600 mt-1">{{ countByStatus('COMPLETED') }}</p>
            </div>
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-amber-500">Cần thu hộ (COD)</p>
              <p class="text-xl sm:text-2xl font-black text-amber-600 mt-1">{{ formatPrice(totalCodPending) }}</p>
            </div>
          </div>

          <!-- Tabs -->
          <div class="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
            <button
              v-for="tab in STATUS_TABS"
              :key="tab.value"
              @click="statusFilter = tab.value"
              :class="[
                'px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all inline-flex items-center gap-2',
                statusFilter === tab.value
                  ? 'bg-[#308ce8] text-white shadow-md shadow-[#308ce8]/20'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
              ]"
            >
              <span>{{ tab.label }}</span>
              <span
                :class="[
                  'text-[11px] px-1.5 py-0.5 rounded-full font-extrabold',
                  statusFilter === tab.value ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-500'
                ]"
              >
                {{ tab.value === 'ALL' ? orders.length : countByStatus(tab.value) }}
              </span>
            </button>
          </div>

          <!-- Thông báo lỗi nếu không gọi được API -->
          <div v-if="errorMessage" class="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold">
            {{ errorMessage }}
          </div>

          <!-- Loading -->
          <div v-if="isLoading" class="bg-white rounded-2xl border border-slate-200 p-16 text-center text-slate-500 font-medium">
            Đang tải danh sách đơn hàng được phân công...
          </div>

          <!-- Empty -->
          <div v-else-if="filteredOrders.length === 0" class="bg-white rounded-2xl border border-slate-200 p-16 text-center space-y-2">
            <Truck class="w-12 h-12 text-slate-300 mx-auto" />
            <p class="text-slate-600 font-bold">Chưa có đơn hàng nào trong mục này</p>
            <p class="text-xs text-slate-400">Các đơn hàng khi được Admin phân công giao sẽ xuất hiện tại đây.</p>
          </div>

          <!-- Table -->
          <div v-else class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
            <table class="w-full text-left border-collapse min-w-[850px]">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200">
                  <th class="px-5 py-4 text-xs font-bold text-slate-400 uppercase">Mã đơn</th>
                  <th class="px-5 py-4 text-xs font-bold text-slate-400 uppercase">Người nhận & Địa chỉ</th>
                  <th class="px-5 py-4 text-xs font-bold text-slate-400 uppercase">Thu hộ / Thanh toán</th>
                  <th class="px-5 py-4 text-xs font-bold text-slate-400 uppercase">Trạng thái</th>
                  <th class="px-5 py-4 text-xs font-bold text-slate-400 uppercase text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-sm">
                <tr v-for="order in filteredOrders" :key="order.orderId" class="hover:bg-slate-50/70 transition-colors">
                  <td class="px-5 py-4">
                    <p class="font-black text-[#308ce8]">#{{ order.orderId }}</p>
                    <p class="text-[11px] text-slate-400 mt-0.5">{{ formatDateTime(order.orderDate) }}</p>
                  </td>

                  <td class="px-5 py-4 max-w-xs">
                    <p class="font-bold text-slate-900">{{ order.receiverName }} • {{ order.receiverPhone }}</p>
                    <p class="text-xs text-slate-500 mt-0.5 line-clamp-2">{{ order.receiverAddress }}</p>
                    <p v-if="order.note" class="text-[11px] text-amber-700 mt-1 italic">Ghi chú: {{ order.note }}</p>
                  </td>

                  <td class="px-5 py-4">
                    <p class="font-black text-slate-900">{{ formatPrice(order.totalPrice) }}</p>
                    <span
                      v-if="order.paymentMethod === 'COD' && order.paymentStatus !== 'SUCCESS'"
                      class="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700"
                    >
                      Thu hộ COD
                    </span>
                    <span
                      v-else-if="order.paymentStatus === 'SUCCESS'"
                      class="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700"
                    >
                      {{ order.paymentMethod }} • Đã thanh toán
                    </span>
                    <span
                      v-else
                      class="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600"
                    >
                      {{ order.paymentMethod }} • {{ order.paymentStatus }}
                    </span>
                  </td>

                  <td class="px-5 py-4">
                    <span :class="['px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider', getStatusBadgeClass(order.status)]">
                      {{ formatOrderStatus(order.status) }}
                    </span>
                  </td>

                  <td class="px-5 py-4 text-right">
                    <div class="flex items-center justify-end gap-2">
                      <button
                        @click="openDetailModal(order)"
                        class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-all"
                      >
                        Chi tiết
                      </button>

                      <template v-if="order.status === 'SHIPPING'">
                        <button
                          @click="openActionModal(order, 'DELIVERED')"
                          class="px-3 py-1.5 bg-emerald-500 text-white text-xs font-bold rounded-lg hover:bg-emerald-600 transition-all"
                        >
                          Hoàn thành
                        </button>
                        <button
                          @click="openActionModal(order, 'CANCELED')"
                          class="px-3 py-1.5 bg-rose-500 text-white text-xs font-bold rounded-lg hover:bg-rose-600 transition-all"
                        >
                          Giao thất bại
                        </button>
                      </template>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Modal Chi tiết đơn hàng -->
      <div
        v-if="detailOrder"
        @click.self="detailOrder = null"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      >
        <div class="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
          <div class="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 class="text-lg font-black text-slate-900">Chi tiết đơn giao #{{ detailOrder.orderId }}</h3>
              <p class="text-xs text-slate-500">{{ formatDateTime(detailOrder.orderDate) }}</p>
            </div>
            <button @click="detailOrder = null" class="p-1.5 hover:bg-slate-200 rounded-full">
              <XCircle class="w-6 h-6 text-slate-400" />
            </button>
          </div>

          <div class="p-6 overflow-y-auto space-y-5 text-sm">
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <p class="text-xs font-black uppercase text-slate-500 mb-1">Thông tin người nhận</p>
              <p class="font-bold text-slate-900">{{ detailOrder.receiverName }} — {{ detailOrder.receiverPhone }}</p>
              <p class="text-slate-600 text-xs">{{ detailOrder.receiverAddress }}</p>
              <p v-if="detailOrder.note" class="text-xs text-amber-700 bg-amber-50 p-2 rounded-lg mt-1">
                Ghi chú khách: {{ detailOrder.note }}
              </p>
            </div>

            <div class="border border-slate-200 rounded-2xl overflow-hidden">
              <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-black uppercase text-slate-500">
                Danh sách sách cần giao ({{ detailOrder.orderDetails?.length || 0 }} loại)
              </div>
              <div class="divide-y divide-slate-100">
                <div v-for="item in (detailOrder.orderDetails || [])" :key="item.orderDetailId" class="p-3.5 flex items-center gap-3">
                  <img
                    :src="item.bookImage || 'https://placehold.co/56x80?text=Book'"
                    class="w-12 h-16 object-cover rounded-lg border border-slate-200 shrink-0"
                    referrerpolicy="no-referrer"
                  />
                  <div class="flex-1 min-w-0">
                    <p class="font-bold text-slate-900 line-clamp-1">{{ item.bookTitle }}</p>
                    <p class="text-xs text-slate-500">SL: {{ item.quantity }} × {{ formatPrice(item.price) }}</p>
                  </div>
                  <p class="font-bold text-slate-900">{{ formatPrice(Number(item.price) * Number(item.quantity)) }}</p>
                </div>
              </div>
              <div class="px-4 py-3 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
                <span class="font-bold text-slate-700">
                  {{ detailOrder.paymentMethod === 'COD' && detailOrder.paymentStatus !== 'SUCCESS' ? 'Tiền cần thu hộ (COD)' : 'Tổng đơn (Đã thanh toán Online)' }}
                </span>
                <span class="text-lg font-black text-[#308ce8]">{{ formatPrice(detailOrder.totalPrice) }}</span>
              </div>
            </div>

            <!-- Ảnh bằng chứng & ghi chú giao hàng (nếu đã cập nhật) -->
            <div v-if="detailOrder.deliveryProofUrl || detailOrder.deliveryNote" class="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-2">
              <p class="text-xs font-black uppercase text-emerald-700">Kết quả giao hàng</p>
              <p v-if="detailOrder.deliveryNote" class="text-xs text-slate-700"><strong>Ghi chú Shipper:</strong> {{ detailOrder.deliveryNote }}</p>
              <img
                v-if="detailOrder.deliveryProofUrl"
                :src="detailOrder.deliveryProofUrl"
                alt="Ảnh bằng chứng giao hàng"
                class="w-48 h-48 object-cover rounded-xl border border-emerald-200 shadow-sm"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Xác nhận Hoàn thành / Giao thất bại -->
      <div
        v-if="actionModal.open"
        @click.self="actionModal.open = false"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      >
        <div class="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">
          <div class="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <h3 class="text-base font-black text-slate-900">
              {{ actionModal.targetStatus === 'DELIVERED' ? `Xác nhận giao thành công #${actionModal.order?.orderId}` : `Báo giao thất bại #${actionModal.order?.orderId}` }}
            </h3>
            <button @click="actionModal.open = false" class="p-1 hover:bg-slate-200 rounded-full">
              <XCircle class="w-5 h-5 text-slate-400" />
            </button>
          </div>

          <div class="p-6 space-y-4">
            <div v-if="actionModal.targetStatus === 'DELIVERED'" class="space-y-2">
              <label class="text-xs font-bold text-slate-700 block">Ảnh bằng chứng giao hàng (tùy chọn)</label>
              <input
                type="file"
                accept="image/*"
                @change="handleProofUpload"
                class="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-[#308ce8] hover:file:bg-blue-100"
              />
              <p v-if="isUploadingProof" class="text-xs text-[#308ce8] font-semibold">Đang tải ảnh lên...</p>
              <img
                v-if="actionModal.proofImageUrl"
                :src="actionModal.proofImageUrl"
                class="w-32 h-32 object-cover rounded-xl border border-slate-200 mt-2"
              />
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-bold text-slate-700">
                {{ actionModal.targetStatus === 'DELIVERED' ? 'Ghi chú giao hàng (tùy chọn)' : 'Lý do giao thất bại / Hủy đơn *' }}
              </label>
              <textarea
                v-model="actionModal.note"
                rows="3"
                :placeholder="actionModal.targetStatus === 'DELIVERED' ? 'VD: Đã giao tận tay khách hàng...' : 'VD: Khách không nghe máy 3 lần / Khách từ chối nhận hàng...'"
                class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-[#308ce8] outline-none resize-none"
              ></textarea>
            </div>

            <div class="flex gap-3 pt-2">
              <button
                type="button"
                @click="actionModal.open = false"
                class="flex-1 h-11 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-xl"
              >
                Đóng
              </button>
              <button
                type="button"
                @click="submitShipperUpdate"
                :disabled="isSubmitting || isUploadingProof"
                :class="[
                  'flex-[2] h-11 text-white font-extrabold text-sm rounded-xl transition-all disabled:opacity-50',
                  actionModal.targetStatus === 'DELIVERED' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                ]"
              >
                {{ isSubmitting ? 'Đang cập nhật...' : (actionModal.targetStatus === 'DELIVERED' ? 'Xác nhận Đã giao' : 'Xác nhận Hủy giao') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { Search, RefreshCw, Truck, XCircle } from 'lucide-vue-next';
import ShipperSidebar from '../components/ShipperSidebar.vue';
import { OrderService } from '../services/order.service';

const STATUS_TABS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'SHIPPING', label: 'Đang giao' },
  { value: 'DELIVERED', label: 'Đã giao' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
  { value: 'CANCELED', label: 'Đã hủy' }
];

const orders = ref([]);
const searchQuery = ref('');
const statusFilter = ref('ALL');
const isLoading = ref(true);
const errorMessage = ref('');

const detailOrder = ref(null);
const isSubmitting = ref(false);
const isUploadingProof = ref(false);

const actionModal = reactive({
  open: false,
  order: null,
  targetStatus: 'COMPLETED',
  note: '',
  proofImageUrl: ''
});

const fetchDeliveries = async () => {
  isLoading.value = true;
  errorMessage.value = '';
  try {
    const res = await OrderService.shipperGetMyDeliveries();
    orders.value = Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    console.error('Lỗi tải danh sách giao hàng của Shipper:', err);
    errorMessage.value = err.response?.data?.message || 'Không thể kết nối đến máy chủ Back-End (port 8081) hoặc phiên đăng nhập đã hết hạn!';
  } finally {
    isLoading.value = false;
  }
};

onMounted(fetchDeliveries);

const countByStatus = (status) => {
  return orders.value.filter(o => (o.status || '').toUpperCase() === status).length;
};

const totalCodPending = computed(() => {
  return orders.value
    .filter(o => o.status === 'SHIPPING' && o.paymentMethod === 'COD' && o.paymentStatus !== 'SUCCESS')
    .reduce((sum, o) => sum + (Number(o.totalPrice) || 0), 0);
});

const filteredOrders = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return orders.value.filter(o => {
    const matchStatus = statusFilter.value === 'ALL' || (o.status || '').toUpperCase() === statusFilter.value;
    if (!matchStatus) return false;
    if (!q) return true;

    const idMatch = String(o.orderId).includes(q.replace('#', ''));
    const nameMatch = (o.receiverName || '').toLowerCase().includes(q);
    const phoneMatch = (o.receiverPhone || '').toLowerCase().includes(q);
    const addrMatch = (o.receiverAddress || '').toLowerCase().includes(q);
    return idMatch || nameMatch || phoneMatch || addrMatch;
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
  if (s === 'SHIPPING') return 'Đang giao';
  if (s === 'DELIVERED') return 'Đã giao (Chờ khách xác nhận)';
  if (s === 'COMPLETED') return 'Hoàn thành';
  if (s === 'CANCELED') return 'Đã hủy';
  return status || '-';
};

const getStatusBadgeClass = (status) => {
  const s = (status || '').toUpperCase();
  if (s === 'DELIVERED') return 'bg-teal-50 text-teal-700';
  if (s === 'COMPLETED') return 'bg-emerald-50 text-emerald-700';
  if (s === 'SHIPPING') return 'bg-blue-50 text-blue-700';
  if (s === 'CANCELED') return 'bg-rose-50 text-rose-700';
  return 'bg-amber-50 text-amber-700';
};

const openDetailModal = (order) => {
  detailOrder.value = order;
};

const openActionModal = (order, targetStatus) => {
  actionModal.order = order;
  actionModal.targetStatus = targetStatus;
  actionModal.note = '';
  actionModal.proofImageUrl = '';
  actionModal.open = true;
};

const handleProofUpload = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  isUploadingProof.value = true;
  try {
    const res = await OrderService.uploadDeliveryProof(file);
    actionModal.proofImageUrl = res.data?.url || '';
  } catch (err) {
    alert('Không thể tải ảnh lên: ' + (err.response?.data || err.message));
  } finally {
    isUploadingProof.value = false;
  }
};

const submitShipperUpdate = async () => {
  if (!actionModal.order) return;

  if (actionModal.targetStatus === 'CANCELED' && !actionModal.note.trim()) {
    alert('Vui lòng nhập lý do giao thất bại / hủy đơn!');
    return;
  }

  isSubmitting.value = true;
  try {
    const res = await OrderService.shipperUpdateOrder(actionModal.order.orderId, {
      status: actionModal.targetStatus,
      note: actionModal.note.trim(),
      proofImageUrl: actionModal.proofImageUrl || null
    });

    const idx = orders.value.findIndex(o => o.orderId === res.data.orderId);
    if (idx !== -1) {
      orders.value[idx] = res.data;
    }
    actionModal.open = false;
  } catch (err) {
    alert(err.response?.data?.message || 'Không thể cập nhật trạng thái đơn hàng!');
  } finally {
    isSubmitting.value = false;
  }
};
</script>
