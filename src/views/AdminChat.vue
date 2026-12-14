<template>
  <div class="flex h-screen overflow-hidden bg-[#f8f6f6] font-sans">
    <AdminSidebar />
    <main class="flex-1 flex min-w-0 overflow-hidden bg-white">
      <!-- Cột trái: Danh sách hội thoại giống Messenger -->
      <aside class="w-80 sm:w-96 border-r border-slate-200 flex flex-col shrink-0 bg-white">
        <div class="p-5 border-b border-slate-200 space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-black text-slate-900">Tin nhắn</h2>
            <button
              @click="fetchConversations"
              class="p-1.5 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
              title="Làm mới"
            >
              <RefreshCw class="w-4 h-4" />
            </button>
          </div>
          <div class="relative">
            <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Tìm khách hàng..."
              class="w-full pl-9 pr-3 py-2 bg-slate-100 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#ec5b13]/40"
            />
          </div>
        </div>

        <div class="flex-1 overflow-y-auto divide-y divide-slate-100">
          <div v-if="filteredConversations.length === 0" class="p-8 text-center text-xs text-slate-400">
            Chưa có tin nhắn nào từ khách hàng.
          </div>
          <button
            v-for="conv in filteredConversations"
            :key="conv.userId"
            @click="selectConversation(conv)"
            :class="[
              'w-full text-left px-4 py-3.5 flex items-center gap-3 transition-colors',
              activeUserId === conv.userId ? 'bg-[#ec5b13]/10' : 'hover:bg-slate-50'
            ]"
          >
            <div class="w-11 h-11 rounded-full bg-[#ec5b13] text-white flex items-center justify-center font-black text-sm shrink-0">
              {{ getInitials(conv.fullName) }}
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between gap-2">
                <p class="font-bold text-sm text-slate-900 truncate">{{ conv.fullName }}</p>
                <span class="text-[10px] text-slate-400 shrink-0">{{ formatTime(conv.lastMessageAt) }}</span>
              </div>
              <div class="flex items-center justify-between gap-2 mt-0.5">
                <p
                  :class="[
                    'text-xs truncate',
                    conv.unreadCount > 0 ? 'font-bold text-slate-900' : 'text-slate-500'
                  ]"
                >
                  {{ (conv.lastSenderRole === 'ADMIN' || conv.lastSenderRole === 'BOT') ? (conv.lastSenderRole === 'BOT' ? 'AI: ' : 'Bạn: ') : '' }}{{ formatChatPreview(conv.lastMessage) }}
                </p>
                <span
                  v-if="conv.unreadCount > 0"
                  class="px-1.5 py-0.5 rounded-full bg-[#ec5b13] text-white text-[10px] font-black shrink-0"
                >
                  {{ conv.unreadCount }}
                </span>
              </div>
            </div>
          </button>
        </div>
      </aside>

      <!-- Cột phải: Khung chat lớn -->
      <section class="flex-1 flex flex-col min-w-0 bg-slate-50">
        <div v-if="!activeConversation" class="flex-1 flex flex-col items-center justify-center text-slate-400 space-y-2">
          <MessageCircle class="w-14 h-14 text-slate-300" />
          <p class="text-sm font-bold text-slate-500">Chọn một cuộc hội thoại để bắt đầu trả lời khách hàng</p>
        </div>

        <template v-else>
          <!-- Header hội thoại -->
          <div class="h-16 px-6 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-[#ec5b13] text-white flex items-center justify-center font-black text-sm">
                {{ getInitials(activeConversation.fullName) }}
              </div>
              <div>
                <p class="font-bold text-sm text-slate-900">{{ activeConversation.fullName }}</p>
                <p class="text-[11px] text-slate-400">@{{ activeConversation.username }} • {{ activeConversation.email || '' }}</p>
              </div>
            </div>
            <button
              type="button"
              @click="handleToggleAi"
              :class="[
                'px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors',
                activeConversation.aiEnabled
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
              ]"
            >
              🤖 AI tự động: {{ activeConversation.aiEnabled ? 'Đang bật' : 'Đang tắt' }}
            </button>
          </div>

          <!-- Tin nhắn -->
          <div ref="chatContainer" class="flex-1 overflow-y-auto p-6 space-y-3">
            <div
              v-for="msg in activeMessages"
              :key="msg.messageId"
              :class="['flex', msg.senderRole !== 'USER' ? 'justify-end' : 'justify-start']"
            >
              <div
                :class="[
                  'max-w-[70%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm break-words',
                  msg.senderRole !== 'USER'
                    ? 'bg-[#ec5b13] text-white rounded-tr-sm'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm'
                ]"
              >
                <p v-if="msg.senderRole === 'BOT'" class="text-[10px] font-bold text-orange-100 mb-1">
                  🤖 Trợ lý AI trả lời tự động
                </p>
                <template v-if="parseChatContent(msg.content).type === 'image'">
                  <img
                    :src="parseChatContent(msg.content).url"
                    alt="Hình ảnh"
                    class="max-w-[220px] max-h-56 object-cover rounded-xl border border-black/10"
                    referrerpolicy="no-referrer"
                  />
                </template>
                <template v-else-if="parseChatContent(msg.content).type === 'product'">
                  <a
                    :href="`/product-detail?id=${parseChatContent(msg.content).product.bookId}`"
                    target="_blank"
                    class="flex items-center gap-2.5 p-2 rounded-xl bg-white text-slate-800 border border-slate-200 hover:bg-slate-50 transition-colors min-w-[210px]"
                  >
                    <img
                      :src="parseChatContent(msg.content).product.image || 'https://placehold.co/48x64?text=Book'"
                      class="w-10 h-14 object-cover rounded-lg border border-slate-200 shrink-0"
                      referrerpolicy="no-referrer"
                    />
                    <div class="min-w-0 flex-1">
                      <p class="font-bold text-xs line-clamp-2 text-slate-900">{{ parseChatContent(msg.content).product.title }}</p>
                      <p class="text-xs font-black text-[#ec5b13] mt-0.5">{{ formatPrice(parseChatContent(msg.content).product.price) }}</p>
                    </div>
                  </a>
                </template>
                <p v-else>{{ msg.content }}</p>
                <p
                  :class="[
                    'text-[10px] mt-1',
                    msg.senderRole !== 'USER' ? 'text-orange-100 text-right' : 'text-slate-400'
                  ]"
                >
                  {{ formatTime(msg.createdAt) }}
                </p>
              </div>
            </div>
          </div>

          <!-- Ô nhập trả lời -->
          <div class="p-4 bg-white border-t border-slate-200 relative shrink-0">
            <!-- Popover menu dấu + -->
            <div
              v-if="showPlusMenu"
              class="absolute bottom-20 left-4 z-30 w-48 bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 text-xs font-bold text-slate-700"
            >
              <button
                type="button"
                @click="openProductPicker"
                class="w-full px-4 py-2.5 text-left hover:bg-slate-50 flex items-center gap-2.5"
              >
                <BookOpen class="w-4 h-4 text-[#ec5b13]" />
                <span>Gửi sản phẩm</span>
              </button>
              <button
                type="button"
                @click="triggerImageUpload"
                class="w-full px-4 py-2.5 text-left hover:bg-slate-50 flex items-center gap-2.5"
              >
                <ImageIcon class="w-4 h-4 text-blue-600" />
                <span>Gửi hình ảnh</span>
              </button>
              <button
                v-if="isMobileDevice"
                type="button"
                @click="triggerCameraUpload"
                class="w-full px-4 py-2.5 text-left hover:bg-slate-50 flex items-center gap-2.5"
              >
                <Camera class="w-4 h-4 text-emerald-600" />
                <span>Chụp hình</span>
              </button>
            </div>

            <input ref="imageInputRef" type="file" accept="image/*" class="hidden" @change="handleImageSelected" />
            <input ref="cameraInputRef" type="file" accept="image/*" capture="environment" class="hidden" @change="handleImageSelected" />

            <form @submit.prevent="handleReply" class="flex items-center gap-2.5">
              <button
                type="button"
                @click="showPlusMenu = !showPlusMenu"
                class="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors shrink-0"
                title="Đính kèm sản phẩm hoặc hình ảnh"
              >
                <Plus class="w-5 h-5" />
              </button>
              <input
                v-model="replyDraft"
                type="text"
                placeholder="Nhập tin nhắn trả lời khách hàng..."
                class="flex-1 px-4 py-2.5 bg-slate-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#ec5b13]/40"
              />
              <button
                type="submit"
                :disabled="isSending || !replyDraft.trim()"
                class="inline-flex items-center gap-2 px-5 py-2.5 bg-[#ec5b13] hover:bg-[#d94e0c] text-white font-bold text-sm rounded-xl transition-colors disabled:opacity-40"
              >
                <Send class="w-4 h-4" />
                <span>Gửi</span>
              </button>
            </form>
          </div>
        </template>
      </section>
    </main>

    <!-- Modal chọn sản phẩm gửi cho khách -->
    <div
      v-if="showProductModal"
      @click.self="showProductModal = false"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
    >
      <div class="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        <div class="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 class="font-black text-sm text-slate-900">Chọn sách để gửi</h3>
          <button @click="showProductModal = false" class="p-1 hover:bg-slate-200 rounded-full">
            <X class="w-4 h-4 text-slate-500" />
          </button>
        </div>
        <div class="p-3 border-b border-slate-100">
          <input
            v-model="productSearch"
            type="text"
            placeholder="Tìm tên sách..."
            class="w-full px-3.5 py-2 bg-slate-100 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#ec5b13]/40"
          />
        </div>
        <div class="flex-1 overflow-y-auto divide-y divide-slate-100">
          <button
            v-for="b in filteredBooks"
            :key="b.bookId"
            type="button"
            @click="sendProduct(b)"
            class="w-full p-3 flex items-center gap-3 hover:bg-orange-50/60 text-left transition-colors"
          >
            <img
              :src="b.image || 'https://placehold.co/40x56?text=Book'"
              class="w-10 h-14 object-cover rounded border border-slate-200 shrink-0"
              referrerpolicy="no-referrer"
            />
            <div class="min-w-0 flex-1">
              <p class="font-bold text-xs text-slate-900 line-clamp-1">{{ b.title }}</p>
              <p class="text-xs font-bold text-[#ec5b13] mt-0.5">{{ formatPrice(b.price) }}</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue';
import { Search, RefreshCw, MessageCircle, Send, Plus, BookOpen, Image as ImageIcon, Camera, X } from 'lucide-vue-next';
import AdminSidebar from '../components/AdminSidebar.vue';
import { ChatService } from '../services/chat.service';
import { BookService } from '../services/book.service';
import { parseChatContent, formatChatPreview } from '../utils/chatMessageParser';

const conversations = ref([]);
const activeUserId = ref(null);
const activeMessages = ref([]);
const searchQuery = ref('');
const replyDraft = ref('');
const isSending = ref(false);
const chatContainer = ref(null);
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

const activeConversation = computed(() =>
  conversations.value.find(c => c.userId === activeUserId.value) || null
);

const filteredConversations = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return conversations.value;
  return conversations.value.filter(c =>
    (c.fullName || '').toLowerCase().includes(q) ||
    (c.username || '').toLowerCase().includes(q)
  );
});

const scrollToBottom = async () => {
  await nextTick();
  if (chatContainer.value) {
    chatContainer.value.scrollTop = chatContainer.value.scrollHeight;
  }
};

const fetchConversations = async () => {
  try {
    const res = await ChatService.adminGetConversations();
    conversations.value = Array.isArray(res.data) ? res.data : [];
    if (!activeUserId.value && conversations.value.length > 0) {
      await selectConversation(conversations.value[0]);
    }
  } catch (err) {
    console.error('Lỗi tải danh sách tin nhắn:', err);
  }
};

const fetchActiveMessages = async () => {
  if (!activeUserId.value) return;
  try {
    const res = await ChatService.adminGetMessages(activeUserId.value);
    const prevLen = activeMessages.value.length;
    activeMessages.value = Array.isArray(res.data) ? res.data : [];
    if (activeMessages.value.length !== prevLen) {
      await scrollToBottom();
    }
  } catch {
    // Bỏ qua lỗi polling ngầm
  }
};

const selectConversation = async (conv) => {
  activeUserId.value = conv.userId;
  conv.unreadCount = 0;
  await fetchActiveMessages();
  await scrollToBottom();
};

const handleReply = async () => {
  const text = replyDraft.value.trim();
  if (!text || !activeUserId.value || isSending.value) return;
  isSending.value = true;
  try {
    const res = await ChatService.adminReply(activeUserId.value, text);
    activeMessages.value.push(res.data);
    replyDraft.value = '';
    if (activeConversation.value) {
      activeConversation.value.lastMessage = text;
      activeConversation.value.lastSenderRole = 'ADMIN';
      activeConversation.value.lastMessageAt = res.data.createdAt;
      activeConversation.value.aiEnabled = false;
    }
    await scrollToBottom();
  } catch (err) {
    alert(err.response?.data?.message || 'Không thể gửi tin nhắn!');
  } finally {
    isSending.value = false;
  }
};

onMounted(async () => {
  await fetchConversations();
  pollTimer = setInterval(async () => {
    await fetchConversations();
    await fetchActiveMessages();
  }, 3000);
});

onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer);
});

const getInitials = (name) => {
  return String(name || 'KH').trim().slice(0, 2).toUpperCase();
};

const formatTime = (dt) => {
  if (!dt) return '';
  return new Date(dt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
};

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);
};

const sendRawContent = async (rawContent) => {
  if (!activeUserId.value || isSending.value) return;
  isSending.value = true;
  try {
    const res = await ChatService.adminReply(activeUserId.value, rawContent);
    activeMessages.value.push(res.data);
    if (activeConversation.value) {
      activeConversation.value.lastMessage = rawContent;
      activeConversation.value.lastSenderRole = 'ADMIN';
      activeConversation.value.lastMessageAt = res.data.createdAt;
      activeConversation.value.aiEnabled = false;
    }
    await scrollToBottom();
  } catch (err) {
    alert(err.response?.data?.message || 'Không thể gửi!');
  } finally {
    isSending.value = false;
  }
};

const handleToggleAi = async () => {
  if (!activeConversation.value) return;
  try {
    const res = await ChatService.adminToggleAi(activeConversation.value.userId);
    activeConversation.value.aiEnabled = res.data?.aiEnabled;
  } catch {
    alert('Không thể đổi trạng thái AI!');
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
