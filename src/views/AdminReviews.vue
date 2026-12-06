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
            placeholder="Tìm theo tên sách, khách hàng hoặc nội dung bình luận..."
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
              <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Quản lý Đánh giá</h2>
              <p class="text-sm text-slate-500 mt-1">Theo dõi đánh giá theo từng sản phẩm, ẩn hoặc xóa các bình luận không phù hợp.</p>
            </div>
            <button
              @click="fetchReviews"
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
              <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Tổng đánh giá</p>
              <p class="text-2xl font-black text-slate-900 mt-1">{{ reviews.length }}</p>
            </div>
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-emerald-500">Đang hiển thị</p>
              <p class="text-2xl font-black text-emerald-600 mt-1">{{ visibleCount }}</p>
            </div>
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-amber-500">Đang bị ẩn</p>
              <p class="text-2xl font-black text-amber-600 mt-1">{{ hiddenCount }}</p>
            </div>
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-[#ec5b13]">Điểm trung bình</p>
              <p class="text-2xl font-black text-[#ec5b13] mt-1">{{ avgRating }} ★</p>
            </div>
          </div>

          <!-- Bảng Đánh giá -->
          <div class="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-200 space-y-5">
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="tab in VISIBILITY_TABS"
                  :key="tab.value"
                  @click="activeVisibility = tab.value"
                  :class="[
                    'px-4 py-2 rounded-xl font-bold text-xs sm:text-sm transition-all',
                    activeVisibility === tab.value
                      ? 'bg-[#ec5b13] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100'
                  ]"
                >
                  {{ tab.label }}
                </button>
              </div>

              <select
                v-model="starFilter"
                class="px-3.5 py-2 bg-slate-100 rounded-xl text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-[#ec5b13]/40"
              >
                <option value="ALL">Tất cả số sao</option>
                <option :value="5">5 sao</option>
                <option :value="4">4 sao</option>
                <option :value="3">3 sao</option>
                <option :value="2">2 sao</option>
                <option :value="1">1 sao</option>
              </select>
            </div>

            <div v-if="isLoading" class="py-12 text-center text-slate-400 text-sm">
              Đang tải danh sách đánh giá...
            </div>

            <div v-else-if="filteredReviews.length === 0" class="py-14 text-center space-y-2">
              <MessageSquare class="w-12 h-12 text-slate-300 mx-auto" />
              <p class="text-slate-600 font-bold">Chưa có đánh giá nào</p>
              <p class="text-xs text-slate-400">Không tìm thấy đánh giá phù hợp với bộ lọc hiện tại.</p>
            </div>

            <div v-else class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <th class="px-4 py-3">Sản phẩm</th>
                    <th class="px-4 py-3">Khách hàng</th>
                    <th class="px-4 py-3">Đánh giá</th>
                    <th class="px-4 py-3">Bình luận</th>
                    <th class="px-4 py-3">Trạng thái</th>
                    <th class="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-sm">
                  <tr v-for="rev in filteredReviews" :key="rev.reviewId" class="hover:bg-slate-50/80 transition-colors">
                    <td class="px-4 py-4">
                      <div class="flex items-center gap-3 max-w-[220px]">
                        <img
                          :src="rev.bookImage || 'https://placehold.co/48x64?text=Book'"
                          :alt="rev.bookTitle"
                          class="w-10 h-14 object-cover rounded-lg border border-slate-200 shrink-0"
                          referrerpolicy="no-referrer"
                        />
                        <div class="min-w-0">
                          <p class="font-bold text-slate-900 text-xs line-clamp-2">{{ rev.bookTitle }}</p>
                          <p class="text-[11px] text-slate-400 mt-0.5">Đơn #{{ rev.orderId || '-' }}</p>
                        </div>
                      </div>
                    </td>
                    <td class="px-4 py-4">
                      <p class="font-bold text-slate-800 text-xs">{{ rev.fullName || rev.username }}</p>
                      <p class="text-[11px] text-slate-400">{{ formatDateTime(rev.createdAt) }}</p>
                    </td>
                    <td class="px-4 py-4">
                      <div class="flex items-center gap-0.5">
                        <Star
                          v-for="s in 5"
                          :key="s"
                          class="w-3.5 h-3.5"
                          :class="s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'"
                        />
                      </div>
                    </td>
                    <td class="px-4 py-4 max-w-xs">
                      <p class="text-xs text-slate-700 leading-relaxed break-words">
                        {{ rev.comment || '(Không có bình luận)' }}
                      </p>
                    </td>
                    <td class="px-4 py-4">
                      <span
                        :class="[
                          'px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap',
                          rev.status ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'
                        ]"
                      >
                        {{ rev.status ? 'Đang hiển thị' : 'Đã ẩn' }}
                      </span>
                    </td>
                    <td class="px-4 py-4 text-right">
                      <div class="inline-flex items-center justify-end gap-2">
                        <button
                          @click="handleToggleVisibility(rev)"
                          :disabled="busyId === rev.reviewId"
                          :class="[
                            'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold text-xs transition-colors disabled:opacity-50',
                            rev.status
                              ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          ]"
                        >
                          <EyeOff v-if="rev.status" class="w-3.5 h-3.5" />
                          <Eye v-else class="w-3.5 h-3.5" />
                          <span>{{ rev.status ? 'Ẩn' : 'Hiện' }}</span>
                        </button>
                        <button
                          @click="handleDelete(rev)"
                          :disabled="busyId === rev.reviewId"
                          class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white font-bold text-xs transition-colors disabled:opacity-50"
                        >
                          <Trash2 class="w-3.5 h-3.5" />
                          <span>Xóa</span>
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
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { Search, RefreshCw, Star, Eye, EyeOff, Trash2, MessageSquare } from 'lucide-vue-next';
import AdminSidebar from '../components/AdminSidebar.vue';
import { ReviewService } from '../services/review.service';

const router = useRouter();

const VISIBILITY_TABS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'VISIBLE', label: 'Đang hiển thị' },
  { value: 'HIDDEN', label: 'Đã ẩn' }
];

const reviews = ref([]);
const isLoading = ref(true);
const searchQuery = ref('');
const activeVisibility = ref('ALL');
const starFilter = ref('ALL');
const busyId = ref(null);

const fetchReviews = async () => {
  isLoading.value = true;
  try {
    const res = await ReviewService.adminGetAllReviews();
    reviews.value = Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    console.error('Lỗi tải danh sách đánh giá:', err);
  } finally {
    isLoading.value = false;
  }
};

onMounted(fetchReviews);

const visibleCount = computed(() => reviews.value.filter(r => r.status).length);
const hiddenCount = computed(() => reviews.value.filter(r => !r.status).length);
const avgRating = computed(() => {
  if (reviews.value.length === 0) return '0.0';
  const sum = reviews.value.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
  return (sum / reviews.value.length).toFixed(1);
});

const filteredReviews = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return reviews.value.filter(r => {
    if (activeVisibility.value === 'VISIBLE' && !r.status) return false;
    if (activeVisibility.value === 'HIDDEN' && r.status) return false;
    if (starFilter.value !== 'ALL' && Number(r.rating) !== Number(starFilter.value)) return false;
    if (!q) return true;
    const bookMatch = (r.bookTitle || '').toLowerCase().includes(q);
    const userMatch = (r.fullName || r.username || '').toLowerCase().includes(q);
    const commentMatch = (r.comment || '').toLowerCase().includes(q);
    return bookMatch || userMatch || commentMatch;
  });
});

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

const handleToggleVisibility = async (rev) => {
  busyId.value = rev.reviewId;
  try {
    const res = await ReviewService.adminToggleVisibility(rev.reviewId);
    rev.status = res.data?.status ?? !rev.status;
  } catch (err) {
    alert(err.response?.data?.message || 'Không thể cập nhật trạng thái đánh giá!');
  } finally {
    busyId.value = null;
  }
};

const handleDelete = async (rev) => {
  if (!confirm(`Cậu có chắc muốn xóa vĩnh viễn đánh giá của "${rev.fullName || rev.username}" không?`)) return;
  busyId.value = rev.reviewId;
  try {
    await ReviewService.adminDeleteReview(rev.reviewId);
    reviews.value = reviews.value.filter(r => r.reviewId !== rev.reviewId);
  } catch (err) {
    alert(err.response?.data?.message || 'Không thể xóa đánh giá!');
  } finally {
    busyId.value = null;
  }
};
</script>
