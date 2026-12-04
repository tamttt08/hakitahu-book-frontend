import { ref, computed } from 'vue';
import { CartService } from '../services/cart.service';

// Trạng thái giỏ hàng dùng chung (Singleton) cho toàn bộ ứng dụng
const cartItems = ref([]);
const isLoading = ref(false);
const cartToast = ref({ show: false, message: '', type: 'success' });
let toastTimer = null;

// Trạng thái Modal chọn số lượng trước khi thêm vào giỏ hàng
const addToCartModal = ref({
  open: false,
  book: null,
  quantity: 1
});

// Phiên thanh toán hiện tại (hỗ trợ cả "Mua ngay" lẫn "Chọn từng món trong giỏ")
const readStoredCheckoutSession = () => {
  try {
    const raw = sessionStorage.getItem('checkout_session');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};
const checkoutSession = ref(readStoredCheckoutSession());

// Hàm hiển thị thông báo góc màn hình
const showToast = (message, type = 'success') => {
  if (toastTimer) clearTimeout(toastTimer);
  cartToast.value = { show: true, message, type };
  toastTimer = setTimeout(() => {
    cartToast.value.show = false;
  }, 3000);
};

// Đọc giỏ hàng khách từ localStorage
const getLocalGuestCart = () => {
  try {
    const raw = localStorage.getItem('guest_cart');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

// Lưu giỏ hàng khách vào localStorage
const saveLocalGuestCart = (items) => {
  localStorage.setItem('guest_cart', JSON.stringify(items));
};

export function useCart() {
  const isLoggedIn = () => !!localStorage.getItem('token');

  // Số lượng mặt hàng (sản phẩm) khác nhau trong giỏ (hiển thị trên badge icon Header)
  const cartCount = computed(() => {
    return cartItems.value.length;
  });

  // Tổng tiền tạm tính của toàn bộ giỏ hàng
  const cartSubtotal = computed(() => {
    return cartItems.value.reduce((total, item) => {
      const price = Number(item.price) || 0;
      const qty = Number(item.quantity) || 0;
      return total + price * qty;
    }, 0);
  });

  // Tải danh sách giỏ hàng mới nhất (đồng bộ database nếu đã đăng nhập)
  const fetchCart = async () => {
    if (isLoggedIn()) {
      isLoading.value = true;
      try {
        // Nếu có giỏ hàng khách trước đó, tự động đồng bộ lên Database
        const guestItems = getLocalGuestCart();
        if (guestItems.length > 0) {
          const syncPayload = guestItems.map(item => ({
            bookId: item.bookId,
            quantity: item.quantity
          }));
          const res = await CartService.syncCart(syncPayload);
          localStorage.removeItem('guest_cart');
          cartItems.value = res.data?.items || [];
        } else {
          const res = await CartService.getMyCart();
          cartItems.value = res.data?.items || [];
        }
      } catch (err) {
        console.error('Lỗi khi tải giỏ hàng từ server:', err);
      } finally {
        isLoading.value = false;
      }
    } else {
      // Khách vãng lai: lấy từ localStorage
      cartItems.value = getLocalGuestCart();
    }
  };

  // Thêm sách vào giỏ hàng
  const addToCart = async (book, quantity = 1) => {
    if (!book) return false;

    const bookId = book.bookId ?? book.id;
    if (!bookId) {
      showToast('Không tìm thấy thông tin sách!', 'error');
      return false;
    }

    const price = book.hasDiscount ? (book.salePrice ?? book.price) : (book.price ?? 0);
    const title = book.title || 'Sách';
    const author = book.author || '';
    const image = book.image || '';
    const stock = Number(book.quantity ?? 999);

    if (stock <= 0) {
      showToast(`Sách "${title}" hiện đã hết hàng!`, 'error');
      return false;
    }

    if (isLoggedIn()) {
      try {
        const res = await CartService.addToCart(bookId, quantity);
        cartItems.value = res.data?.items || [];
        showToast(`Đã thêm "${title}" vào giỏ hàng!`);
        return true;
      } catch (err) {
        const msg = err.response?.data?.message || 'Không thể thêm vào giỏ hàng!';
        showToast(msg, 'error');
        return false;
      }
    } else {
      // Lưu vào giỏ hàng khách
      const current = getLocalGuestCart();
      const existing = current.find(item => item.bookId === bookId);

      if (existing) {
        const newQty = existing.quantity + quantity;
        existing.quantity = stock > 0 ? Math.min(newQty, stock) : newQty;
      } else {
        current.push({
          cartItemId: `guest_${bookId}`,
          bookId,
          bookTitle: title,
          bookAuthor: author,
          bookImage: image,
          price: Number(price),
          quantity: stock > 0 ? Math.min(quantity, stock) : quantity,
          stockQuantity: stock,
          subTotal: Number(price) * quantity
        });
      }

      saveLocalGuestCart(current);
      cartItems.value = current;
      showToast(`Đã thêm "${title}" vào giỏ hàng!`);
      return true;
    }
  };

  // Cập nhật số lượng sản phẩm (+1, -1 hoặc nhập trực tiếp)
  const updateQuantity = async (item, deltaOrValue, isAbsolute = false) => {
    const currentQty = item.quantity || 1;
    let targetQty = isAbsolute ? deltaOrValue : currentQty + deltaOrValue;

    if (targetQty <= 0) {
      return removeFromCart(item);
    }

    const maxStock = item.stockQuantity ?? 999;
    if (maxStock > 0 && targetQty > maxStock) {
      targetQty = maxStock;
      showToast(`Số lượng tối đa trong kho là ${maxStock} cuốn!`, 'error');
    }

    if (isLoggedIn() && item.cartItemId && !String(item.cartItemId).startsWith('guest_')) {
      try {
        const res = await CartService.updateQuantity(item.cartItemId, targetQty);
        cartItems.value = res.data?.items || [];
      } catch (err) {
        const msg = err.response?.data?.message || 'Không thể cập nhật số lượng!';
        showToast(msg, 'error');
      }
    } else {
      const current = getLocalGuestCart();
      const found = current.find(i => i.bookId === item.bookId);
      if (found) {
        found.quantity = targetQty;
        found.subTotal = (found.price || 0) * targetQty;
        saveLocalGuestCart(current);
        cartItems.value = current;
      }
    }
  };

  // Xóa sản phẩm khỏi giỏ hàng
  const removeFromCart = async (item) => {
    if (isLoggedIn() && item.cartItemId && !String(item.cartItemId).startsWith('guest_')) {
      try {
        const res = await CartService.removeItem(item.cartItemId);
        cartItems.value = res.data?.items || [];
        showToast(`Đã xóa "${item.bookTitle}" khỏi giỏ hàng!`);
      } catch (err) {
        const msg = err.response?.data?.message || 'Không thể xóa sản phẩm!';
        showToast(msg, 'error');
      }
    } else {
      const current = getLocalGuestCart().filter(i => i.bookId !== item.bookId);
      saveLocalGuestCart(current);
      cartItems.value = current;
      showToast(`Đã xóa "${item.bookTitle}" khỏi giỏ hàng!`);
    }
  };

  // Xóa sạch giỏ hàng
  const clearCart = async () => {
    if (isLoggedIn()) {
      try {
        await CartService.clearCart();
        cartItems.value = [];
      } catch (err) {
        console.error('Lỗi xóa giỏ hàng:', err);
      }
    } else {
      localStorage.removeItem('guest_cart');
      cartItems.value = [];
    }
  };

  // Lưu danh sách sản phẩm chuẩn bị thanh toán (fromCart = true: từ giỏ hàng; false: Mua ngay)
  const setCheckoutSession = (items, fromCart = true) => {
    const normalized = (items || []).map(item => ({
      cartItemId: item.cartItemId ?? null,
      bookId: item.bookId ?? item.id,
      bookTitle: item.bookTitle || item.title || 'Sách',
      bookAuthor: item.bookAuthor || item.author || '',
      bookImage: item.bookImage || item.image || '',
      price: Number(item.hasDiscount ? (item.salePrice ?? item.price) : (item.price ?? 0)),
      quantity: Number(item.quantity || 1),
      stockQuantity: Number(item.stockQuantity ?? 999)
    }));
    const payload = { fromCart, items: normalized };
    checkoutSession.value = payload;
    sessionStorage.setItem('checkout_session', JSON.stringify(payload));
  };

  const getCheckoutSession = () => {
    if (!checkoutSession.value) {
      checkoutSession.value = readStoredCheckoutSession();
    }
    return checkoutSession.value;
  };

  const clearCheckoutSession = () => {
    checkoutSession.value = null;
    sessionStorage.removeItem('checkout_session');
  };

  // Mở Modal chọn số lượng trước khi thêm vào giỏ hàng
  const openAddToCartModal = (book, defaultQuantity = 1) => {
    if (!book) return;
    const stock = Number(book.quantity ?? book.stockQuantity ?? 999);
    const title = book.title || book.bookTitle || 'Sách';
    if (stock <= 0) {
      showToast(`Sách "${title}" hiện đã hết hàng!`, 'error');
      return;
    }
    const safeQty = Math.min(Math.max(1, Number(defaultQuantity) || 1), stock);
    addToCartModal.value = {
      open: true,
      book,
      quantity: safeQty
    };
  };

  const closeAddToCartModal = () => {
    addToCartModal.value.open = false;
  };

  return {
    cartItems,
    cartCount,
    cartSubtotal,
    isLoading,
    cartToast,
    addToCartModal,
    checkoutSession,
    fetchCart,
    addToCart,
    openAddToCartModal,
    closeAddToCartModal,
    updateQuantity,
    removeFromCart,
    clearCart,
    setCheckoutSession,
    getCheckoutSession,
    clearCheckoutSession
  };
}
