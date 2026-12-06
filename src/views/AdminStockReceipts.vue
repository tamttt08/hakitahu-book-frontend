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
            placeholder="Tìm theo mã phiếu (#), tên sách, người nhập hoặc ghi chú..."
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
              <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Quản lý Nhập kho</h2>
              <p class="text-sm text-slate-500 mt-1">Tạo phiếu nhập sách mới, ghi nhận giá vốn và tự động cập nhật tồn kho.</p>
            </div>
            <div class="flex items-center gap-2.5 self-start sm:self-auto">
              <button
                @click="fetchData"
                :disabled="isLoading"
                class="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-sm rounded-xl shadow-sm transition-all"
              >
                <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': isLoading }" />
                <span>Làm mới</span>
              </button>
              <button
                @click="openCreateModal"
                class="inline-flex items-center gap-2 px-4 py-2.5 bg-[#ec5b13] hover:bg-[#d94e0c] text-white font-bold text-sm rounded-xl shadow-sm transition-all"
              >
                <Plus class="w-4 h-4" />
                <span>Tạo phiếu nhập kho</span>
              </button>
            </div>
          </div>

          <!-- Thống kê nhanh -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Tổng phiếu nhập</p>
              <p class="text-2xl font-black text-slate-900 mt-1">{{ receipts.length }}</p>
            </div>
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-blue-500">Tổng sách đã nhập</p>
              <p class="text-2xl font-black text-blue-600 mt-1">{{ totalImportedQuantity }} cuốn</p>
            </div>
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-emerald-500">Tổng giá trị nhập</p>
              <p class="text-xl sm:text-2xl font-black text-emerald-600 mt-1">{{ formatPrice(totalImportedAmount) }}</p>
            </div>
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-amber-500">Sách sắp hết (&lt; 10)</p>
              <p class="text-2xl font-black text-amber-600 mt-1">{{ lowStockBooks.length }}</p>
            </div>
          </div>

          <!-- Cảnh báo sách sắp hết hàng -->
          <div
            v-if="lowStockBooks.length > 0"
            class="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div class="text-xs sm:text-sm text-amber-900">
              <span class="font-black">Lưu ý tồn kho thấp:</span>
              Hiện có <strong>{{ lowStockBooks.length }}</strong> đầu sách còn dưới 10 cuốn trong kho
              ({{ lowStockBooks.slice(0, 3).map(b => `${b.title} (${b.quantity ?? 0})`).join(', ') }}{{ lowStockBooks.length > 3 ? '...' : '' }}).
            </div>
            <button
              @click="openCreateModalWithLowStock"
              class="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl whitespace-nowrap transition-colors self-start sm:self-auto"
            >
              Nhập sách sắp hết ngay
            </button>
          </div>

          <!-- Bảng lịch sử phiếu nhập kho -->
          <div class="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
            <div class="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 class="font-black text-slate-900 text-base">Lịch sử phiếu nhập kho</h3>
              <span class="text-xs text-slate-400">Hiển thị {{ filteredReceipts.length }} phiếu</span>
            </div>

            <div v-if="isLoading" class="py-12 text-center text-slate-400 text-sm">
              Đang tải dữ liệu phiếu nhập kho...
            </div>

            <div v-else-if="filteredReceipts.length === 0" class="py-14 text-center space-y-2">
              <PackagePlus class="w-12 h-12 text-slate-300 mx-auto" />
              <p class="text-slate-600 font-bold">Chưa có phiếu nhập kho nào</p>
              <p class="text-xs text-slate-400">Bấm "Tạo phiếu nhập kho" để nhập thêm sách vào kho hàng.</p>
            </div>

            <div v-else class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <th class="px-4 py-3">Mã phiếu</th>
                    <th class="px-4 py-3">Ngày nhập</th>
                    <th class="px-4 py-3">Người lập</th>
                    <th class="px-4 py-3">Số lượng</th>
                    <th class="px-4 py-3">Tổng tiền nhập</th>
                    <th class="px-4 py-3">Ghi chú</th>
                    <th class="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-sm">
                  <tr v-for="r in filteredReceipts" :key="r.receiptId" class="hover:bg-slate-50/80 transition-colors">
                    <td class="px-4 py-4 font-black text-[#ec5b13]">#PN-{{ String(r.receiptId).padStart(4, '0') }}</td>
                    <td class="px-4 py-4 text-xs text-slate-600 whitespace-nowrap">{{ formatDateTime(r.receiptDate) }}</td>
                    <td class="px-4 py-4 text-xs font-bold text-slate-800">{{ r.createdByFullName || r.createdByUsername }}</td>
                    <td class="px-4 py-4 text-xs">
                      <span class="font-bold text-slate-900">{{ r.totalQuantity }} cuốn</span>
                      <span class="text-slate-400"> ({{ r.details?.length || 0 }} đầu sách)</span>
                    </td>
                    <td class="px-4 py-4 font-bold text-emerald-700 whitespace-nowrap">{{ formatPrice(r.totalAmount) }}</td>
                    <td class="px-4 py-4 text-xs text-slate-600 max-w-xs truncate">{{ r.note || '-' }}</td>
                    <td class="px-4 py-4 text-right">
                      <button
                        @click="selectedReceipt = r"
                        class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#ec5b13]/10 text-[#ec5b13] hover:bg-[#ec5b13] hover:text-white font-bold text-xs transition-colors"
                      >
                        <span>Xem chi tiết</span>
                        <ChevronRight class="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Tạo Phiếu Nhập Kho -->
      <div
        v-if="showCreateModal"
        @click.self="closeCreateModal"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      >
        <div class="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
          <div class="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-[#ec5b13]/10 text-[#ec5b13] flex items-center justify-center">
                <PackagePlus class="w-5 h-5" />
              </div>
              <div>
                <h3 class="text-lg font-black text-slate-900">Tạo phiếu nhập kho mới</h3>
                <p class="text-xs text-slate-500">Chọn sách, nhập số lượng &amp; đơn giá nhập. Tồn kho sẽ được cộng ngay khi lưu.</p>
              </div>
            </div>
            <button @click="closeCreateModal" class="p-1.5 hover:bg-slate-200 rounded-full transition-colors">
              <XCircle class="w-6 h-6 text-slate-400" />
            </button>
          </div>

          <div class="p-6 overflow-y-auto space-y-5">
            <div v-if="createError" class="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold">
              {{ createError }}
            </div>

            <!-- Chọn sách để thêm vào phiếu -->
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <label class="text-xs font-black uppercase tracking-wider text-slate-600">Thêm sách vào phiếu nhập</label>
              <div class="flex flex-col sm:flex-row gap-2.5">
                <select
                  v-model="selectedBookIdToAdd"
                  class="flex-1 px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#ec5b13]/40"
                >
                  <option :value="null">-- Chọn cuốn sách cần nhập kho --</option>
                  <option v-for="b in books" :key="b.bookId" :value="b.bookId">
                    [Tồn: {{ b.quantity ?? 0 }}] {{ b.title }} — Giá bán: {{ formatPrice(b.price) }}
                  </option>
                </select>
                <button
                  type="button"
                  @click="addSelectedBook"
                  :disabled="!selectedBookIdToAdd"
                  class="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors disabled:opacity-40 whitespace-nowrap"
                >
                  + Thêm vào phiếu
                </button>
              </div>
            </div>

            <!-- Danh sách sách trong phiếu -->
            <div class="border border-slate-200 rounded-2xl overflow-hidden">
              <table class="w-full text-left border-collapse text-sm">
                <thead>
                  <tr class="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                    <th class="px-4 py-3">Sách</th>
                    <th class="px-4 py-3 w-32 text-center">SL nhập *</th>
                    <th class="px-4 py-3 w-44 text-right">Giá nhập (đ) *</th>
                    <th class="px-4 py-3 text-right">Thành tiền</th>
                    <th class="px-4 py-3 w-14 text-center">Xóa</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr v-if="draftItems.length === 0">
                    <td colspan="5" class="px-4 py-8 text-center text-xs text-slate-400">
                      Chưa có sách nào trong phiếu nhập. Hãy chọn sách ở khung phía trên.
                    </td>
                  </tr>
                  <tr v-for="(item, idx) in draftItems" :key="item.bookId">
                    <td class="px-4 py-3">
                      <p class="font-bold text-slate-900 text-xs line-clamp-1">{{ item.title }}</p>
                      <p class="text-[11px] text-slate-400">Tồn hiện tại: {{ item.currentStock }} cuốn</p>
                    </td>
                    <td class="px-4 py-3">
                      <input
                        v-model.number="item.quantity"
                        type="number"
                        min="1"
                        class="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-center text-sm font-bold outline-none focus:ring-2 focus:ring-[#ec5b13]/40"
                      />
                    </td>
                    <td class="px-4 py-3">
                      <input
                        v-model.number="item.importPrice"
                        type="number"
                        min="0"
                        step="1000"
                        class="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-right text-sm font-bold outline-none focus:ring-2 focus:ring-[#ec5b13]/40"
                      />
                    </td>
                    <td class="px-4 py-3 text-right font-bold text-slate-900 whitespace-nowrap">
                      {{ formatPrice((Number(item.quantity) || 0) * (Number(item.importPrice) || 0)) }}
                    </td>
                    <td class="px-4 py-3 text-center">
                      <button
                        type="button"
                        @click="draftItems.splice(idx, 1)"
                        class="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                      >
                        <Trash2 class="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Ghi chú & Tổng kết -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <div class="space-y-1.5">
                <label class="text-xs font-bold text-slate-700">Ghi chú phiếu nhập (Nhà cung cấp / Lô hàng)</label>
                <textarea
                  v-model="draftNote"
                  rows="3"
                  placeholder="VD: Nhập bổ sung sách từ NXB Kim Đồng tháng 12..."
                  class="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#ec5b13]/40"
                ></textarea>
              </div>
              <div class="p-4 rounded-2xl bg-orange-50/70 border border-orange-200 space-y-2 text-sm">
                <div class="flex justify-between text-slate-600">
                  <span>Số đầu sách:</span>
                  <span class="font-bold text-slate-900">{{ draftItems.length }}</span>
                </div>
                <div class="flex justify-between text-slate-600">
                  <span>Tổng số lượng nhập:</span>
                  <span class="font-bold text-slate-900">{{ draftTotalQuantity }} cuốn</span>
                </div>
                <div class="flex justify-between items-baseline pt-2 border-t border-orange-200">
                  <span class="font-bold text-slate-900">Tổng tiền nhập kho:</span>
                  <span class="text-xl font-black text-[#ec5b13]">{{ formatPrice(draftTotalAmount) }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              @click="closeCreateModal"
              class="px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs"
            >
              Hủy
            </button>
            <button
              type="button"
              @click="submitReceipt"
              :disabled="isSubmitting || draftItems.length === 0"
              class="px-6 py-2.5 rounded-xl bg-[#ec5b13] hover:bg-[#d94e0c] text-white font-bold text-xs shadow-sm disabled:opacity-50"
            >
              {{ isSubmitting ? 'Đang lưu...' : 'Lưu phiếu & Cộng tồn kho' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Modal Chi tiết Phiếu Nhập Kho -->
      <div
        v-if="selectedReceipt"
        @click.self="selectedReceipt = null"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      >
        <div class="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
          <div class="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
            <div>
              <h3 class="text-lg font-black text-slate-900">Chi tiết phiếu nhập #PN-{{ String(selectedReceipt.receiptId).padStart(4, '0') }}</h3>
              <p class="text-xs text-slate-500 mt-0.5">
                Lập lúc {{ formatDateTime(selectedReceipt.receiptDate) }} • Bởi {{ selectedReceipt.createdByFullName || selectedReceipt.createdByUsername }}
              </p>
            </div>
            <button @click="selectedReceipt = null" class="p-1.5 hover:bg-slate-200 rounded-full transition-colors">
              <XCircle class="w-6 h-6 text-slate-400" />
            </button>
          </div>

          <div class="p-6 overflow-y-auto space-y-4">
            <div v-if="selectedReceipt.note" class="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
              <strong>Ghi chú:</strong> {{ selectedReceipt.note }}
            </div>

            <div class="border border-slate-200 rounded-2xl overflow-hidden">
              <div class="divide-y divide-slate-100">
                <div
                  v-for="item in (selectedReceipt.details || [])"
                  :key="item.receiptDetailId"
                  class="p-4 flex items-center gap-4"
                >
                  <img
                    :src="item.bookImage || 'https://placehold.co/48x64?text=Book'"
                    :alt="item.bookTitle"
                    class="w-11 h-14 object-cover rounded-lg border border-slate-200 shrink-0"
                    referrerpolicy="no-referrer"
                  />
                  <div class="flex-1 min-w-0">
                    <p class="font-bold text-slate-900 text-sm line-clamp-1">{{ item.bookTitle }}</p>
                    <p class="text-xs text-slate-500 mt-0.5">
                      Giá nhập: {{ formatPrice(item.importPrice) }} × {{ item.quantity }} cuốn
                      <span class="text-slate-400"> • Tồn hiện tại: {{ item.currentStock }}</span>
                    </p>
                  </div>
                  <div class="font-black text-slate-900 text-sm whitespace-nowrap">
                    {{ formatPrice(item.lineTotal) }}
                  </div>
                </div>
              </div>
              <div class="px-5 py-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-sm">
                <span class="font-bold text-slate-700">Tổng ({{ selectedReceipt.totalQuantity }} cuốn)</span>
                <span class="text-lg font-black text-[#ec5b13]">{{ formatPrice(selectedReceipt.totalAmount) }}</span>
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
import {
  Search, RefreshCw, Plus, PackagePlus, ChevronRight, XCircle, Trash2
} from 'lucide-vue-next';
import AdminSidebar from '../components/AdminSidebar.vue';
import { StockReceiptService } from '../services/stockReceipt.service';
import { BookService } from '../services/book.service';

const router = useRouter();

const receipts = ref([]);
const books = ref([]);
const isLoading = ref(true);
const searchQuery = ref('');

const selectedReceipt = ref(null);
const showCreateModal = ref(false);
const selectedBookIdToAdd = ref(null);
const draftItems = ref([]);
const draftNote = ref('');
const createError = ref('');
const isSubmitting = ref(false);

const fetchData = async () => {
  isLoading.value = true;
  try {
    const [receiptsRes, booksRes] = await Promise.all([
      StockReceiptService.getAllReceipts(),
      BookService.getAllBooks()
    ]);
    receipts.value = Array.isArray(receiptsRes.data) ? receiptsRes.data : [];
    books.value = Array.isArray(booksRes.data) ? booksRes.data : [];
  } catch (err) {
    console.error('Lỗi tải dữ liệu nhập kho:', err);
  } finally {
    isLoading.value = false;
  }
};

onMounted(fetchData);

const lowStockBooks = computed(() => books.value.filter(b => (Number(b.quantity) || 0) < 10));
const totalImportedQuantity = computed(() =>
  receipts.value.reduce((sum, r) => sum + (Number(r.totalQuantity) || 0), 0)
);
const totalImportedAmount = computed(() =>
  receipts.value.reduce((sum, r) => sum + (Number(r.totalAmount) || 0), 0)
);

const filteredReceipts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return receipts.value;
  return receipts.value.filter(r => {
    const idMatch = String(r.receiptId).includes(q.replace('#pn-', '').replace('#', ''));
    const creatorMatch = (r.createdByFullName || r.createdByUsername || '').toLowerCase().includes(q);
    const noteMatch = (r.note || '').toLowerCase().includes(q);
    const bookMatch = (r.details || []).some(d => (d.bookTitle || '').toLowerCase().includes(q));
    return idMatch || creatorMatch || noteMatch || bookMatch;
  });
});

const draftTotalQuantity = computed(() =>
  draftItems.value.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
);
const draftTotalAmount = computed(() =>
  draftItems.value.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.importPrice) || 0), 0)
);

const openCreateModal = () => {
  draftItems.value = [];
  draftNote.value = '';
  selectedBookIdToAdd.value = null;
  createError.value = '';
  showCreateModal.value = true;
};

const openCreateModalWithLowStock = () => {
  draftItems.value = lowStockBooks.value.map(b => ({
    bookId: b.bookId,
    title: b.title,
    currentStock: b.quantity ?? 0,
    quantity: 20,
    importPrice: Math.round((Number(b.price) || 0) * 0.7)
  }));
  draftNote.value = 'Nhập bổ sung các sách sắp hết hàng';
  selectedBookIdToAdd.value = null;
  createError.value = '';
  showCreateModal.value = true;
};

const closeCreateModal = () => {
  showCreateModal.value = false;
  createError.value = '';
};

const addSelectedBook = () => {
  const book = books.value.find(b => b.bookId === selectedBookIdToAdd.value);
  if (!book) return;
  const existing = draftItems.value.find(item => item.bookId === book.bookId);
  if (existing) {
    existing.quantity += 10;
  } else {
    draftItems.value.push({
      bookId: book.bookId,
      title: book.title,
      currentStock: book.quantity ?? 0,
      quantity: 10,
      importPrice: Math.round((Number(book.price) || 0) * 0.7)
    });
  }
  selectedBookIdToAdd.value = null;
};

const submitReceipt = async () => {
  createError.value = '';
  if (draftItems.value.length === 0) {
    createError.value = 'Vui lòng thêm ít nhất 1 cuốn sách vào phiếu!';
    return;
  }
  isSubmitting.value = true;
  try {
    await StockReceiptService.createReceipt({
      note: draftNote.value,
      items: draftItems.value.map(i => ({
        bookId: i.bookId,
        quantity: Number(i.quantity),
        importPrice: Number(i.importPrice)
      }))
    });
    showCreateModal.value = false;
    await fetchData();
  } catch (err) {
    createError.value = err.response?.data?.message || 'Không thể lưu phiếu nhập kho!';
  } finally {
    isSubmitting.value = false;
  }
};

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
</script>
