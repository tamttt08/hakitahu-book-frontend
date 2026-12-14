<template>
  <div class="flex h-screen overflow-hidden bg-[#f8f6f6] font-sans">
    <ShipperSidebar />
    <main class="flex-1 flex flex-col min-w-0 overflow-hidden">
      <header class="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
        <div>
          <h2 class="text-xl font-black text-slate-900 tracking-tight">Hồ sơ Shipper</h2>
          <p class="text-xs text-slate-500">Quản lý thông tin tài xế, hiệu suất giao hàng và bảo mật tài khoản.</p>
        </div>
        <button
          @click="router.push('/shipper/orders')"
          class="px-4 py-2 text-sm font-bold text-[#308ce8] hover:bg-blue-50 rounded-xl transition-colors"
        >
          ← Về danh sách đơn giao
        </button>
      </header>

      <div class="flex-1 overflow-y-auto p-6 sm:p-8 no-scrollbar">
        <div class="max-w-4xl mx-auto space-y-6">
          <!-- Thẻ thông tin tài xế & hiệu suất -->
          <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div class="flex items-center gap-4">
              <div class="w-16 h-16 rounded-2xl bg-[#308ce8] text-white flex items-center justify-center text-2xl font-black shadow-md shadow-blue-500/20">
                {{ initials }}
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="text-lg font-black text-slate-900">{{ form.fullName || form.username || 'Shipper' }}</h3>
                  <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700">
                    Đang hoạt động
                  </span>
                </div>
                <p class="text-xs text-slate-500 mt-0.5">@{{ form.username }} • {{ form.email || 'Chưa cập nhật email' }}</p>
              </div>
            </div>

            <div class="grid grid-cols-3 gap-4 text-center border-t sm:border-t-0 sm:border-l border-slate-100 pt-4 sm:pt-0 sm:pl-6">
              <div>
                <p class="text-[11px] font-bold uppercase text-slate-400">Tổng đơn</p>
                <p class="text-lg font-black text-slate-900">{{ stats.total }}</p>
              </div>
              <div>
                <p class="text-[11px] font-bold uppercase text-emerald-500">Đã giao</p>
                <p class="text-lg font-black text-emerald-600">{{ stats.delivered }}</p>
              </div>
              <div>
                <p class="text-[11px] font-bold uppercase text-blue-500">Tỷ lệ đạt</p>
                <p class="text-lg font-black text-blue-600">{{ stats.rate }}%</p>
              </div>
            </div>
          </div>

          <!-- Form cập nhật thông tin cá nhân -->
          <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <h4 class="text-base font-black text-slate-900 border-b border-slate-100 pb-3">Thông tin cá nhân</h4>

            <div
              v-if="feedback.text"
              :class="[
                'px-4 py-3 rounded-xl text-sm font-semibold border',
                feedback.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700'
              ]"
            >
              {{ feedback.text }}
            </div>

            <form @submit.prevent="saveProfile" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold text-slate-600">Tên đăng nhập</label>
                <input
                  :value="form.username"
                  disabled
                  class="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-500"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold text-slate-600">Họ và tên *</label>
                <input
                  v-model="form.fullName"
                  required
                  class="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#308ce8]/40"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold text-slate-600">Số điện thoại *</label>
                <input
                  v-model="form.phone"
                  required
                  class="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#308ce8]/40"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold text-slate-600">Email</label>
                <input
                  v-model="form.email"
                  type="email"
                  class="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#308ce8]/40"
                />
              </div>
              <div class="space-y-1 sm:col-span-2 relative">
                <label class="text-xs font-bold text-slate-600">Địa chỉ / Khu vực hoạt động</label>
                <input
                  v-model="form.address"
                  @focus="showAreaSuggestions = true"
                  @input="showAreaSuggestions = true"
                  @blur="hideAreaSuggestionsDelayed"
                  placeholder="Nhập quận/huyện để chọn (VD: Quận 12, TP. Hồ Chí Minh)"
                  class="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#308ce8]/40"
                />
                <div
                  v-if="showAreaSuggestions && filteredAreas.length > 0"
                  class="absolute left-0 right-0 top-full mt-1 z-20 bg-white border border-slate-200 rounded-xl shadow-lg max-h-48 overflow-y-auto divide-y divide-slate-100"
                >
                  <button
                    v-for="area in filteredAreas"
                    :key="area.label"
                    type="button"
                    @mousedown.prevent="selectArea(area)"
                    class="w-full text-left px-3.5 py-2 hover:bg-blue-50 transition-colors"
                  >
                    <p class="text-xs font-semibold text-slate-800">{{ area.label }}</p>
                    <p v-if="area.oldArea" class="text-[11px] text-slate-400">Khu vực cũ: {{ area.oldArea }}</p>
                  </button>
                </div>
              </div>
              <div class="sm:col-span-2 flex items-center justify-between pt-2">
                <button
                  type="button"
                  @click="router.push('/change-password')"
                  class="text-xs font-bold text-[#308ce8] hover:underline"
                >
                  Đổi mật khẩu tài khoản →
                </button>
                <button
                  type="submit"
                  :disabled="isSaving"
                  class="px-6 py-2.5 bg-[#308ce8] hover:bg-blue-600 text-white font-bold text-sm rounded-xl shadow-sm transition-colors disabled:opacity-50"
                >
                  {{ isSaving ? 'Đang lưu...' : 'Lưu thay đổi' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import ShipperSidebar from '../components/ShipperSidebar.vue';
import api from '../services/api';
import { OrderService } from '../services/order.service';
import { VIETNAM_AREAS } from '../data/vietnamAreas';

const router = useRouter();
const isSaving = ref(false);
const feedback = ref({ type: '', text: '' });
const deliveries = ref([]);
const showAreaSuggestions = ref(false);
const STANDARD_AREAS = VIETNAM_AREAS;

const normalizeText = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();

const filteredAreas = computed(() => {
  const q = normalizeText(form.value.address);
  if (!q) return STANDARD_AREAS.slice(0, 12);
  return STANDARD_AREAS.filter(a =>
    normalizeText(a.label).includes(q) || normalizeText(a.oldArea).includes(q)
  );
});

const selectArea = (area) => {
  form.value.address = area.label;
  showAreaSuggestions.value = false;
};

const hideAreaSuggestionsDelayed = () => {
  setTimeout(() => {
    showAreaSuggestions.value = false;
  }, 150);
};

const form = ref({
  username: '',
  fullName: '',
  phone: '',
  email: '',
  address: ''
});

const initials = computed(() => {
  const name = form.value.fullName || form.value.username || 'SH';
  return name.trim().slice(0, 2).toUpperCase();
});

const stats = computed(() => {
  const total = deliveries.value.length;
  const delivered = deliveries.value.filter(d =>
    ['DELIVERED', 'COMPLETED'].includes((d.status || '').toUpperCase())
  ).length;
  const rate = total > 0 ? Math.round((delivered / total) * 100) : 0;
  return { total, delivered, rate };
});

onMounted(async () => {
  try {
    const [profileRes, ordersRes] = await Promise.all([
      api.get('/profile'),
      OrderService.shipperGetMyDeliveries().catch(() => ({ data: [] }))
    ]);
    const u = profileRes.data || {};
    form.value = {
      username: u.username || '',
      fullName: u.fullName || '',
      phone: u.phone || '',
      email: u.email || '',
      address: u.address || ''
    };
    deliveries.value = Array.isArray(ordersRes.data) ? ordersRes.data : [];
  } catch (err) {
    console.error('Lỗi tải hồ sơ Shipper:', err);
  }
});

const saveProfile = async () => {
  isSaving.value = true;
  feedback.value = { type: '', text: '' };
  try {
    const res = await api.put('/profile', {
      fullName: form.value.fullName,
      phone: form.value.phone,
      email: form.value.email,
      address: form.value.address
    });
    const stored = JSON.parse(localStorage.getItem('user') || '{}');
    localStorage.setItem('user', JSON.stringify({ ...stored, ...res.data }));
    feedback.value = { type: 'success', text: 'Cập nhật hồ sơ Shipper thành công!' };
  } catch (err) {
    feedback.value = { type: 'error', text: err.response?.data?.message || 'Không thể cập nhật hồ sơ!' };
  } finally {
    isSaving.value = false;
  }
};
</script>
