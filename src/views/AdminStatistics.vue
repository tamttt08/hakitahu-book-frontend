<template>
  <div class="flex h-screen overflow-hidden bg-[#f8f6f6] font-sans">
    <AdminSidebar />
    <main class="flex-1 flex flex-col min-w-0 overflow-hidden">
      <!-- Top Header -->
      <header class="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
        <div>
          <h2 class="text-xl font-black text-slate-900 tracking-tight">Thống kê &amp; Báo cáo Doanh thu</h2>
          <p class="text-xs text-slate-500">Số liệu thực tế tính theo các đơn hàng đã hoàn thành (COMPLETED).</p>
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
          <!-- Bộ lọc ngày & Xuất báo cáo -->
          <div class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-end justify-between gap-4">
            <div class="flex flex-wrap items-end gap-3">
              <div class="space-y-1">
                <label class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Từ ngày</label>
                <input
                  v-model="fromDate"
                  type="date"
                  class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-[#ec5b13]/40"
                />
              </div>
              <div class="space-y-1">
                <label class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Đến ngày</label>
                <input
                  v-model="toDate"
                  type="date"
                  class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-[#ec5b13]/40"
                />
              </div>
              <button
                @click="fetchStatistics"
                :disabled="isLoading"
                class="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors"
              >
                Lọc thống kê
              </button>
              <button
                v-if="fromDate || toDate"
                @click="clearFilter"
                class="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors"
              >
                Xóa lọc
              </button>
            </div>

            <div class="flex items-center gap-2.5">
              <button
                @click="fetchStatistics"
                :disabled="isLoading"
                class="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl shadow-sm transition-all"
              >
                <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': isLoading }" />
                <span>Làm mới</span>
              </button>
              <button
                @click="exportRevenueCsv"
                :disabled="isLoading"
                class="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all disabled:opacity-50"
              >
                <Download class="w-4 h-4" />
                <span>Xuất file doanh thu (Excel/CSV)</span>
              </button>
            </div>
          </div>

          <!-- 4 KPI Cards -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-emerald-600">Tổng doanh thu</p>
              <p class="text-xl sm:text-2xl font-black text-emerald-600 mt-1">{{ formatPrice(stats.totalRevenue) }}</p>
              <p class="text-[11px] text-slate-400 mt-1">Từ đơn đã hoàn thành</p>
            </div>
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-blue-500">Đơn hoàn thành</p>
              <p class="text-2xl font-black text-slate-900 mt-1">
                {{ stats.completedOrders }}
                <span class="text-sm font-semibold text-slate-400">/ {{ stats.totalOrders }} đơn</span>
              </p>
              <p class="text-[11px] text-slate-400 mt-1">Tỷ lệ hoàn tất: {{ completionRate }}%</p>
            </div>
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-[#ec5b13]">Tổng sách đã bán</p>
              <p class="text-2xl font-black text-[#ec5b13] mt-1">{{ stats.totalBooksSold }} cuốn</p>
              <p class="text-[11px] text-slate-400 mt-1">{{ stats.topBooks.length }} đầu sách có lượt mua</p>
            </div>
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-indigo-500">Khách đã mua hàng</p>
              <p class="text-2xl font-black text-indigo-600 mt-1">{{ stats.activeBuyersCount }} khách</p>
              <p class="text-[11px] text-slate-400 mt-1">Có ít nhất 1 đơn hoàn thành</p>
            </div>
          </div>

          <!-- Biểu đồ doanh thu theo tháng & Trạng thái đơn -->
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div class="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div class="flex items-center justify-between">
                <h3 class="font-black text-slate-900 text-base flex items-center gap-2">
                  <BarChart3 class="w-5 h-5 text-[#ec5b13]" />
                  <span>Doanh thu theo tháng</span>
                </h3>
                <span class="text-xs text-slate-400">{{ stats.monthlyRevenue.length }} tháng có doanh thu</span>
              </div>

              <div v-if="stats.monthlyRevenue.length === 0" class="py-12 text-center text-sm text-slate-400">
                Chưa có dữ liệu doanh thu trong khoảng thời gian đã chọn.
              </div>
              <div v-else class="flex items-end gap-3 h-56 pt-6 pb-2 overflow-x-auto">
                <div
                  v-for="m in stats.monthlyRevenue"
                  :key="m.month"
                  class="flex-1 min-w-[56px] flex flex-col items-center gap-2 group h-full justify-end"
                >
                  <span class="text-[10px] font-bold text-slate-600 opacity-90 whitespace-nowrap">
                    {{ formatCompactPrice(m.revenue) }}
                  </span>
                  <div
                    class="w-full max-w-[44px] bg-[#ec5b13]/85 group-hover:bg-[#ec5b13] rounded-t-xl transition-all"
                    :style="{ height: `${getBarHeight(m.revenue)}%` }"
                    :title="`${m.month}: ${formatPrice(m.revenue)} (${m.orderCount} đơn)`"
                  ></div>
                  <div class="text-center">
                    <p class="text-[11px] font-bold text-slate-700">{{ m.month }}</p>
                    <p class="text-[10px] text-slate-400">{{ m.orderCount }} đơn</p>
                  </div>
                </div>
              </div>
            </div>

            <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h3 class="font-black text-slate-900 text-base">Đơn hàng theo trạng thái</h3>
              <div v-if="Object.keys(stats.statusCounts).length === 0" class="py-10 text-center text-sm text-slate-400">
                Chưa có đơn hàng nào.
              </div>
              <div v-else class="space-y-3">
                <div v-for="(count, st) in stats.statusCounts" :key="st" class="space-y-1">
                  <div class="flex justify-between text-xs font-bold">
                    <span class="text-slate-700">{{ formatOrderStatus(st) }}</span>
                    <span class="text-slate-900">{{ count }} đơn</span>
                  </div>
                  <div class="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      class="h-full rounded-full transition-all"
                      :class="getStatusBarClass(st)"
                      :style="{ width: `${stats.totalOrders > 0 ? Math.round((count / stats.totalOrders) * 100) : 0}%` }"
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Top Sản phẩm bán chạy & Top Người dùng mua nhiều nhất -->
          <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <!-- Top Sản phẩm bán chạy -->
            <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 class="font-black text-slate-900 text-base flex items-center gap-2">
                  <Trophy class="w-5 h-5 text-amber-500" />
                  <span>Top Sản phẩm bán chạy</span>
                </h3>
                <span class="text-xs text-slate-400">Theo số lượng bán</span>
              </div>

              <div v-if="stats.topBooks.length === 0" class="py-10 text-center text-sm text-slate-400">
                Chưa có sản phẩm nào được bán thành công.
              </div>
              <div v-else class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr class="border-b border-slate-200 font-bold uppercase text-slate-500">
                      <th class="py-2.5 pr-2">#</th>
                      <th class="py-2.5 px-2">Sách</th>
                      <th class="py-2.5 px-2 text-center">Đã bán</th>
                      <th class="py-2.5 px-2 text-center">Tồn kho</th>
                      <th class="py-2.5 pl-2 text-right">Doanh thu</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    <tr v-for="(b, idx) in stats.topBooks" :key="b.bookId" class="hover:bg-slate-50">
                      <td class="py-3 pr-2 font-black" :class="idx < 3 ? 'text-[#ec5b13]' : 'text-slate-400'">
                        #{{ idx + 1 }}
                      </td>
                      <td class="py-3 px-2">
                        <div class="flex items-center gap-2.5 max-w-[210px]">
                          <img
                            :src="b.image || 'https://placehold.co/40x56?text=Book'"
                            :alt="b.title"
                            class="w-8 h-11 object-cover rounded border border-slate-200 shrink-0"
                            referrerpolicy="no-referrer"
                          />
                          <div class="min-w-0">
                            <p class="font-bold text-slate-900 line-clamp-1">{{ b.title }}</p>
                            <p class="text-[11px] text-slate-400 truncate">{{ b.author || '-' }}</p>
                          </div>
                        </div>
                      </td>
                      <td class="py-3 px-2 text-center font-black text-blue-600">{{ b.soldQuantity }}</td>
                      <td class="py-3 px-2 text-center font-semibold" :class="b.currentStock < 10 ? 'text-amber-600' : 'text-slate-600'">
                        {{ b.currentStock }}
                      </td>
                      <td class="py-3 pl-2 text-right font-bold text-emerald-700 whitespace-nowrap">
                        {{ formatPrice(b.revenue) }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Top Người dùng mua nhiều nhất -->
            <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 class="font-black text-slate-900 text-base flex items-center gap-2">
                  <Users class="w-5 h-5 text-indigo-500" />
                  <span>Top Khách hàng mua nhiều nhất</span>
                </h3>
                <span class="text-xs text-slate-400">Tính theo đơn hoàn thành</span>
              </div>

              <div v-if="stats.topUsers.length === 0" class="py-10 text-center text-sm text-slate-400">
                Chưa có khách hàng nào có đơn hoàn thành.
              </div>
              <div v-else class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr class="border-b border-slate-200 font-bold uppercase text-slate-500">
                      <th class="py-2.5 pr-2">#</th>
                      <th class="py-2.5 px-2">Khách hàng</th>
                      <th class="py-2.5 px-2 text-center">Số đơn</th>
                      <th class="py-2.5 pl-2 text-right">Tổng chi tiêu</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    <tr v-for="(u, idx) in stats.topUsers" :key="u.userId" class="hover:bg-slate-50">
                      <td class="py-3 pr-2 font-black" :class="idx < 3 ? 'text-[#ec5b13]' : 'text-slate-400'">
                        #{{ idx + 1 }}
                      </td>
                      <td class="py-3 px-2">
                        <p class="font-bold text-slate-900">{{ u.fullName }}</p>
                        <p class="text-[11px] text-slate-400">{{ u.phone || u.email || u.username }}</p>
                      </td>
                      <td class="py-3 px-2 text-center">
                        <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-black">
                          {{ u.completedOrderCount }} đơn
                        </span>
                      </td>
                      <td class="py-3 pl-2 text-right font-black text-emerald-700 whitespace-nowrap">
                        {{ formatPrice(u.totalSpent) }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { RefreshCw, Download, BarChart3, Trophy, Users } from 'lucide-vue-next';
import AdminSidebar from '../components/AdminSidebar.vue';
import { StatisticsService } from '../services/statistics.service';

const router = useRouter();

const fromDate = ref('');
const toDate = ref('');
const isLoading = ref(true);
const stats = ref({
  totalRevenue: 0,
  totalOrders: 0,
  completedOrders: 0,
  totalBooksSold: 0,
  activeBuyersCount: 0,
  statusCounts: {},
  monthlyRevenue: [],
  topBooks: [],
  topUsers: [],
  revenueOrders: []
});

const fetchStatistics = async () => {
  isLoading.value = true;
  try {
    const res = await StatisticsService.getOverview(fromDate.value, toDate.value);
    stats.value = {
      totalRevenue: res.data?.totalRevenue || 0,
      totalOrders: res.data?.totalOrders || 0,
      completedOrders: res.data?.completedOrders || 0,
      totalBooksSold: res.data?.totalBooksSold || 0,
      activeBuyersCount: res.data?.activeBuyersCount || 0,
      statusCounts: res.data?.statusCounts || {},
      monthlyRevenue: res.data?.monthlyRevenue || [],
      topBooks: res.data?.topBooks || [],
      topUsers: res.data?.topUsers || [],
      revenueOrders: res.data?.revenueOrders || []
    };
  } catch (err) {
    console.error('Lỗi tải dữ liệu thống kê:', err);
  } finally {
    isLoading.value = false;
  }
};

onMounted(fetchStatistics);

const clearFilter = () => {
  fromDate.value = '';
  toDate.value = '';
  fetchStatistics();
};

const completionRate = computed(() => {
  if (!stats.value.totalOrders) return 0;
  return Math.round((stats.value.completedOrders / stats.value.totalOrders) * 100);
});

const maxMonthlyRevenue = computed(() => {
  if (!stats.value.monthlyRevenue.length) return 1;
  return Math.max(...stats.value.monthlyRevenue.map(m => Number(m.revenue) || 0), 1);
});

const getBarHeight = (rev) => {
  const pct = Math.round(((Number(rev) || 0) / maxMonthlyRevenue.value) * 100);
  return Math.max(pct, 8);
};

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);
};

const formatCompactPrice = (price) => {
  const n = Number(price) || 0;
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}tr`;
  if (n >= 1000) return `${Math.round(n / 1000)}k`;
  return `${n}đ`;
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
  return s || '-';
};

const getStatusBarClass = (status) => {
  const s = (status || '').toUpperCase();
  if (s === 'COMPLETED') return 'bg-emerald-500';
  if (s === 'DELIVERED') return 'bg-teal-500';
  if (s === 'SHIPPING') return 'bg-blue-500';
  if (s === 'CONFIRMED') return 'bg-indigo-500';
  if (s === 'RETURN_REQUESTED') return 'bg-orange-500';
  if (s === 'RETURNED') return 'bg-purple-500';
  if (s === 'CANCELED') return 'bg-rose-500';
  return 'bg-amber-500';
};

const csvCell = (val) => {
  const s = String(val ?? '').replace(/"/g, '""');
  return `"${s}"`;
};

const exportRevenueCsv = () => {
  const lines = [];
  lines.push(['BÁO CÁO DOANH THU HAKITAHU BOOK'].map(csvCell).join(','));
  lines.push(['Khoảng thời gian', `${fromDate.value || 'Từ đầu'} đến ${toDate.value || 'Hiện tại'}`].map(csvCell).join(','));
  lines.push(['Tổng doanh thu (VNĐ)', stats.value.totalRevenue, 'Số đơn hoàn thành', stats.value.completedOrders, 'Tổng sách bán', stats.value.totalBooksSold].map(csvCell).join(','));
  lines.push('');

  lines.push(['=== DOANH THU THEO THÁNG ==='].map(csvCell).join(','));
  lines.push(['Tháng', 'Số đơn hoàn thành', 'Phí vận chuyển', 'Giảm giá', 'Doanh thu'].map(csvCell).join(','));
  for (const m of stats.value.monthlyRevenue) {
    lines.push([m.month, m.orderCount, m.shippingFee, m.discountAmount, m.revenue].map(csvCell).join(','));
  }
  lines.push('');

  lines.push(['=== CHI TIẾT ĐƠN HÀNG HOÀN THÀNH ==='].map(csvCell).join(','));
  lines.push(['Mã đơn', 'Ngày đặt', 'Khách hàng', 'Người nhận', 'Phương thức TT', 'Phí ship', 'Giảm giá', 'Tổng thanh toán'].map(csvCell).join(','));
  for (const o of stats.value.revenueOrders) {
    const dt = o.orderDate ? new Date(o.orderDate).toLocaleString('vi-VN') : '';
    lines.push([
      `#${o.orderId}`,
      dt,
      o.customerName || '',
      o.receiverName || '',
      o.paymentMethod || 'COD',
      o.shippingFee || 0,
      o.discountAmount || 0,
      o.totalPrice || 0
    ].map(csvCell).join(','));
  }

  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `bao-cao-doanh-thu_${today}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
</script>
