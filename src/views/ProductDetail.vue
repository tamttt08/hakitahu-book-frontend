<template>
  <div class="space-y-8 mt-4">
    <div class="mb-6">
      <button @click="router.push('/categories')"
        class="text-sm font-medium text-gray-500 hover:text-[#308ce8] transition-colors flex items-center gap-2">
        <ArrowLeft class="w-4 h-4" /> Tiếp tục mua sắm
      </button>
    </div>

    <!-- Product Intro -->
    <section class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
      <div class="flex flex-col md:flex-row p-6 lg:p-10 gap-10 lg:gap-16">
        <!-- Book Image -->
        <div class="w-full md:w-1/3 flex-shrink-0">
          <div class="relative aspect-[3/4] bg-gray-50 rounded-xl overflow-hidden border border-gray-100 shadow-lg group">
            <img :src="product.image" :alt="product.title"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              referrerpolicy="no-referrer" />
            <div v-if="product.hasDiscount"
              class="absolute top-3 right-3 bg-rose-600 text-white text-xs font-black px-3 py-1.5 rounded-lg shadow-md">
              -{{ product.discountPercent }}%
            </div>
          </div>
        </div>

        <!-- Book Info -->
        <div class="flex-1 flex flex-col">
          <div class="mb-4">
            <span v-if="product.promotionName"
              class="inline-block px-3 py-1 bg-rose-50 text-rose-600 text-xs font-bold rounded-full uppercase tracking-wider mb-2">
              🔥 {{ product.promotionName }}
            </span>
            <span v-else
              class="inline-block px-3 py-1 bg-blue-50 text-[#308ce8] text-xs font-bold rounded-full uppercase tracking-wider mb-2">
              Best Seller
            </span>
            <h1 class="text-3xl lg:text-4xl font-extrabold text-gray-900 mb-2 leading-tight">{{ product.title }}</h1>
            <p class="text-lg text-gray-600">Tác giả: <span
                class="font-semibold text-[#308ce8] hover:underline cursor-pointer">{{ product.author }}</span></p>
          </div>

          <div class="flex items-center gap-4 mb-6">
            <div class="flex text-yellow-400">
              <Star
                v-for="i in 5"
                :key="i"
                :class="['h-5 w-5', reviews.length > 0 && i <= Math.round(Number(averageRating)) ? 'fill-yellow-400' : 'text-gray-300']"
              />
            </div>
            <span class="text-sm text-gray-500">
              {{ reviews.length > 0 ? `${averageRating} / 5 (${reviews.length} đánh giá)` : 'Chưa có đánh giá' }}
            </span>
          </div>

          <div class="mb-6 flex items-baseline gap-3">
            <span class="text-4xl font-bold" :class="product.hasDiscount ? 'text-rose-600' : 'text-[#308ce8]'">
              {{ formatPrice(displayPrice) }}
            </span>
            <span v-if="product.hasDiscount" class="text-lg text-gray-400 line-through">
              {{ formatPrice(product.originalPrice) }}
            </span>
            <span v-else-if="product.oldPrice" class="text-lg text-gray-400 line-through">
              {{ formatPrice(product.oldPrice) }}
            </span>
          </div>

          <div class="mb-8 text-gray-600 leading-relaxed border-t border-gray-100 pt-6">
            {{ product.description || `Được mệnh danh là cuốn sách nổi tiếng được nhiều độc giả yêu thích, "${product.title}" mang đến những giá trị sâu sắc và trải nghiệm đọc tuyệt vời.` }}
          </div>

          <!-- Chọn số lượng & Nút hành động -->
          <div class="space-y-4 mt-auto pt-6 border-t border-gray-100">
            <div class="flex items-center gap-4">
              <span class="text-sm font-bold text-gray-700">Số lượng:</span>
              <div class="flex items-center border border-gray-200 rounded-xl overflow-hidden h-10 bg-white">
                <button
                  type="button"
                  @click="decreaseQty"
                  class="w-10 h-full flex items-center justify-center hover:bg-gray-100 text-gray-600 font-bold transition-colors"
                >
                  -
                </button>
                <input
                  type="text"
                  :value="buyQuantity"
                  readonly
                  class="w-12 text-center text-sm font-bold bg-transparent outline-none"
                />
                <button
                  type="button"
                  @click="increaseQty"
                  class="w-10 h-full flex items-center justify-center hover:bg-gray-100 text-[#308ce8] font-bold transition-colors"
                >
                  +
                </button>
              </div>
              <span v-if="product.quantity !== undefined" class="text-xs text-gray-500">
                ({{ product.quantity }} cuốn có sẵn)
              </span>
            </div>

            <div class="flex flex-col sm:flex-row gap-4">
              <button
                type="button"
                @click="handleAddToCart"
                :disabled="product.quantity <= 0"
                class="flex-1 px-8 py-4 border-2 border-[#308ce8] text-[#308ce8] font-bold rounded-xl hover:bg-[#308ce8]/5 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShoppingCart class="h-5 w-5" />
                {{ product.quantity <= 0 ? 'Tạm hết hàng' : 'Thêm vào giỏ hàng' }}
              </button>
              <button
                type="button"
                @click="openBuyNowModal"
                :disabled="product.quantity <= 0"
                class="flex-1 px-8 py-4 bg-[#308ce8] text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-[#308ce8]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Zap class="h-5 w-5" />
                Mua ngay
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Content Sections -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="lg:col-span-2 space-y-8">
        <!-- Description -->
        <section class="bg-white rounded-2xl p-6 lg:p-8 shadow-sm border border-gray-100">
          <h2 class="text-xl font-bold text-gray-900 border-b pb-4 mb-6">Mô tả sản phẩm</h2>
          <article class="prose prose-blue max-w-none text-gray-600 space-y-4">
            <p v-if="product.description">{{ product.description }}</p>
            <template v-else>
              <p>"{{ product.title }}" là một trong những tựa sách được yêu thích hàng đầu tại HAKITAHU BOOK.</p>
              <p>Tác phẩm mang lại nhiều góc nhìn mới mẻ, truyền cảm hứng và kiến thức thiết thực cho người đọc ở nhiều lứa tuổi.</p>
            </template>
          </article>
        </section>
      </div>

      <!-- Right Sidebar Info -->
      <aside class="space-y-6">
        <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 class="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Award class="h-5 w-5 text-green-500" /> Dịch vụ của chúng tôi
          </h3>
          <ul class="space-y-4">
            <li class="flex items-start gap-3">
              <div class="p-2 bg-blue-50 rounded-lg text-[#308ce8]">
                <Truck class="h-4 w-4" />
              </div>
              <div>
                <p class="text-sm font-semibold">Giao hàng miễn phí</p>
                <p class="text-xs text-gray-500">Cho đơn hàng từ 250.000đ</p>
              </div>
            </li>
            <li class="flex items-start gap-3">
              <div class="p-2 bg-blue-50 rounded-lg text-[#308ce8]">
                <RefreshCw class="h-4 w-4" />
              </div>
              <div>
                <p class="text-sm font-semibold">Đổi trả dễ dàng</p>
                <p class="text-xs text-gray-500">Trong vòng 7 ngày nếu có lỗi</p>
              </div>
            </li>
          </ul>
        </div>
      </aside>
    </div>

    <!-- Modal Mua ngay: Chọn số lượng & Chuyển thẳng sang Thanh toán (Không thêm vào giỏ) -->
    <div
      v-if="showBuyNowModal"
      class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
    >
      <div class="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-fadeIn">
        <!-- Header -->
        <div class="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-[#308ce8]/10 text-[#308ce8] flex items-center justify-center">
              <Zap class="w-5 h-5" />
            </div>
            <div>
              <h3 class="text-base font-black text-slate-900">Mua ngay sản phẩm</h3>
              <p class="text-xs text-slate-500">Thanh toán trực tiếp không qua giỏ hàng</p>
            </div>
          </div>
          <button @click="showBuyNowModal = false" class="p-1.5 hover:bg-slate-200 rounded-full transition-colors">
            <XCircle class="w-6 h-6 text-slate-400" />
          </button>
        </div>

        <!-- Body -->
        <div class="p-6 space-y-5">
          <!-- Sản phẩm -->
          <div class="flex gap-4 items-center bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
            <img
              :src="product.image"
              :alt="product.title"
              class="w-16 h-24 object-cover rounded-xl shadow-sm border border-slate-200 shrink-0"
              referrerpolicy="no-referrer"
            />
            <div class="min-w-0 flex-1">
              <h4 class="font-bold text-slate-900 text-sm line-clamp-2">{{ product.title }}</h4>
              <p class="text-xs text-slate-500 mt-0.5 truncate">{{ product.author }}</p>
              <div class="mt-2 flex items-baseline gap-2">
                <span class="font-black text-[#308ce8] text-base">{{ formatPrice(displayPrice) }}</span>
                <span v-if="product.hasDiscount" class="text-xs text-slate-400 line-through">
                  {{ formatPrice(product.originalPrice) }}
                </span>
              </div>
            </div>
          </div>

          <!-- Chọn số lượng mua ngay -->
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-bold text-slate-800">Số lượng muốn mua</p>
              <p class="text-xs text-slate-400">Kho còn {{ product.quantity ?? 0 }} cuốn</p>
            </div>
            <div class="flex items-center border border-slate-200 rounded-xl overflow-hidden h-10 bg-white shadow-sm">
              <button
                type="button"
                @click="decreaseBuyNowQty"
                class="w-10 h-full flex items-center justify-center hover:bg-slate-100 text-slate-600 font-bold"
              >
                -
              </button>
              <input
                type="text"
                :value="buyNowQty"
                readonly
                class="w-12 text-center text-sm font-bold bg-transparent outline-none text-slate-900"
              />
              <button
                type="button"
                @click="increaseBuyNowQty"
                class="w-10 h-full flex items-center justify-center hover:bg-slate-100 text-[#308ce8] font-bold"
              >
                +
              </button>
            </div>
          </div>

          <!-- Tạm tính -->
          <div class="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-center justify-between">
            <span class="text-sm font-semibold text-slate-700">Tạm tính đơn hàng:</span>
            <span class="text-xl font-black text-[#308ce8]">{{ formatPrice(displayPrice * buyNowQty) }}</span>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-6 pb-6 flex gap-3">
          <button
            type="button"
            @click="showBuyNowModal = false"
            class="flex-1 h-12 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-xl transition-colors"
          >
            Hủy
          </button>
          <button
            type="button"
            @click="confirmBuyNow"
            class="flex-[2] h-12 bg-[#308ce8] hover:bg-blue-600 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-[#308ce8]/25 transition-all flex items-center justify-center gap-2"
          >
            <span>Tiến hành thanh toán</span>
            <ArrowRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Đánh giá của khách hàng -->
    <div v-if="product" class="mt-10 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h3 class="text-xl font-black text-slate-900">Đánh giá từ khách hàng</h3>
          <p class="text-xs text-slate-500 mt-0.5">Chỉ khách hàng đã mua và xác nhận nhận hàng mới có thể đánh giá.</p>
        </div>
        <div class="flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-2xl border border-amber-200">
          <Star class="w-5 h-5 fill-amber-400 text-amber-400" />
          <span class="text-lg font-black text-slate-900">{{ averageRating }}</span>
          <span class="text-xs text-slate-500">/ 5 ({{ reviews.length }} đánh giá)</span>
        </div>
      </div>

      <div v-if="reviews.length === 0" class="text-center py-8 text-sm text-slate-400">
        Chưa có đánh giá nào cho cuốn sách này.
      </div>

      <div v-else class="divide-y divide-slate-100">
        <div v-for="rev in reviews" :key="rev.reviewId" class="py-4 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-full bg-[#308ce8]/10 text-[#308ce8] flex items-center justify-center font-bold text-xs">
                {{ (rev.fullName || 'K').charAt(0).toUpperCase() }}
              </div>
              <div>
                <p class="text-sm font-bold text-slate-900">{{ rev.fullName || rev.username }}</p>
                <div class="flex items-center gap-0.5">
                  <Star
                    v-for="s in 5"
                    :key="s"
                    class="w-3.5 h-3.5"
                    :class="s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'"
                  />
                </div>
              </div>
            </div>
            <span class="text-xs text-slate-400">{{ formatReviewDate(rev.createdAt) }}</span>
          </div>
          <p v-if="rev.comment" class="text-sm text-slate-700 pl-10">{{ rev.comment }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ArrowLeft, ArrowRight, Star, ShoppingCart, Award, Truck, RefreshCw, Zap, XCircle } from 'lucide-vue-next';
import { BEST_SELLERS } from '../data/mockData';
import { BookService } from '../services/book.service';
import { PromotionService } from '../services/promotion.service';
import { ReviewService } from '../services/review.service';
import { applyPromotionsToBooks } from '../utils/promotion';
import { useCart } from '../composables/useCart';

const router = useRouter();
const route = useRoute();
const { openAddToCartModal, setCheckoutSession } = useCart();

const buyQuantity = ref(1);
const reviews = ref([]);

const averageRating = computed(() => {
  if (reviews.value.length === 0) return '5.0';
  const sum = reviews.value.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
  return (sum / reviews.value.length).toFixed(1);
});

const formatReviewDate = (dt) => {
  if (!dt) return '';
  return new Date(dt).toLocaleDateString('vi-VN');
};

const fetchBookReviews = async () => {
  const id = route.query.id;
  if (!id) return;
  try {
    const res = await ReviewService.getReviewsByBook(id);
    reviews.value = Array.isArray(res.data) ? res.data : [];
  } catch {
    reviews.value = [];
  }
};
const showBuyNowModal = ref(false);
const buyNowQty = ref(1);
const product = ref({ ...BEST_SELLERS[3] });

const displayPrice = computed(() => {
  return product.value.hasDiscount
    ? (product.value.salePrice ?? product.value.price)
    : (product.value.price ?? 0);
});

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);
};

const increaseQty = () => {
  const max = product.value.quantity ?? 999;
  if (buyQuantity.value < max) {
    buyQuantity.value++;
  }
};

const decreaseQty = () => {
  if (buyQuantity.value > 1) {
    buyQuantity.value--;
  }
};

const increaseBuyNowQty = () => {
  const max = product.value.quantity ?? 999;
  if (buyNowQty.value < max) {
    buyNowQty.value++;
  }
};

const decreaseBuyNowQty = () => {
  if (buyNowQty.value > 1) {
    buyNowQty.value--;
  }
};

const fetchBookDetail = async () => {
  const bookId = route.query.id;
  if (!bookId) return;

  try {
    const [bookRes, promoRes] = await Promise.all([
      BookService.getBookById(bookId),
      PromotionService.getActivePromotions().catch(() => ({ data: [] }))
    ]);
    if (bookRes.data) {
      const promos = Array.isArray(promoRes.data) ? promoRes.data : [];
      const [enriched] = applyPromotionsToBooks([bookRes.data], promos);
      product.value = {
        ...enriched,
        id: enriched.bookId
      };
      buyQuantity.value = 1;
    }
  } catch (err) {
    console.error('Lỗi tải chi tiết sách:', err);
  }
};

const handleAddToCart = () => {
  openAddToCartModal(product.value, buyQuantity.value);
};

// Mở Modal Mua ngay (không thêm vào giỏ hàng)
const openBuyNowModal = () => {
  if ((product.value.quantity ?? 0) <= 0) return;
  buyNowQty.value = buyQuantity.value;
  showBuyNowModal.value = true;
};

// Xác nhận Mua ngay -> chuyển thẳng sang /checkout chỉ với sản phẩm và số lượng vừa chọn
const confirmBuyNow = () => {
  const buyNowItem = {
    cartItemId: null,
    bookId: product.value.bookId ?? product.value.id,
    bookTitle: product.value.title,
    bookAuthor: product.value.author,
    bookImage: product.value.image,
    price: displayPrice.value,
    quantity: buyNowQty.value,
    stockQuantity: product.value.quantity ?? 999
  };

  setCheckoutSession([buyNowItem], false);
  showBuyNowModal.value = false;

  const token = localStorage.getItem('token');
  if (!token) {
    alert('Vui lòng đăng nhập để tiến hành thanh toán!');
    router.push({ path: '/login', query: { redirect: '/checkout' } });
  } else {
    router.push('/checkout');
  }
};

onMounted(() => {
  fetchBookDetail();
  fetchBookReviews();
});

watch(
  () => route.query.id,
  () => {
    fetchBookDetail();
    fetchBookReviews();
  }
);
</script>
