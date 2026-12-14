<template>
  <div class="flex h-screen overflow-hidden bg-[#f8f6f6] font-sans">
    <AdminSidebar />
    <main class="flex-1 flex flex-col min-w-0 overflow-hidden">
      <!-- Top Header -->
      <header class="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
        <div class="relative w-full max-w-xl">
          <Search class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            v-model="searchQuery"
            class="w-full pl-11 pr-4 py-2.5 bg-slate-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-[#ec5b13]/50 outline-none"
            placeholder="Tìm mã đơn (#), tên người nhận, SĐT, username..."
            type="text"
          />
        </div>
        <button
          @click="router.push('/')"
          class="px-4 py-2 text-sm font-bold text-slate-600 hover:text-[#ec5b13] transition-colors shrink-0"
        >
          Về cửa hàng
        </button>
      </header>

      <!-- Main Content -->
      <div class="flex-1 overflow-y-auto p-6 sm:p-8 no-scrollbar">
        <div class="flex flex-col gap-6 max-w-7xl mx-auto">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Quản lý Đơn hàng</h2>
              <p class="text-sm text-slate-500 mt-1">Theo dõi, duyệt đơn, phân công Shipper và xử lý hủy đơn từ dữ liệu thực tế.</p>
            </div>
            <button
              @click="fetchOrdersData"
              :disabled="isLoading"
              class="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-sm rounded-xl shadow-sm transition-all self-start sm:self-auto"
            >
              <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': isLoading }" />
              <span>Làm mới</span>
            </button>
          </div>

          <!-- Thống kê nhanh -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Tổng đơn hàng</p>
              <p class="text-2xl font-black text-slate-900 mt-1">{{ orders.length }}</p>
            </div>
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-amber-500">Chờ xác nhận</p>
              <p class="text-2xl font-black text-amber-600 mt-1">{{ countByStatus('PENDING') }}</p>
            </div>
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-blue-500">Đang giao hàng</p>
              <p class="text-2xl font-black text-blue-600 mt-1">{{ countByStatus('SHIPPING') }}</p>
            </div>
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-emerald-500">Doanh thu hoàn thành</p>
              <p class="text-xl sm:text-2xl font-black text-emerald-600 mt-1">{{ formatPrice(completedRevenue) }}</p>
            </div>
          </div>

          <!-- Bảng Đơn hàng -->
          <div class="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-200 space-y-5">
            <!-- Tabs lọc trạng thái -->
            <div class="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
              <button
                v-for="tab in STATUS_TABS"
                :key="tab.value"
                @click="activeTab = tab.value"
                :class="[
                  'px-4 py-2 rounded-xl font-bold text-xs sm:text-sm transition-all inline-flex items-center gap-2',
                  activeTab === tab.value
                    ? 'bg-[#ec5b13] text-white shadow-sm'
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
            <div v-if="isLoading" class="py-16 text-center text-slate-500 font-medium">
              Đang tải danh sách đơn hàng từ hệ thống...
            </div>

            <!-- Empty -->
            <div v-else-if="filteredOrders.length === 0" class="py-16 text-center space-y-2">
              <PackageOpen class="w-12 h-12 text-slate-300 mx-auto" />
              <p class="text-slate-500 font-semibold">Không có đơn hàng nào phù hợp.</p>
            </div>

            <!-- Data Table -->
            <div v-else class="overflow-x-auto">
              <table class="w-full text-left border-collapse min-w-[820px]">
                <thead>
                  <tr class="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <th class="px-4 py-3.5">Mã đơn</th>
                    <th class="px-4 py-3.5">Khách hàng / Người nhận</th>
                    <th class="px-4 py-3.5">Ngày đặt</th>
                    <th class="px-4 py-3.5">Thanh toán</th>
                    <th class="px-4 py-3.5">Shipper</th>
                    <th class="px-4 py-3.5">Tổng tiền</th>
                    <th class="px-4 py-3.5">Trạng thái</th>
                    <th class="px-4 py-3.5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-sm">
                  <tr v-for="order in filteredOrders" :key="order.orderId" class="hover:bg-slate-50/80 transition-colors">
                    <td class="px-4 py-4 font-black text-[#ec5b13]">#{{ order.orderId }}</td>

                    <td class="px-4 py-4">
                      <p class="font-bold text-slate-900">{{ order.receiverName || order.customerUsername || 'Khách hàng' }}</p>
                      <p class="text-xs text-slate-500">{{ order.receiverPhone || '-' }}</p>
                    </td>

                    <td class="px-4 py-4 text-slate-500 text-xs font-medium whitespace-nowrap">
                      {{ formatDateTime(order.orderDate) }}
                    </td>

                    <td class="px-4 py-4">
                      <div class="flex flex-col gap-1 items-start">
                        <span class="text-xs font-bold text-slate-700">{{ order.paymentMethod || 'COD' }}</span>
                        <span :class="['px-2 py-0.5 rounded-full text-[10px] font-bold', getPaymentBadgeClass(order.paymentStatus)]">
                          {{ formatPaymentStatus(order.paymentStatus) }}
                        </span>
                      </div>
                    </td>

                    <td class="px-4 py-4 text-xs">
                      <span v-if="order.shipperName" class="font-semibold text-slate-800 inline-flex items-center gap-1">
                        <Truck class="w-3.5 h-3.5 text-[#ec5b13]" />
                        {{ order.shipperName }}
                      </span>
                      <span v-else class="text-slate-400 italic">Chưa phân công</span>
                    </td>

                    <td class="px-4 py-4 font-black text-slate-900 whitespace-nowrap">
                      {{ formatPrice(order.totalPrice) }}
                    </td>

                    <td class="px-4 py-4">
                      <span :class="['px-3 py-1 rounded-full text-[10px] font-black uppercase whitespace-nowrap', getStatusBadgeClass(order.status)]">
                        {{ formatOrderStatus(order.status) }}
                      </span>
                    </td>

                    <td class="px-4 py-4 text-right">
                      <div class="inline-flex items-center justify-end gap-2">
                        <button
                          @click="openInvoiceModal(order)"
                          class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold text-xs transition-colors"
                          title="In hóa đơn"
                        >
                          <Printer class="w-3.5 h-3.5" />
                          <span>In hóa đơn</span>
                        </button>
                        <button
                          @click="openOrderDetailModal(order)"
                          class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#ec5b13]/10 text-[#ec5b13] hover:bg-[#ec5b13] hover:text-white font-bold text-xs transition-colors"
                        >
                          <span>Xem & Xử lý</span>
                          <ChevronRight class="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Chi tiết & Xử lý Đơn hàng -->
      <div
        v-if="selectedOrder"
        @click.self="closeDetailModal"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      >
        <div class="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
          <!-- Modal Header -->
          <div class="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-[#ec5b13]/10 text-[#ec5b13] flex items-center justify-center font-black">
                #{{ selectedOrder.orderId }}
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="text-lg font-black text-slate-900">Chi tiết đơn hàng #{{ selectedOrder.orderId }}</h3>
                  <span :class="['px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase', getStatusBadgeClass(selectedOrder.status)]">
                    {{ formatOrderStatus(selectedOrder.status) }}
                  </span>
                </div>
                <p class="text-xs text-slate-500">Đặt lúc {{ formatDateTime(selectedOrder.orderDate) }} • Tài khoản: {{ selectedOrder.customerUsername || 'Khách' }}</p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <button
                @click="openInvoiceModal(selectedOrder)"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs shadow-sm transition-colors"
              >
                <Printer class="w-4 h-4 text-[#ec5b13]" />
                <span>In hóa đơn</span>
              </button>
              <button @click="closeDetailModal" class="p-1.5 hover:bg-slate-200 rounded-full transition-colors">
                <XCircle class="w-6 h-6 text-slate-400" />
              </button>
            </div>
          </div>

          <!-- Modal Body -->
          <div class="p-6 overflow-y-auto space-y-6">
            <!-- Thông báo lỗi / thành công trong modal -->
            <div v-if="modalFeedback.text"
              :class="[
                'px-4 py-3 rounded-xl text-sm font-semibold border',
                modalFeedback.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700'
              ]">
              {{ modalFeedback.text }}
            </div>

            <!-- Thông tin Giao hàng & Thanh toán -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-sm">
                <h4 class="font-black text-slate-800 flex items-center gap-1.5 text-xs uppercase tracking-wider">
                  <MapPin class="w-4 h-4 text-[#ec5b13]" /> Thông tin nhận hàng
                </h4>
                <p><strong class="text-slate-700">Người nhận:</strong> {{ selectedOrder.receiverName || '-' }}</p>
                <p><strong class="text-slate-700">Số điện thoại:</strong> {{ selectedOrder.receiverPhone || '-' }}</p>
                <p v-if="selectedOrder.receiverEmail"><strong class="text-slate-700">Email:</strong> {{ selectedOrder.receiverEmail }}</p>
                <p><strong class="text-slate-700">Địa chỉ:</strong> {{ selectedOrder.receiverAddress || '-' }}</p>
                <p v-if="selectedOrder.note" class="text-amber-700 bg-amber-50 px-2.5 py-1.5 rounded-lg text-xs">
                  <strong>Ghi chú:</strong> {{ selectedOrder.note }}
                </p>
              </div>

              <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-sm">
                <h4 class="font-black text-slate-800 flex items-center gap-1.5 text-xs uppercase tracking-wider">
                  <CreditCard class="w-4 h-4 text-[#ec5b13]" /> Thông tin thanh toán
                </h4>
                <p><strong class="text-slate-700">Phương thức:</strong> {{ selectedOrder.paymentMethod || 'COD' }}</p>
                <p class="flex items-center gap-2">
                  <strong class="text-slate-700">Trạng thái:</strong>
                  <span :class="['px-2 py-0.5 rounded-full text-[11px] font-bold', getPaymentBadgeClass(selectedOrder.paymentStatus)]">
                    {{ formatPaymentStatus(selectedOrder.paymentStatus) }}
                  </span>
                </p>
                <p v-if="selectedOrder.transactionCode">
                  <strong class="text-slate-700">Mã giao dịch:</strong>
                  <span class="font-mono text-xs bg-white px-2 py-0.5 rounded border border-slate-200 ml-1">{{ selectedOrder.transactionCode }}</span>
                </p>
                <p v-if="selectedOrder.paidAt"><strong class="text-slate-700">Thanh toán lúc:</strong> {{ formatDateTime(selectedOrder.paidAt) }}</p>
                <p v-if="selectedOrder.voucherCode"><strong class="text-slate-700">Voucher đã dùng:</strong> <span class="font-bold text-emerald-600">{{ selectedOrder.voucherCode }}</span></p>
              </div>
            </div>

            <!-- Danh sách sản phẩm trong đơn -->
            <div class="border border-slate-200 rounded-2xl overflow-hidden">
              <div class="px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-black uppercase tracking-wider text-slate-600">
                Sản phẩm trong đơn ({{ selectedOrder.orderDetails?.length || 0 }} loại)
              </div>
              <div class="divide-y divide-slate-100">
                <div
                  v-for="item in (selectedOrder.orderDetails || [])"
                  :key="item.orderDetailId"
                  class="p-4 flex items-center gap-4"
                >
                  <img
                    :src="item.bookImage || 'https://placehold.co/60x84?text=Book'"
                    :alt="item.bookTitle"
                    class="w-12 h-16 object-cover rounded-lg border border-slate-200 shrink-0"
                    referrerpolicy="no-referrer"
                  />
                  <div class="flex-1 min-w-0">
                    <p class="font-bold text-slate-900 text-sm line-clamp-1">{{ item.bookTitle }}</p>
                    <p class="text-xs text-slate-500 mt-0.5">Đơn giá: {{ formatPrice(item.price) }} × {{ item.quantity }}</p>
                  </div>
                  <div class="font-black text-slate-900 text-sm whitespace-nowrap">
                    {{ formatPrice(Number(item.price) * Number(item.quantity)) }}
                  </div>
                </div>
              </div>
              <div class="px-5 py-4 bg-slate-50 border-t border-slate-200 space-y-1.5 text-sm">
                <div class="flex justify-between text-slate-600">
                  <span>Phí vận chuyển</span>
                  <span class="font-semibold">{{ formatPrice(selectedOrder.shippingFee || 0) }}</span>
                </div>
                <div v-if="(selectedOrder.discountAmount || 0) > 0" class="flex justify-between text-emerald-600 font-semibold">
                  <span>Giảm giá ({{ selectedOrder.voucherCode }})</span>
                  <span>-{{ formatPrice(selectedOrder.discountAmount) }}</span>
                </div>
                <div class="flex justify-between items-baseline pt-2 border-t border-slate-200">
                  <span class="font-bold text-slate-900">Tổng cộng</span>
                  <span class="text-xl font-black text-[#ec5b13]">{{ formatPrice(selectedOrder.totalPrice) }}</span>
                </div>
              </div>
            </div>

            <!-- Khu vực Xử lý đơn hàng (Chỉ hiện khi đơn chưa Hoàn thành / Đã hủy) -->
            <div
              v-if="!isTerminalStatus(selectedOrder.status)"
              class="p-5 rounded-2xl bg-orange-50/70 border border-orange-200 space-y-4"
            >
              <h4 class="font-black text-slate-900 text-sm flex items-center gap-2">
                <Truck class="w-4 h-4 text-[#ec5b13]" /> Xử lý đơn hàng & Phân công Shipper
              </h4>

              <div class="space-y-3">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label class="text-xs font-bold text-slate-700">Chọn Shipper phụ trách</label>
                  <div class="relative w-full sm:w-72">
                    <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      v-model="shipperSearchQuery"
                      type="text"
                      placeholder="Tìm tên Shipper hoặc khu vực..."
                      class="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#ec5b13]/40"
                    />
                  </div>
                </div>

                <div class="max-h-44 overflow-y-auto space-y-1.5 pr-1">
                  <button
                    v-for="s in filteredShippers"
                    :key="s.userId"
                    type="button"
                    @click="selectedShipperId = s.userId"
                    :class="[
                      'w-full text-left px-3.5 py-2.5 rounded-xl border transition-all flex items-center justify-between gap-3',
                      selectedShipperId === s.userId
                        ? 'bg-[#ec5b13]/10 border-[#ec5b13] ring-1 ring-[#ec5b13]/30'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    ]"
                  >
                    <div class="min-w-0">
                      <p class="text-xs font-bold text-slate-900">
                        {{ s.fullName || s.username }}
                        <span class="font-normal text-slate-500">({{ s.phone || s.username }})</span>
                      </p>
                      <p class="text-[11px] text-slate-500 mt-0.5 truncate">
                        📍 Khu vực: {{ s.address || 'Chưa cập nhật khu vực' }}
                      </p>
                    </div>
                    <span
                      v-if="selectedShipperId === s.userId"
                      class="text-[11px] font-black text-[#ec5b13] shrink-0"
                    >
                      Đã chọn ✓
                    </span>
                  </button>
                  <p v-if="filteredShippers.length === 0" class="text-xs text-slate-400 text-center py-3">
                    Không tìm thấy Shipper phù hợp.
                  </p>
                </div>

                <button
                  v-if="selectedShipperId && selectedShipperId !== selectedOrder.shipperId"
                  type="button"
                  @click="handleUpdateOrder(null)"
                  :disabled="isUpdatingOrder"
                  class="h-9 px-4 bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold text-xs rounded-xl transition-colors disabled:opacity-50"
                >
                  Lưu phân công Shipper
                </button>
              </div>

              <div class="flex flex-wrap gap-2.5 pt-2 border-t border-orange-200/70">
                <button
                  v-if="selectedOrder.status === 'PENDING'"
                  type="button"
                  @click="handleUpdateOrder('CONFIRMED')"
                  :disabled="isUpdatingOrder"
                  class="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-colors disabled:opacity-50"
                >
                  ✓ Xác nhận đơn hàng
                </button>

                <button
                  v-if="selectedOrder.status === 'PENDING' || selectedOrder.status === 'CONFIRMED'"
                  type="button"
                  @click="handleUpdateOrder('SHIPPING')"
                  :disabled="isUpdatingOrder"
                  class="px-4 py-2.5 bg-[#ec5b13] hover:bg-[#d44d0c] text-white font-bold text-xs rounded-xl transition-colors disabled:opacity-50"
                >
                  🚚 Giao cho Shipper (Đang giao)
                </button>

                <button
                  v-if="selectedOrder.status === 'RETURN_REQUESTED'"
                  type="button"
                  @click="handleUpdateOrder('RETURNED')"
                  :disabled="isUpdatingOrder"
                  class="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl transition-colors disabled:opacity-50"
                >
                  ↩ Duyệt Trả hàng & Hoàn tiền
                </button>

                <button
                  v-if="selectedOrder.status === 'RETURN_REQUESTED'"
                  type="button"
                  @click="handleUpdateOrder('COMPLETED')"
                  :disabled="isUpdatingOrder"
                  class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-colors disabled:opacity-50"
                >
                  ✓ Từ chối trả hàng (Hoàn thành)
                </button>

                <button
                  v-if="selectedOrder.status === 'SHIPPING'"
                  type="button"
                  @click="handleUpdateOrder('COMPLETED')"
                  :disabled="isUpdatingOrder"
                  class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-colors disabled:opacity-50"
                >
                  ✅ Đánh dấu Hoàn thành
                </button>

                <button
                  type="button"
                  @click="handleCancelOrder"
                  :disabled="isUpdatingOrder"
                  class="px-4 py-2.5 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl transition-colors disabled:opacity-50 ml-auto"
                >
                  ✕ Hủy đơn & Hoàn kho
                </button>
              </div>
            </div>

            <!-- Lịch sử trạng thái -->
            <div v-if="selectedOrder.statusHistory?.length > 0" class="space-y-2.5">
              <h4 class="text-xs font-black uppercase tracking-wider text-slate-500">Lịch sử xử lý đơn hàng</h4>
              <div class="space-y-2">
                <div
                  v-for="h in selectedOrder.statusHistory"
                  :key="h.historyId"
                  class="flex items-center justify-between text-xs bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-100"
                >
                  <div class="flex items-center gap-2">
                    <span class="font-bold text-slate-700">{{ formatOrderStatus(h.oldStatus || 'MỚI TẠO') }}</span>
                    <span class="text-slate-400">→</span>
                    <span class="font-bold text-[#ec5b13]">{{ formatOrderStatus(h.newStatus) }}</span>
                    <span v-if="h.changedBy" class="text-slate-400">(bởi {{ h.changedBy }})</span>
                  </div>
                  <span class="text-slate-400">{{ formatDateTime(h.changedAt) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- Modal Xem trước & In hóa đơn -->
      <InvoicePrintModal :order="invoiceOrder" @close="invoiceOrder = null" />
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  Search, ChevronRight, RefreshCw, Truck, MapPin, CreditCard, XCircle, PackageOpen, Printer
} from 'lucide-vue-next';
import AdminSidebar from '../components/AdminSidebar.vue';
import InvoicePrintModal from '../components/InvoicePrintModal.vue';
import { OrderService } from '../services/order.service';
import { VIETNAM_AREAS } from '../data/vietnamAreas';

const router = useRouter();

const STATUS_TABS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING', label: 'Chờ xác nhận' },
  { value: 'CONFIRMED', label: 'Đã xác nhận' },
  { value: 'SHIPPING', label: 'Đang giao' },
  { value: 'DELIVERED', label: 'Đã giao' },
  { value: 'RETURN_REQUESTED', label: 'Yêu cầu trả hàng' },
  { value: 'RETURNED', label: 'Đã trả hàng' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
  { value: 'CANCELED', label: 'Đã hủy' }
];

const orders = ref([]);
const shippers = ref([]);
const searchQuery = ref('');
const activeTab = ref('ALL');
const isLoading = ref(true);

const selectedOrder = ref(null);
const invoiceOrder = ref(null);
const selectedShipperId = ref(null);
const shipperSearchQuery = ref('');
const isUpdatingOrder = ref(false);

const normalizeShipperText = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();

const filteredShippers = computed(() => {
  const q = normalizeShipperText(shipperSearchQuery.value);
  if (!q) return shippers.value;
  return shippers.value.filter(s => {
    const name = normalizeShipperText(s.fullName || s.username);
    const phone = normalizeShipperText(s.phone);
    const area = normalizeShipperText(s.address);
    const matchedAreaObj = VIETNAM_AREAS.find(a => normalizeShipperText(a.label) === area);
    const oldArea = matchedAreaObj ? normalizeShipperText(matchedAreaObj.oldArea) : '';
    return name.includes(q) || phone.includes(q) || area.includes(q) || oldArea.includes(q);
  });
});
const modalFeedback = ref({ type: '', text: '' });

const openInvoiceModal = (order) => {
  invoiceOrder.value = order;
};

const fetchOrdersData = async () => {
  isLoading.value = true;
  try {
    const [ordersRes, shippersRes] = await Promise.all([
      OrderService.adminGetAllOrders(),
      OrderService.adminGetShippers()
    ]);
    orders.value = Array.isArray(ordersRes.data) ? ordersRes.data : [];
    shippers.value = Array.isArray(shippersRes.data) ? shippersRes.data : [];
  } catch (err) {
    console.error('Lỗi tải danh sách đơn hàng:', err);
  } finally {
    isLoading.value = false;
  }
};

onMounted(fetchOrdersData);

const countByStatus = (status) => {
  return orders.value.filter(o => (o.status || '').toUpperCase() === status).length;
};

const completedRevenue = computed(() => {
  return orders.value
    .filter(o => (o.status || '').toUpperCase() === 'COMPLETED')
    .reduce((sum, o) => sum + (Number(o.totalPrice) || 0), 0);
});

const filteredOrders = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return orders.value.filter(o => {
    const statusMatch = activeTab.value === 'ALL' || (o.status || '').toUpperCase() === activeTab.value;
    if (!statusMatch) return false;
    if (!q) return true;

    const idMatch = String(o.orderId).includes(q.replace('#', ''));
    const nameMatch = (o.receiverName || '').toLowerCase().includes(q);
    const phoneMatch = (o.receiverPhone || '').toLowerCase().includes(q);
    const userMatch = (o.customerUsername || '').toLowerCase().includes(q);
    return idMatch || nameMatch || phoneMatch || userMatch;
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
  if (s === 'DELIVERED') return 'Đã giao';
  if (s === 'RETURN_REQUESTED') return 'Yêu cầu trả hàng';
  if (s === 'RETURNED') return 'Đã trả hàng';
  if (s === 'COMPLETED') return 'Hoàn thành';
  if (s === 'CANCELED') return 'Đã hủy';
  return status || '-';
};

const getStatusBadgeClass = (status) => {
  const s = (status || '').toUpperCase();
  if (s === 'COMPLETED') return 'bg-emerald-50 text-emerald-700';
  if (s === 'DELIVERED') return 'bg-teal-50 text-teal-700';
  if (s === 'RETURN_REQUESTED') return 'bg-orange-50 text-orange-700';
  if (s === 'RETURNED') return 'bg-purple-50 text-purple-700';
  if (s === 'SHIPPING') return 'bg-blue-50 text-blue-700';
  if (s === 'CONFIRMED') return 'bg-indigo-50 text-indigo-700';
  if (s === 'CANCELED') return 'bg-rose-50 text-rose-700';
  return 'bg-amber-50 text-amber-700';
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

const isTerminalStatus = (status) => {
  const s = (status || '').toUpperCase();
  return s === 'COMPLETED' || s === 'CANCELED' || s === 'RETURNED';
};

const openOrderDetailModal = (order) => {
  selectedOrder.value = order;
  selectedShipperId.value = order.shipperId || null;
  modalFeedback.value = { type: '', text: '' };
};

const closeDetailModal = () => {
  selectedOrder.value = null;
  modalFeedback.value = { type: '', text: '' };
};

const handleUpdateOrder = async (newStatus) => {
  if (!selectedOrder.value) return;

  isUpdatingOrder.value = true;
  modalFeedback.value = { type: '', text: '' };
  try {
    const res = await OrderService.adminUpdateOrder(selectedOrder.value.orderId, {
      status: newStatus,
      shipperId: selectedShipperId.value
    });

    selectedOrder.value = res.data;
    selectedShipperId.value = res.data.shipperId || null;

    // Cập nhật ngay trong danh sách bên ngoài
    const idx = orders.value.findIndex(o => o.orderId === res.data.orderId);
    if (idx !== -1) {
      orders.value[idx] = res.data;
    }

    modalFeedback.value = {
      type: 'success',
      text: newStatus ? `Đã cập nhật đơn hàng sang trạng thái "${formatOrderStatus(newStatus)}"!` : 'Đã lưu phân công Shipper thành công!'
    };
  } catch (err) {
    modalFeedback.value = {
      type: 'error',
      text: err.response?.data?.message || 'Không thể cập nhật đơn hàng!'
    };
  } finally {
    isUpdatingOrder.value = false;
  }
};

const handleCancelOrder = async () => {
  if (!selectedOrder.value) return;
  if (!confirm(`Cậu có chắc muốn hủy đơn #${selectedOrder.value.orderId}? Tồn kho sách và voucher (nếu có) sẽ được hoàn lại tự động.`)) {
    return;
  }
  await handleUpdateOrder('CANCELED');
};
</script>
