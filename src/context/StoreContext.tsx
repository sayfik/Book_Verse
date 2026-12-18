import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  BOOKS as SEED_BOOKS,
  FREE_SHIPPING_THRESHOLD,
  PROMO_CODES,
  getDefaultEdition,
} from '../data/books';
import { SEED_CATEGORIES } from '../data/categoriesSeed';
import { apiRequest } from '../lib/apiClient';
import {
  createBookReviewInFirestore,
  createOrderWithPayment,
  fetchBookReviews,
  fetchPublishedBooks,
  fetchPublishedCategories,
  fetchUserCart,
  fetchUserFavorites,
  fetchUserOrders,
  saveUserCart,
  saveUserFavorites,
  seedFirestoreCatalog,
  updateSimulatedPaymentClientSync,
  type ClientStockUpdate,
} from '../lib/firestoreService';
import type {
  Book,
  BookFormat,
  BookReview,
  CartItem,
  CategoryEntity,
  DeliveryMethod,
  Order,
  OrderItemRecord,
  OrderStatus,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
  ShippingDetails,
  SimulatedPaymentOutcome,
} from '../types/book';
import { useAuth } from './AuthContext';

export interface ToastMessage {
  id: number;
  text: string;
}

interface CheckoutApiResponse {
  order: Order;
  orderItems: OrderItemRecord[];
  payment: PaymentRecord;
  persistedBy: 'admin-sdk' | 'client-sync';
  inventoryUpdated: boolean;
  stockUpdates: ClientStockUpdate[];
}

interface SimulatePaymentApiResponse {
  orderId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  failureReason?: string;
  inventoryUpdated: boolean;
  persistedBy: 'admin-sdk' | 'client-sync';
  stockUpdates: ClientStockUpdate[];
}

interface StoreContextValue {
  books: Book[];
  categories: CategoryEntity[];
  catalogSource: 'firestore' | 'seed';
  catalogLoading: boolean;
  refreshCatalog: () => Promise<void>;
  refreshOrders: () => Promise<void>;
  getBookById: (id: string) => Book | undefined;
  getBookBySlug: (slug: string) => Book | undefined;
  cart: CartItem[];
  savedIds: string[];
  orders: Order[];
  reviewsByBookId: Record<string, BookReview[]>;
  appliedPromo: string | null;
  isCartDrawerOpen: boolean;
  toast: ToastMessage | null;
  totalCartCount: number;
  subtotal: number;
  discountAmount: number;
  isFreeShippingByPromo: boolean;
  addToCart: (bookId: string, format?: BookFormat, quantity?: number, openDrawer?: boolean) => void;
  updateQuantity: (bookId: string, format: BookFormat, quantity: number) => void;
  removeFromCart: (bookId: string, format: BookFormat) => void;
  clearCart: () => void;
  toggleSaved: (bookId: string) => boolean;
  isSaved: (bookId: string) => boolean;
  applyPromoCode: (rawCode: string) => { ok: boolean; code?: string };
  removePromoCode: () => void;
  setCartDrawerOpen: (open: boolean) => void;
  showToast: (text: string) => void;
  getReviewsForBook: (bookId: string) => BookReview[];
  loadReviewsForBook: (bookId: string) => Promise<void>;
  addReview: (
    bookId: string,
    review: Omit<BookReview, 'id' | 'date' | 'verified'>
  ) => Promise<void>;
  calculateShipping: (deliveryMethod: DeliveryMethod) => number;
  placeTestOrder: (params: {
    shipping: ShippingDetails;
    deliveryMethod: DeliveryMethod;
    paymentMethod: PaymentMethod;
    simulatedOutcome?: SimulatedPaymentOutcome;
  }) => Promise<{ order: Order; payment: PaymentRecord }>;
  retrySimulatedPayment: (
    orderId: string,
    outcome: SimulatedPaymentOutcome
  ) => Promise<{ status: OrderStatus; paymentStatus: PaymentStatus; failureReason?: string }>;
  getOrderById: (id: string) => Order | undefined;
}

const STORAGE_KEYS = {
  cart: 'bookverse_cart_v1',
  saved: 'bookverse_saved_v1',
  orders: 'bookverse_orders_v1',
  reviews: 'bookverse_reviews_v1',
  promo: 'bookverse_promo_v1',
};

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { user, profile, authReady, isAdmin } = useAuth();

  const [books, setBooks] = useState<Book[]>(SEED_BOOKS);
  const [categories, setCategories] = useState<CategoryEntity[]>(SEED_CATEGORIES);
  const [catalogSource, setCatalogSource] = useState<'firestore' | 'seed'>('seed');
  const [catalogLoading, setCatalogLoading] = useState(true);
  const autoSeedAttemptedRef = useRef(false);

  const [cart, setCart] = useState<CartItem[]>(() =>
    loadJSON<CartItem[]>(STORAGE_KEYS.cart, [
      { bookId: 'book-01', format: 'hardcover', quantity: 1 },
    ])
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    loadJSON<string[]>(STORAGE_KEYS.saved, ['book-03'])
  );
  const [orders, setOrders] = useState<Order[]>(() => loadJSON<Order[]>(STORAGE_KEYS.orders, []));
  const [reviewsByBookId, setReviewsByBookId] = useState<Record<string, BookReview[]>>(() =>
    loadJSON<Record<string, BookReview[]>>(STORAGE_KEYS.reviews, {})
  );
  const [appliedPromo, setAppliedPromo] = useState<string | null>(() =>
    loadJSON<string | null>(STORAGE_KEYS.promo, null)
  );
  const [isCartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const hydratedUidRef = useRef<string | null>(null);

  const refreshCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const [fsBooks, fsCats] = await Promise.all([
        fetchPublishedBooks(),
        fetchPublishedCategories(),
      ]);
      if (fsBooks.length > 0) {
        setBooks(fsBooks);
        setCatalogSource('firestore');
      } else {
        setBooks(SEED_BOOKS);
        setCatalogSource('seed');
      }
      if (fsCats.length > 0) {
        setCategories(fsCats);
      } else {
        setCategories(SEED_CATEGORIES);
      }
    } catch {
      // Fall back gracefully to seed catalog if Firestore rules/network unavailable
      setBooks(SEED_BOOKS);
      setCategories(SEED_CATEGORIES);
      setCatalogSource('seed');
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  // Automatically initialize Cloud Firestore catalog on first admin login if empty
  useEffect(() => {
    if (!authReady || !isAdmin || catalogLoading || catalogSource === 'firestore') return;
    if (autoSeedAttemptedRef.current) return;
    autoSeedAttemptedRef.current = true;

    void (async () => {
      try {
        await seedFirestoreCatalog();
        await refreshCatalog();
      } catch {
        // Admin can still retry from the Admin Dashboard if needed
      }
    })();
  }, [authReady, catalogLoading, catalogSource, isAdmin, refreshCatalog]);

  const refreshOrders = useCallback(async () => {
    if (!user?.uid) {
      setOrders([]);
      return;
    }
    try {
      const apiRes = await apiRequest<{ persistedBy: 'admin-sdk' | 'client-sync'; orders?: Order[] }>(
        '/api/orders/my',
        { method: 'GET' }
      ).catch(() => null);

      if (apiRes?.persistedBy === 'admin-sdk' && Array.isArray(apiRes.orders)) {
        setOrders(apiRes.orders);
        return;
      }

      const remoteOrders = await fetchUserOrders(user.uid);
      setOrders(remoteOrders);
    } catch {
      // Retain existing orders state on transient error
    }
  }, [user?.uid]);

  // Sync user's cart, favorites, and orders with Cloud Firestore upon sign-in
  useEffect(() => {
    if (!authReady) return;
    const uid = user?.uid ?? null;
    if (!uid) {
      hydratedUidRef.current = null;
      setOrders([]);
      return;
    }
    if (hydratedUidRef.current === uid) return;
    hydratedUidRef.current = uid;

    void (async () => {
      try {
        const [remoteCart, remoteFavs, remoteOrders] = await Promise.all([
          fetchUserCart(uid),
          fetchUserFavorites(uid),
          fetchUserOrders(uid),
        ]);

        if (remoteCart && remoteCart.items.length > 0) {
          setCart(remoteCart.items);
          setAppliedPromo(remoteCart.appliedPromo);
        } else if (cart.length > 0) {
          await saveUserCart(uid, cart, appliedPromo);
        }

        if (remoteFavs && remoteFavs.length > 0) {
          setSavedIds(remoteFavs);
        } else if (savedIds.length > 0) {
          await saveUserFavorites(uid, savedIds);
        }

        setOrders(remoteOrders);
      } catch {
        // Keep local state if remote fetch fails
      }
    })();
  }, [authReady, user?.uid]);

  // Persist local cache
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedIds));
    } catch {
      // ignore
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviewsByBookId));
    } catch {
      // ignore
    }
  }, [reviewsByBookId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.promo, JSON.stringify(appliedPromo));
    } catch {
      // ignore
    }
  }, [appliedPromo]);

  // Debounced Firestore sync for Cart and Favorites when signed in (quota-efficient >= 1s)
  useEffect(() => {
    const uid = user?.uid;
    if (!uid || hydratedUidRef.current !== uid) return;
    const timer = window.setTimeout(() => {
      void saveUserCart(uid, cart, appliedPromo).catch(() => {});
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [cart, appliedPromo, user?.uid]);

  useEffect(() => {
    const uid = user?.uid;
    if (!uid || hydratedUidRef.current !== uid) return;
    const timer = window.setTimeout(() => {
      void saveUserFavorites(uid, savedIds).catch(() => {});
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [savedIds, user?.uid]);

  const getBookById = useCallback(
    (id: string) => books.find((b) => b.id === id) ?? SEED_BOOKS.find((b) => b.id === id),
    [books]
  );

  const getBookBySlug = useCallback(
    (slug: string) => books.find((b) => b.slug === slug) ?? SEED_BOOKS.find((b) => b.slug === slug),
    [books]
  );

  const showToast = useCallback((text: string) => {
    const id = Date.now();
    setToast({ id, text });
    window.setTimeout(() => {
      setToast((current) => (current && current.id === id ? null : current));
    }, 2800);
  }, []);

  const addToCart = useCallback(
    (bookId: string, format?: BookFormat, quantity = 1, openDrawer = false) => {
      const book = getBookById(bookId);
      if (!book) return;
      const targetEdition = format
        ? book.editions.find((e) => e.format === format) ?? getDefaultEdition(book)
        : getDefaultEdition(book);

      if (!targetEdition.inStock) return;
      const maxStock =
        targetEdition.format === 'ebook'
          ? 20
          : Math.max(1, Math.min(20, targetEdition.stockCount || 20));

      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.bookId === bookId && item.format === targetEdition.format
        );
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: Math.min(updated[idx].quantity + quantity, maxStock),
          };
          return updated;
        }
        return [
          ...prev,
          { bookId, format: targetEdition.format, quantity: Math.min(quantity, maxStock) },
        ];
      });

      if (openDrawer) {
        setCartDrawerOpen(true);
      }
    },
    [getBookById]
  );

  const updateQuantity = useCallback(
    (bookId: string, format: BookFormat, quantity: number) => {
      const book = getBookById(bookId);
      const edition = book?.editions.find((e) => e.format === format);
      const maxStock =
        format === 'ebook'
          ? 20
          : edition && edition.stockCount > 0
          ? Math.min(20, edition.stockCount)
          : 20;

      setCart((prev) => {
        if (quantity <= 0) {
          return prev.filter((item) => !(item.bookId === bookId && item.format === format));
        }
        return prev.map((item) =>
          item.bookId === bookId && item.format === format
            ? { ...item, quantity: Math.min(quantity, maxStock) }
            : item
        );
      });
    },
    [getBookById]
  );

  const removeFromCart = useCallback((bookId: string, format: BookFormat) => {
    setCart((prev) => prev.filter((item) => !(item.bookId === bookId && item.format === format)));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedPromo(null);
  }, []);

  const toggleSaved = useCallback((bookId: string) => {
    let added = false;
    setSavedIds((prev) => {
      if (prev.includes(bookId)) {
        added = false;
        return prev.filter((id) => id !== bookId);
      }
      added = true;
      return [bookId, ...prev];
    });
    return added;
  }, []);

  const isSaved = useCallback((bookId: string) => savedIds.includes(bookId), [savedIds]);

  const applyPromoCode = useCallback((rawCode: string) => {
    const normalized = rawCode.trim().toUpperCase();
    if (normalized && PROMO_CODES[normalized]) {
      setAppliedPromo(normalized);
      return { ok: true, code: normalized };
    }
    return { ok: false };
  }, []);

  const removePromoCode = useCallback(() => {
    setAppliedPromo(null);
  }, []);

  const totalCartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const book = getBookById(item.bookId);
      if (!book) return sum;
      const edition =
        book.editions.find((e) => e.format === item.format) ?? getDefaultEdition(book);
      return sum + edition.price * item.quantity;
    }, 0);
  }, [cart, getBookById]);

  const discountAmount = useMemo(() => {
    if (!appliedPromo || !PROMO_CODES[appliedPromo]) return 0;
    const promo = PROMO_CODES[appliedPromo];
    if (promo.type === 'percent') {
      return Number(((subtotal * promo.value) / 100).toFixed(2));
    }
    return 0;
  }, [appliedPromo, subtotal]);

  const isFreeShippingByPromo = Boolean(
    appliedPromo && PROMO_CODES[appliedPromo]?.type === 'freeship'
  );

  const calculateShipping = useCallback(
    (deliveryMethod: DeliveryMethod) => {
      if (deliveryMethod === 'pickup') return 0;
      if (isFreeShippingByPromo) return 0;
      if (deliveryMethod === 'express') return 16;
      return subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : 8;
    },
    [isFreeShippingByPromo, subtotal]
  );

  const loadReviewsForBook = useCallback(async (bookId: string) => {
    const remote = await fetchBookReviews(bookId);
    if (remote.length > 0) {
      setReviewsByBookId((prev) => {
        const existingIds = new Set(remote.map((r) => r.id));
        const localOnly = (prev[bookId] ?? []).filter((r) => !existingIds.has(r.id));
        return {
          ...prev,
          [bookId]: [...remote, ...localOnly],
        };
      });
    }
  }, []);

  const getReviewsForBook = useCallback(
    (bookId: string) => {
      const book = getBookById(bookId);
      const seedReviews = book ? book.reviews : [];
      const customReviews = reviewsByBookId[bookId] ?? [];
      return [...customReviews, ...seedReviews];
    },
    [getBookById, reviewsByBookId]
  );

  const addReview = useCallback(
    async (bookId: string, review: Omit<BookReview, 'id' | 'date' | 'verified'>) => {
      const reviewId = `rev-${Date.now()}`;
      const newReview: BookReview = {
        ...review,
        id: reviewId,
        bookId,
        userId: user?.uid,
        date: new Date().toISOString().slice(0, 10),
        verified: Boolean(user),
      };

      setReviewsByBookId((prev) => ({
        ...prev,
        [bookId]: [newReview, ...(prev[bookId] ?? [])],
      }));

      if (user && catalogSource === 'firestore') {
        try {
          await createBookReviewInFirestore({
            ...newReview,
            bookId,
            userId: user.uid,
          });
        } catch {
          // Retain local review if book isn't seeded in Firestore yet
        }
      }
    },
    [catalogSource, user]
  );

  const placeTestOrder = useCallback(
    async ({
      shipping,
      deliveryMethod,
      paymentMethod,
      simulatedOutcome,
    }: {
      shipping: ShippingDetails;
      deliveryMethod: DeliveryMethod;
      paymentMethod: PaymentMethod;
      simulatedOutcome?: SimulatedPaymentOutcome;
    }): Promise<{ order: Order; payment: PaymentRecord }> => {
      if (!user) {
        throw new Error('Please sign in to place a secure order.');
      }

      // Send ONLY item IDs, formats, quantities, shipping, delivery/payment method, promoCode, and demo outcome.
      // Never send prices, subtotals, discounts, or totals — the Express backend calculates them authoritatively.
      const checkoutResponse = await apiRequest<CheckoutApiResponse>('/api/orders/checkout', {
        method: 'POST',
        body: {
          items: cart.map((item) => ({
            bookId: item.bookId,
            format: item.format,
            quantity: item.quantity,
          })),
          shipping,
          deliveryMethod,
          paymentMethod,
          promoCode: appliedPromo ?? undefined,
          simulatedOutcome,
          customerChatId: profile?.telegramChatId || undefined,
        },
      });

      const { order, orderItems, payment, persistedBy, stockUpdates } = checkoutResponse;
      let inventoryUpdated = checkoutResponse.inventoryUpdated;

      if (persistedBy === 'client-sync') {
        const synced = await createOrderWithPayment(
          order,
          orderItems,
          payment,
          stockUpdates,
          isAdmin
        );
        inventoryUpdated = synced.inventoryUpdated;
      }

      const finalOrder: Order = {
        ...order,
        inventoryDeducted: inventoryUpdated || order.inventoryDeducted,
      };

      setOrders((prev) => [finalOrder, ...prev.filter((o) => o.id !== finalOrder.id)]);

      // Clear bag unless simulated payment failed (so reader can immediately retry or edit cart)
      if (payment.status !== 'failed') {
        setCart([]);
        setAppliedPromo(null);
        if (persistedBy === 'client-sync') {
          void saveUserCart(user.uid, [], null).catch(() => {});
        }
      }

      if (inventoryUpdated || payment.status === 'successful') {
        void refreshCatalog();
      }

      return { order: finalOrder, payment };
    },
    [appliedPromo, cart, isAdmin, profile?.telegramChatId, refreshCatalog, user]
  );

  const retrySimulatedPayment = useCallback(
    async (
      orderId: string,
      outcome: SimulatedPaymentOutcome
    ): Promise<{ status: OrderStatus; paymentStatus: PaymentStatus; failureReason?: string }> => {
      if (!user) {
        throw new Error('Please sign in to manage your order payment.');
      }

      const targetOrder = orders.find((o) => o.id === orderId);
      const response = await apiRequest<SimulatePaymentApiResponse>(
        `/api/orders/${encodeURIComponent(orderId)}/simulate-payment`,
        {
          method: 'POST',
          body: {
            outcome,
            itemsForValidation: targetOrder?.items.map((it) => ({
              bookId: it.bookId,
              format: it.format,
              quantity: it.quantity,
            })),
          },
        }
      );

      let inventoryUpdated = response.inventoryUpdated;

      if (response.persistedBy === 'client-sync') {
        const synced = await updateSimulatedPaymentClientSync({
          orderId,
          paymentId: targetOrder?.paymentId || `pay-${orderId}`,
          status: response.status,
          paymentStatus: response.paymentStatus,
          failureReason: response.failureReason,
          stockUpdates: response.stockUpdates,
          canUpdateBooksDirectly: isAdmin,
        });
        inventoryUpdated = synced.inventoryUpdated;
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: response.status,
                paymentStatus: response.paymentStatus,
                inventoryDeducted: inventoryUpdated || o.inventoryDeducted,
                updatedAt: new Date().toISOString(),
              }
            : o
        )
      );

      if (response.paymentStatus === 'successful') {
        setCart([]);
        setAppliedPromo(null);
        void saveUserCart(user.uid, [], null).catch(() => {});
        void refreshCatalog();
      }

      return {
        status: response.status,
        paymentStatus: response.paymentStatus,
        failureReason: response.failureReason,
      };
    },
    [isAdmin, orders, refreshCatalog, user]
  );

  const getOrderById = useCallback(
    (id: string) => orders.find((order) => order.id === id || order.orderNumber === id),
    [orders]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      books,
      categories,
      catalogSource,
      catalogLoading,
      refreshCatalog,
      refreshOrders,
      getBookById,
      getBookBySlug,
      cart,
      savedIds,
      orders,
      reviewsByBookId,
      appliedPromo,
      isCartDrawerOpen,
      toast,
      totalCartCount,
      subtotal,
      discountAmount,
      isFreeShippingByPromo,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleSaved,
      isSaved,
      applyPromoCode,
      removePromoCode,
      setCartDrawerOpen,
      showToast,
      getReviewsForBook,
      loadReviewsForBook,
      addReview,
      calculateShipping,
      placeTestOrder,
      retrySimulatedPayment,
      getOrderById,
    }),
    [
      books,
      categories,
      catalogSource,
      catalogLoading,
      refreshCatalog,
      refreshOrders,
      getBookById,
      getBookBySlug,
      cart,
      savedIds,
      orders,
      reviewsByBookId,
      appliedPromo,
      isCartDrawerOpen,
      toast,
      totalCartCount,
      subtotal,
      discountAmount,
      isFreeShippingByPromo,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleSaved,
      isSaved,
      applyPromoCode,
      removePromoCode,
      showToast,
      getReviewsForBook,
      loadReviewsForBook,
      addReview,
      calculateShipping,
      placeTestOrder,
      retrySimulatedPayment,
      getOrderById,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return ctx;
}
