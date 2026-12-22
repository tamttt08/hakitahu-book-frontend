<template>
  <div v-if="shouldShowWidget" class="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
    <!-- Bảng chat nhỏ góc dưới phải -->
    <div
      v-if="isOpen"
      class="w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col"
      style="height: 440px;"
    >
      <!-- Header -->
      <div class="px-4 py-3 bg-[#308ce8] text-white flex items-center justify-between shrink-0">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center font-black text-sm">
            HB
          </div>
          <div>
            <p class="font-bold text-sm leading-tight">Hakitahu Book</p>
            <p class="text-[11px] text-blue-100">Hỗ trợ trực tuyến</p>
          </div>
        </div>
        <button
          @click="isOpen = false"
          class="p-1 hover:bg-white/20 rounded-full transition-colors"
          title="Đóng chat"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Nội dung tin nhắn -->
      <div ref="messagesContainer" class="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
        <!-- Tin nhắn chào mừng mặc định -->
        <div class="flex justify-start">
          <div class="max-w-[80%] bg-white border border-slate-200 text-slate-800 px-3.5 py-2.5 rounded-2xl rounded-tl-sm text-xs leading-relaxed shadow-sm">
            Xin chào! Chúng tôi có thể giúp gì cho bạn?
          </div>
        </div>

        <div
          v-for="msg in messages"
          :key="msg.messageId"
          :class="['flex', msg.senderRole === 'USER' ? 'justify-end' : 'justify-start']"
        >
          <div
            :class="[
              'max-w-[80%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-sm break-words',
              msg.senderRole === 'USER'
                ? 'bg-[#308ce8] text-white rounded-tr-sm'
                : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm'
            ]"
          >
            <p v-if="msg.senderRole === 'BOT'" class="text-[10px] font-bold text-[#308ce8] mb-1">
              🤖 Trợ lý AI
            </p>
            <template v-if="parseChatContent(msg.content).type === 'image'">
              <img
                :src="parseChatContent(msg.content).url"
                alt="Hình ảnh"
                class="max-w-[180px] max-h-44 object-cover rounded-xl border border-black/10"
                referrerpolicy="no-referrer"
              />
            </template>
            <template v-else-if="parseChatContent(msg.content).type === 'product'">
              <a
                :href="`/product-detail?id=${parseChatContent(msg.content).product.bookId}`"
                class="flex items-center gap-2 p-2 rounded-xl bg-white text-slate-800 border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                <img
                  :src="parseChatContent(msg.content).product.image || 'https://placehold.co/40x56?text=Book'"
                  class="w-9 h-12 object-cover rounded border border-slate-200 shrink-0"
                  referrerpolicy="no-referrer"
                />
                <div class="min-w-0 flex-1">
                  <p class="font-bold text-[11px] line-clamp-2 text-slate-900">{{ parseChatContent(msg.content).product.title }}</p>
                  <p class="text-[11px] font-black text-[#308ce8] mt-0.5">{{ formatPrice(parseChatContent(msg.content).product.price) }}</p>
                </div>
              </a>
            </template>
            <p v-else>{{ msg.content }}</p>
            <p
              :class="[
                'text-[10px] mt-1',
                msg.senderRole === 'USER' ? 'text-blue-100 text-right' : 'text-slate-400'
              ]"
            >
              {{ formatTime(msg.createdAt) }}
              <span v-if="msg.senderRole === 'USER'" class="ml-1 font-semibold">
                • {{ msg.isRead ? 'Đã xem' : 'Đã gửi' }}
              </span>
            </p>
          </div>
        </div>
      </div>

      <!-- Ô nhập tin nhắn -->
      <div class="p-3 bg-white border-t border-slate-200 relative shrink-0">
        <!-- Popover menu dấu + -->
        <div
          v-if="showPlusMenu"
          class="absolute bottom-14 left-3 z-30 w-44 bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 text-xs font-bold text-slate-700"
        >
          <button
            type="button"
            @click="openProductPicker"
            class="w-full px-3.5 py-2 text-left hover:bg-slate-50 flex items-center gap-2"
          >
            <BookOpen class="w-4 h-4 text-[#308ce8]" />
            <span>Gửi sản phẩm</span>
          </button>
          <button
            type="button"
            @click="triggerImageUpload"
            class="w-full px-3.5 py-2 text-left hover:bg-slate-50 flex items-center gap-2"
          >
            <ImageIcon class="w-4 h-4 text-blue-600" />
            <span>Gửi hình ảnh</span>
          </button>
          <button
            v-if="isMobileDevice"
            type="button"
            @click="triggerCameraUpload"
            class="w-full px-3.5 py-2 text-left hover:bg-slate-50 flex items-center gap-2"
          >
            <Camera class="w-4 h-4 text-emerald-600" />
            <span>Chụp hình</span>
          </button>
        </div>

        <input ref="imageInputRef" type="file" accept="image/*" class="hidden" @change="handleImageSelected" />
        <input ref="cameraInputRef" type="file" accept="image/*" capture="environment" class="hidden" @change="handleImageSelected" />

        <div v-if="!isLoggedIn" class="text-center py-1">
          <button
            @click="goToLogin"
            class="w-full py-2 bg-[#308ce8] hover:bg-blue-600 text-white font-bold text-xs rounded-xl transition-colors"
          >
            Đăng nhập để chat với Hakitahu Book
          </button>
        </div>
        <form v-else @submit.prevent="handleSend" class="flex items-center gap-2">
          <button
            type="button"
            @click="showPlusMenu = !showPlusMenu"
            class="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors shrink-0"
            title="Đính kèm"
          >
            <Plus class="w-4 h-4" />
          </button>
          <input
            v-model="draft"
            type="text"
            placeholder="Nhập tin nhắn..."
            class="flex-1 px-3.5 py-2 bg-slate-100 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#308ce8]/40"
          />
          <button
            type="submit"
            :disabled="isSending || !draft.trim()"
            class="p-2 bg-[#308ce8] hover:bg-blue-600 text-white rounded-xl transition-colors disabled:opacity-40"
            title="Gửi"
          >
            <Send class="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>

    <!-- Modal chọn sản phẩm gửi cho shop -->
    <div
      v-if="showProductModal"
      @click.self="showProductModal = false"
      class="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
    >
      <div class="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]">
        <div class="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 class="font-black text-xs text-slate-900">Chọn sách để gửi</h3>
          <button @click="showProductModal = false" class="p-1 hover:bg-slate-200 rounded-full">
            <X class="w-4 h-4 text-slate-500" />
          </button>
        </div>
        <div class="p-2.5 border-b border-slate-100">
          <input
            v-model="productSearch"
            type="text"
            placeholder="Tìm tên sách..."
            class="w-full px-3 py-1.5 bg-slate-100 rounded-xl text-xs outline-none"
          />
        </div>
        <div class="flex-1 overflow-y-auto divide-y divide-slate-100">
          <button
            v-for="b in filteredBooks"
            :key="b.bookId"
            type="button"
            @click="sendProduct(b)"
            class="w-full p-2.5 flex items-center gap-2.5 hover:bg-blue-50 text-left transition-colors"
          >
            <img
              :src="b.image || 'https://placehold.co/40x56?text=Book'"
              class="w-9 h-12 object-cover rounded border border-slate-200 shrink-0"
              referrerpolicy="no-referrer"
            />
            <div class="min-w-0 flex-1">
              <p class="font-bold text-xs text-slate-900 line-clamp-1">{{ b.title }}</p>
              <p class="text-[11px] font-bold text-[#308ce8] mt-0.5">{{ formatPrice(b.price) }}</p>
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- Nút tròn + badge số tin nhắn mới + chữ "Chat ngay" khi di chuột -->
    <button
      @click="toggleChat"
      class="group relative flex items-center gap-2 bg-[#308ce8] hover:bg-blue-600 text-white rounded-full p-3.5 shadow-xl shadow-blue-500/30 transition-all duration-300 hover:scale-110"
    >
      <MessageCircle class="w-6 h-6 relative z-10" />
      <span
        v-if="unreadAdminCount > 0 && !isOpen"
        class="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-rose-500 text-white text-[11px] font-black flex items-center justify-center shadow ring-2 ring-white z-20"
      >
        {{ unreadAdminCount > 99 ? '99+' : unreadAdminCount }}
      </span>
      <span class="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300 text-xs font-bold pr-0 group-hover:pr-1 relative z-10">
        Chat ngay
      </span>
    </button>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { MessageCircle, X, Send, Plus, BookOpen, Image as ImageIcon, Camera } from 'lucide-vue-next';
import { ChatService } from '../services/chat.service';
import { BookService } from '../services/book.service';
import { parseChatContent } from '../utils/chatMessageParser';

const route = useRoute();
const router = useRouter();

const isOpen = ref(false);
const messages = ref([]);
const draft = ref('');
const isSending = ref(false);
const messagesContainer = ref(null);
const isLoggedIn = ref(Boolean(localStorage.getItem('token')));
const lastSeenAdminMsgId = ref(Number(localStorage.getItem('chat_last_seen_admin_id') || 0));
const showPlusMenu = ref(false);
const showProductModal = ref(false);
const books = ref([]);
const productSearch = ref('');
const imageInputRef = ref(null);
const cameraInputRef = ref(null);
const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
let pollTimer = null;

const filteredBooks = computed(() => {
  const q = productSearch.value.trim().toLowerCase();
  if (!q) return books.value.slice(0, 20);
  return books.value.filter(b => (b.title || '').toLowerCase().includes(q)).slice(0, 20);
});

const unreadAdminCount = computed(() => {
  return messages.value.filter(
    m => m.senderRole === 'ADMIN' && Number(m.messageId) > lastSeenAdminMsgId.value
  ).length;
});

const markAdminMessagesSeen = () => {
  const adminMsgs = messages.value.filter(m => m.senderRole === 'ADMIN');
  if (adminMsgs.length > 0) {
    const maxId = Math.max(...adminMsgs.map(m => Number(m.messageId) || 0));
    if (maxId > lastSeenAdminMsgId.value) {
      lastSeenAdminMsgId.value = maxId;
      localStorage.setItem('chat_last_seen_admin_id', String(maxId));
    }
  }
};

const shouldShowWidget = computed(() => {
  const path = route.path || '';
  return !path.startsWith('/admin') && !path.startsWith('/shipper');
});

const scrollToBottom = async () => {
  await nextTick();
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
  }
};

const fetchMessages = async () => {
  if (!isLoggedIn.value) return;
  try {
    const res = await ChatService.getMyMessages();
    const prevLen = messages.value.length;
    messages.value = Array.isArray(res.data) ? res.data : [];
    if (messages.value.length !== prevLen) {
      await scrollToBottom();
    }
    if (isOpen.value) {
      markAdminMessagesSeen();
    }
  } catch {
    // Bỏ qua lỗi polling ngầm
  }
};

const startPolling = () => {
  stopPolling();
  pollTimer = setInterval(fetchMessages, 3000);
};

const stopPolling = () => {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
};

watch(() => route.fullPath, async () => {
  const hasToken = Boolean(localStorage.getItem('token'));
  if (!hasToken) {
    isLoggedIn.value = false;
    messages.value = [];
    isOpen.value = false;
    stopPolling();
  } else {
    isLoggedIn.value = true;
    if (isOpen.value) {
      await fetchMessages();
      await scrollToBottom();
      startPolling();
    }
  }
});

watch(isOpen, async (val) => {
  if (val) {
    await fetchMessages();
    markAdminMessagesSeen();
    await scrollToBottom();
    startPolling();
  } else {
    stopPolling();
  }
});

onMounted(() => {
  if (isLoggedIn.value) {
    fetchMessages();
  }
});

onUnmounted(stopPolling);

const toggleChat = () => {
  isOpen.value = !isOpen.value;
};

const goToLogin = () => {
  isOpen.value = false;
  router.push('/login');
};

const appendMessageIfMissing = (msg) => {
  if (!msg) return;
  if (msg.messageId != null && messages.value.some(m => m.messageId === msg.messageId)) return;
  messages.value.push(msg);
};

const handleSend = async () => {
  const text = draft.value.trim();
  if (!text || isSending.value) return;
  draft.value = '';
  isSending.value = true;
  try {
    const res = await ChatService.sendMessage(text);
    if (res.data?.userMessage) {
      appendMessageIfMissing(res.data.userMessage);
      if (Array.isArray(res.data?.botMessages) && res.data.botMessages.length > 0) {
        res.data.botMessages.forEach(appendMessageIfMissing);
        markAdminMessagesSeen();
      } else if (res.data?.botMessage) {
        appendMessageIfMissing(res.data.botMessage);
        markAdminMessagesSeen();
      }
    } else if (res.data) {
      appendMessageIfMissing(res.data);
    }
    await scrollToBottom();
  } catch (err) {
    draft.value = text;
    alert(err.response?.data?.message || 'Không thể gửi tin nhắn!');
  } finally {
    isSending.value = false;
  }
};

const formatTime = (dt) => {
  if (!dt) return '';
  return new Date(dt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
};

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);
};

const sendRawContent = async (rawContent) => {
  if (isSending.value) return;
  isSending.value = true;
  try {
    const res = await ChatService.sendMessage(rawContent);
    if (res.data?.userMessage) {
      messages.value.push(res.data.userMessage);
      if (res.data?.botMessage) {
        messages.value.push(res.data.botMessage);
        markAdminMessagesSeen();
      }
    } else if (res.data) {
      messages.value.push(res.data);
    }
    await scrollToBottom();
  } catch (err) {
    alert(err.response?.data?.message || 'Không thể gửi!');
  } finally {
    isSending.value = false;
  }
};

const openProductPicker = async () => {
  showPlusMenu.value = false;
  showProductModal.value = true;
  if (books.value.length === 0) {
    try {
      const res = await BookService.getAllBooks();
      books.value = Array.isArray(res.data) ? res.data : [];
    } catch {
      books.value = [];
    }
  }
};

const sendProduct = async (book) => {
  showProductModal.value = false;
  const payload = JSON.stringify({
    bookId: book.bookId,
    title: book.title,
    price: book.price,
    image: book.image || ''
  });
  await sendRawContent(`[PRODUCT:${payload}]`);
};

const triggerImageUpload = () => {
  showPlusMenu.value = false;
  imageInputRef.value?.click();
};

const triggerCameraUpload = () => {
  showPlusMenu.value = false;
  cameraInputRef.value?.click();
};

const handleImageSelected = async (e) => {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  try {
    const res = await BookService.uploadImage(file);
    const url = res.data?.url || res.data;
    if (url) {
      await sendRawContent(`[IMAGE:${url}]`);
    }
  } catch {
    alert('Không thể tải ảnh lên!');
  }
};
</script>
