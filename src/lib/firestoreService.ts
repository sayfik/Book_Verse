import type { User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { BOOKS } from '../data/books';
import { SEED_CATEGORIES } from '../data/categoriesSeed';
import type {
  Book,
  BookReview,
  CartItem,
  CategoryEntity,
  Order,
  OrderStatus,
  PaymentRecord,
  PaymentStatus,
  UserProfile,
  UserRole,
} from '../types/book';
import { db, handleFirestoreError, OperationType } from './firebase';

const BOOTSTRAPPED_ADMIN_EMAIL = 'komilsay777@gmail.com';

function timestampToIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      out[k] = v;
    }
  }
  return out;
}

// ============================================================================
// Users & Admin Role Checks
// ============================================================================

export async function checkIsFirestoreAdmin(user: FirebaseUser): Promise<boolean> {
  if (!user.emailVerified) return false;
  if ((user.email ?? '').toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) {
    return true;
  }
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

export async function ensureUserProfile(user: FirebaseUser): Promise<UserProfile> {
  const userRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(userRef);
    const isAdmin = await checkIsFirestoreAdmin(user);

    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: data.uid,
        email: data.email,
        displayName: data.displayName,
        role: isAdmin ? 'admin' : (data.role as UserRole) || 'customer',
        avatarUrl: data.avatarUrl,
        phone: data.phone,
        city: data.city,
        country: data.country,
        address: data.address,
        postalCode: data.postalCode,
        telegramChatId: data.telegramChatId,
        telegramUsername: data.telegramUsername,
        createdAt: timestampToIso(data.createdAt),
        updatedAt: timestampToIso(data.updatedAt),
      };
    }

    const displayName =
      (user.displayName?.trim() || user.email?.split('@')[0] || 'Reader').slice(0, 120);
    const role: UserRole = isAdmin ? 'admin' : 'customer';

    const payload = stripUndefined({
      uid: user.uid,
      email: user.email || `${user.uid}@bookverse.uz`,
      displayName,
      role,
      avatarUrl: user.photoURL || undefined,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await setDoc(userRef, payload);

    return {
      uid: user.uid,
      email: user.email || `${user.uid}@bookverse.uz`,
      displayName,
      role,
      avatarUrl: user.photoURL || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
  }
}

export async function updateUserProfileFields(
  uid: string,
  updates: Partial<
    Pick<
      UserProfile,
      'displayName' | 'avatarUrl' | 'phone' | 'city' | 'country' | 'address' | 'postalCode'
    >
  >
): Promise<void> {
  const userRef = doc(db, 'users', uid);
  try {
    const clean = stripUndefined({
      ...updates,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(userRef, clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function fetchAllUsersAdmin(): Promise<UserProfile[]> {
  try {
    const q = query(collection(db, 'users'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: data.uid,
        email: data.email,
        displayName: data.displayName,
        role: (data.role as UserRole) || 'customer',
        avatarUrl: data.avatarUrl,
        phone: data.phone,
        city: data.city,
        country: data.country,
        address: data.address,
        postalCode: data.postalCode,
        telegramChatId: data.telegramChatId,
        telegramUsername: data.telegramUsername,
        createdAt: timestampToIso(data.createdAt),
        updatedAt: timestampToIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function updateUserRoleAdmin(
  targetUser: UserProfile,
  nextRole: UserRole,
  actorUid: string
): Promise<void> {
  const batch = writeBatch(db);
  const userRef = doc(db, 'users', targetUser.uid);
  const adminRef = doc(db, 'admins', targetUser.uid);

  batch.update(userRef, {
    role: nextRole,
    updatedAt: serverTimestamp(),
  });

  if (nextRole === 'admin') {
    batch.set(adminRef, {
      uid: targetUser.uid,
      email: targetUser.email,
      grantedBy: actorUid,
      createdAt: serverTimestamp(),
    });
  } else {
    batch.delete(adminRef);
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${targetUser.uid}`);
  }
}

// ============================================================================
// Categories
// ============================================================================

export async function fetchPublishedCategories(): Promise<CategoryEntity[]> {
  try {
    const q = query(
      collection(db, 'categories'),
      where('published', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: data.id,
          slug: data.slug,
          name: data.name,
          description: data.description,
          displayOrder: Number(data.displayOrder ?? 0),
          published: Boolean(data.published),
          createdAt: timestampToIso(data.createdAt),
          updatedAt: timestampToIso(data.updatedAt),
        } as CategoryEntity;
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'categories');
  }
}

export async function fetchAllCategoriesAdmin(): Promise<CategoryEntity[]> {
  try {
    const q = query(collection(db, 'categories'), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: data.id,
          slug: data.slug,
          name: data.name,
          description: data.description,
          displayOrder: Number(data.displayOrder ?? 0),
          published: Boolean(data.published),
          createdAt: timestampToIso(data.createdAt),
          updatedAt: timestampToIso(data.updatedAt),
        } as CategoryEntity;
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'categories');
  }
}

export async function saveCategoryAdmin(
  cat: CategoryEntity,
  isNew: boolean
): Promise<void> {
  const ref = doc(db, 'categories', cat.id);
  try {
    if (isNew) {
      await setDoc(ref, {
        id: cat.id,
        slug: cat.slug,
        name: cat.name,
        description: cat.description,
        displayOrder: cat.displayOrder,
        published: cat.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        slug: cat.slug,
        name: cat.name,
        description: cat.description,
        displayOrder: cat.displayOrder,
        published: cat.published,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      `categories/${cat.id}`
    );
  }
}

export async function deleteCategoryAdmin(categoryId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${categoryId}`);
  }
}

// ============================================================================
// Books
// ============================================================================

function mapBookDoc(data: Record<string, unknown>): Book {
  return {
    id: String(data.id),
    slug: String(data.slug),
    title: data.title as Book['title'],
    subtitle: data.subtitle as Book['subtitle'],
    author: data.author as Book['author'],
    category: String(data.category),
    categoryId: String(data.categoryId),
    collectionIds: (data.collectionIds as string[]) || [],
    editionLanguage: data.editionLanguage as Book['editionLanguage'],
    availableLanguages: (data.availableLanguages as Book['availableLanguages']) || ['en'],
    publishedYear: Number(data.publishedYear ?? 2025),
    pages: Number(data.pages ?? 300),
    publisher: data.publisher as Book['publisher'],
    dimensions: String(data.dimensions ?? '150 × 225 mm'),
    paperStock: data.paperStock as Book['paperStock'],
    rating: Number(data.rating ?? 4.8),
    reviewCount: Number(data.reviewCount ?? 0),
    featured: Boolean(data.featured),
    bestseller: Boolean(data.bestseller),
    newRelease: Boolean(data.newRelease),
    published: Boolean(data.published),
    price: Number(data.price ?? 0),
    stock: Number(data.stock ?? 0),
    isbn: String(data.isbn ?? ''),
    coverImage: typeof data.coverImage === 'string' && data.coverImage ? data.coverImage : undefined,
    coverStyle: data.coverStyle as Book['coverStyle'],
    editions: (data.editions as Book['editions']) || [],
    synopsis: data.synopsis as Book['synopsis'],
    editorialNote: data.editorialNote as Book['editorialNote'],
    excerptChapterTitle: data.excerptChapterTitle as Book['excerptChapterTitle'],
    excerpt: data.excerpt as Book['excerpt'],
    reviews: [],
  };
}

export async function fetchPublishedBooks(): Promise<Book[]> {
  try {
    const q = query(
      collection(db, 'books'),
      where('published', '==', true),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapBookDoc(d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'books');
  }
}

export async function fetchAllBooksAdmin(): Promise<Book[]> {
  try {
    const q = query(collection(db, 'books'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapBookDoc(d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'books');
  }
}

function buildBookFirestorePayload(book: Book, isNew: boolean): Record<string, unknown> {
  const base = stripUndefined({
    id: book.id,
    slug: book.slug,
    title: book.title,
    subtitle: book.subtitle,
    author: book.author,
    category: book.category,
    categoryId: book.categoryId,
    collectionIds: book.collectionIds.slice(0, 10),
    editionLanguage: book.editionLanguage,
    availableLanguages: book.availableLanguages.slice(0, 5),
    publishedYear: book.publishedYear,
    pages: book.pages,
    publisher: book.publisher,
    dimensions: book.dimensions,
    paperStock: book.paperStock,
    rating: book.rating,
    reviewCount: book.reviewCount,
    featured: book.featured,
    bestseller: book.bestseller ?? false,
    newRelease: book.newRelease ?? false,
    published: book.published,
    price: book.price,
    stock: book.stock,
    isbn: book.isbn,
    coverImage: book.coverImage || undefined,
    coverStyle: book.coverStyle,
    editions: book.editions.slice(0, 8),
    synopsis: book.synopsis,
    editorialNote: book.editorialNote,
    excerptChapterTitle: book.excerptChapterTitle,
    excerpt: book.excerpt,
    updatedAt: serverTimestamp(),
  });

  if (isNew) {
    base.createdAt = serverTimestamp();
  } else {
    delete base.id;
  }

  return base;
}

export async function saveBookAdmin(book: Book, isNew: boolean): Promise<void> {
  const ref = doc(db, 'books', book.id);
  try {
    if (isNew) {
      await setDoc(ref, buildBookFirestorePayload(book, true));
    } else {
      await updateDoc(ref, buildBookFirestorePayload(book, false));
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      `books/${book.id}`
    );
  }
}

export async function deleteBookAdmin(bookId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'books', bookId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `books/${bookId}`);
  }
}

// Admin-only catalog initializer: inserts all 6 categories + 20 realistic multilingual books
export async function seedFirestoreCatalog(): Promise<{ categories: number; books: number }> {
  let currentPath = 'categories';
  try {
    let categoriesAdded = 0;
    let booksAdded = 0;

    const existingCatsSnap = await getDocs(query(collection(db, 'categories'), limit(100)));
    const existingCatIds = new Set(existingCatsSnap.docs.map((d) => d.id));

    const missingCats = SEED_CATEGORIES.filter((cat) => !existingCatIds.has(cat.id));
    if (missingCats.length > 0) {
      const catBatch = writeBatch(db);
      for (const cat of missingCats) {
        catBatch.set(doc(db, 'categories', cat.id), {
          id: cat.id,
          slug: cat.slug,
          name: cat.name,
          description: cat.description,
          displayOrder: cat.displayOrder,
          published: cat.published,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await catBatch.commit();
      categoriesAdded = missingCats.length;
    }

    currentPath = 'books';
    const existingBooksSnap = await getDocs(query(collection(db, 'books'), limit(200)));
    const existingBookIds = new Set(existingBooksSnap.docs.map((d) => d.id));

    const missingBooks = BOOKS.filter((book) => !existingBookIds.has(book.id));
    const WAVE_SIZE = 5;
    for (let i = 0; i < missingBooks.length; i += WAVE_SIZE) {
      const wave = missingBooks.slice(i, i + WAVE_SIZE);
      await Promise.all(
        wave.map(async (book) => {
          currentPath = `books/${book.id}`;
          await setDoc(doc(db, 'books', book.id), buildBookFirestorePayload(book, true));
        })
      );
      booksAdded += wave.length;
    }

    return { categories: categoriesAdded, books: booksAdded };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, currentPath);
  }
}

// ============================================================================
// Carts & Favorites (Per-User Persistent Sync)
// ============================================================================

export async function fetchUserCart(
  uid: string
): Promise<{ items: CartItem[]; appliedPromo: string | null } | null> {
  try {
    const snap = await getDoc(doc(db, 'carts', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      items: Array.isArray(data.items) ? (data.items as CartItem[]) : [],
      appliedPromo: typeof data.appliedPromo === 'string' ? data.appliedPromo : null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `carts/${uid}`);
  }
}

export async function saveUserCart(
  uid: string,
  items: CartItem[],
  appliedPromo: string | null
): Promise<void> {
  try {
    const payload = stripUndefined({
      userId: uid,
      items: items.slice(0, 50),
      appliedPromo: appliedPromo || undefined,
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'carts', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `carts/${uid}`);
  }
}

export async function fetchUserFavorites(uid: string): Promise<string[] | null> {
  try {
    const snap = await getDoc(doc(db, 'favorites', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return Array.isArray(data.bookIds) ? (data.bookIds as string[]) : [];
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `favorites/${uid}`);
  }
}

export async function saveUserFavorites(uid: string, bookIds: string[]): Promise<void> {
  try {
    await setDoc(doc(db, 'favorites', uid), {
      userId: uid,
      bookIds: bookIds.slice(0, 100),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `favorites/${uid}`);
  }
}

// ============================================================================
// Orders & Payments (Atomic Batch Write)
// ============================================================================

function normalizePaymentStatus(raw: unknown): PaymentStatus {
  if (raw === 'pending' || raw === 'successful' || raw === 'failed' || raw === 'refunded') {
    return raw;
  }
  if (raw === 'simulated_paid') return 'successful';
  if (raw === 'pending_cod') return 'pending';
  return 'pending';
}

function mapOrderDoc(data: Record<string, unknown>): Order {
  return {
    id: String(data.id),
    orderNumber: String(data.orderNumber),
    userId: typeof data.userId === 'string' ? data.userId : undefined,
    status: (data.status as OrderStatus) || 'pending',
    paymentStatus: normalizePaymentStatus(data.paymentStatus),
    paymentId: typeof data.paymentId === 'string' ? data.paymentId : undefined,
    simulatedRef: typeof data.simulatedRef === 'string' ? data.simulatedRef : undefined,
    inventoryDeducted:
      typeof data.inventoryDeducted === 'boolean' ? data.inventoryDeducted : undefined,
    items: (data.items as Order['items']) || [],
    subtotal: Number(data.subtotal ?? 0),
    discount: Number(data.discount ?? 0),
    promoCode: typeof data.promoCode === 'string' ? data.promoCode : undefined,
    shippingCost: Number(data.shippingCost ?? 0),
    total: Number(data.total ?? 0),
    deliveryMethod: data.deliveryMethod as Order['deliveryMethod'],
    paymentMethod: data.paymentMethod as Order['paymentMethod'],
    shipping: data.shipping as Order['shipping'],
    estimatedDelivery: String(data.estimatedDelivery ?? ''),
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

export interface ClientStockUpdate {
  bookId: string;
  nextBookStock: number;
  nextEditions: Book['editions'];
}

export async function createOrderWithPayment(
  order: Order,
  orderItems: Array<{
    id: string;
    orderId: string;
    userId: string;
    bookId: string;
    slug: string;
    title: Book['title'];
    author: Book['author'];
    format: Book['editions'][number]['format'];
    isbn?: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
    coverImage?: string;
    coverStyle: Book['coverStyle'];
  }>,
  payment: PaymentRecord,
  stockUpdates: ClientStockUpdate[] = [],
  canUpdateBooksDirectly = false
): Promise<{ inventoryUpdated: boolean }> {
  const batch = writeBatch(db);
  const orderRef = doc(db, 'orders', order.id);
  const paymentRef = doc(db, 'payments', payment.id);

  const cleanShipping = stripUndefined({
    fullName: order.shipping.fullName,
    email: order.shipping.email,
    phone: order.shipping.phone,
    country: order.shipping.country,
    city: order.shipping.city,
    address: order.shipping.address,
    postalCode: order.shipping.postalCode,
    notes: order.shipping.notes?.trim() || undefined,
  });

  let inventoryUpdated = false;
  if (canUpdateBooksDirectly && payment.status === 'successful' && stockUpdates.length > 0) {
    for (const upd of stockUpdates) {
      const bookRef = doc(db, 'books', upd.bookId);
      const snap = await getDoc(bookRef).catch(() => null);
      if (snap && snap.exists()) {
        batch.update(bookRef, {
          stock: upd.nextBookStock,
          editions: upd.nextEditions,
          updatedAt: serverTimestamp(),
        });
        inventoryUpdated = true;
      }
    }
  }

  const orderPayload = stripUndefined({
    id: order.id,
    orderNumber: order.orderNumber,
    userId: order.userId,
    status: order.status,
    paymentStatus: order.paymentStatus,
    paymentId: order.paymentId || payment.id,
    simulatedRef: order.simulatedRef || payment.simulatedRef,
    inventoryDeducted: inventoryUpdated || Boolean(order.inventoryDeducted),
    items: order.items.slice(0, 50),
    subtotal: order.subtotal,
    discount: order.discount,
    promoCode: order.promoCode || undefined,
    shippingCost: order.shippingCost,
    total: order.total,
    deliveryMethod: order.deliveryMethod,
    paymentMethod: order.paymentMethod,
    shipping: cleanShipping,
    estimatedDelivery: order.estimatedDelivery,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const paymentPayload = stripUndefined({
    id: payment.id,
    orderId: payment.orderId,
    orderNumber: payment.orderNumber,
    userId: payment.userId,
    amount: payment.amount,
    currency: payment.currency,
    method: payment.method,
    status: payment.status,
    simulatedRef: payment.simulatedRef,
    failureReason: payment.failureReason || undefined,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(orderRef, orderPayload);
  batch.set(paymentRef, paymentPayload);

  for (const item of orderItems.slice(0, 50)) {
    const itemRef = doc(db, 'orders', order.id, 'items', item.id);
    batch.set(
      itemRef,
      stripUndefined({
        id: item.id,
        orderId: order.id,
        userId: item.userId,
        bookId: item.bookId,
        slug: item.slug,
        title: item.title,
        author: item.author,
        format: item.format,
        isbn: item.isbn || undefined,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        lineTotal: item.lineTotal,
        coverImage: item.coverImage || undefined,
        coverStyle: item.coverStyle,
        createdAt: serverTimestamp(),
      })
    );
  }

  try {
    await batch.commit();
    return { inventoryUpdated };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${order.id}`);
  }
}

export async function updateSimulatedPaymentClientSync(params: {
  orderId: string;
  paymentId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  failureReason?: string;
  stockUpdates?: ClientStockUpdate[];
  canUpdateBooksDirectly?: boolean;
}): Promise<{ inventoryUpdated: boolean }> {
  const batch = writeBatch(db);
  let inventoryUpdated = false;

  if (
    params.canUpdateBooksDirectly &&
    params.paymentStatus === 'successful' &&
    params.stockUpdates &&
    params.stockUpdates.length > 0
  ) {
    for (const upd of params.stockUpdates) {
      const bookRef = doc(db, 'books', upd.bookId);
      const snap = await getDoc(bookRef).catch(() => null);
      if (snap && snap.exists()) {
        batch.update(bookRef, {
          stock: upd.nextBookStock,
          editions: upd.nextEditions,
          updatedAt: serverTimestamp(),
        });
        inventoryUpdated = true;
      }
    }
  }

  batch.update(doc(db, 'orders', params.orderId), {
    status: params.status,
    paymentStatus: params.paymentStatus,
    inventoryDeducted: inventoryUpdated,
    updatedAt: serverTimestamp(),
  });

  const payRef = doc(db, 'payments', params.paymentId);
  const paySnap = await getDoc(payRef).catch(() => null);
  if (paySnap && paySnap.exists()) {
    batch.update(
      payRef,
      stripUndefined({
        status: params.paymentStatus,
        failureReason: params.failureReason ?? '',
        updatedAt: serverTimestamp(),
      })
    );
  }

  try {
    await batch.commit();
    return { inventoryUpdated };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${params.orderId}`);
  }
}

export async function fetchOrderPayment(
  orderId: string,
  paymentId?: string
): Promise<PaymentRecord | null> {
  const targetId = paymentId || `pay-${orderId}`;
  try {
    const snap = await getDoc(doc(db, 'payments', targetId));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      id: String(data.id ?? snap.id),
      orderId: String(data.orderId),
      orderNumber: String(data.orderNumber),
      userId: String(data.userId),
      amount: Number(data.amount ?? 0),
      currency: 'USD',
      method: data.method as PaymentRecord['method'],
      status: normalizePaymentStatus(data.status),
      simulatedRef: String(data.simulatedRef ?? ''),
      failureReason: typeof data.failureReason === 'string' && data.failureReason ? data.failureReason : undefined,
      createdAt: timestampToIso(data.createdAt),
      updatedAt: timestampToIso(data.updatedAt),
    };
  } catch {
    return null;
  }
}

export async function fetchUserOrderById(orderId: string): Promise<Order | null> {
  try {
    const snap = await getDoc(doc(db, 'orders', orderId));
    if (!snap.exists()) return null;
    return mapOrderDoc(snap.data() as Record<string, unknown>);
  } catch {
    return null;
  }
}

export async function fetchUserOrders(uid: string): Promise<Order[]> {
  try {
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapOrderDoc(d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function fetchAllOrdersAdmin(): Promise<Order[]> {
  try {
    const q = query(collection(db, 'orders'), limit(150));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapOrderDoc(d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function updateOrderStatusAdmin(
  orderId: string,
  status: OrderStatus,
  paymentStatus: PaymentStatus,
  estimatedDelivery?: string
): Promise<void> {
  const batch = writeBatch(db);
  const orderRef = doc(db, 'orders', orderId);

  const updates: Record<string, unknown> = {
    status,
    paymentStatus,
    updatedAt: serverTimestamp(),
  };
  if (estimatedDelivery) {
    updates.estimatedDelivery = estimatedDelivery;
  }
  batch.update(orderRef, updates);

  // Sync linked simulated payment status if payment doc exists (pay-{orderId})
  const paymentId = `pay-${orderId}`;
  try {
    const paySnap = await getDoc(doc(db, 'payments', paymentId));
    if (paySnap.exists()) {
      batch.update(doc(db, 'payments', paymentId), {
        status: paymentStatus,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

// ============================================================================
// Reviews
// ============================================================================

export async function fetchBookReviews(bookId: string): Promise<BookReview[]> {
  try {
    const q = query(
      collection(db, 'reviews'),
      where('bookId', '==', bookId),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id),
        bookId: String(data.bookId),
        userId: String(data.userId),
        author: String(data.authorName),
        location: String(data.location || 'Tashkent'),
        date: timestampToIso(data.createdAt).slice(0, 10),
        rating: Number(data.rating ?? 5),
        title: data.title as BookReview['title'],
        comment: data.comment as BookReview['comment'],
        verified: Boolean(data.verified),
      };
    });
  } catch {
    // Graceful fallback if composite index is still building or book is local-only
    return [];
  }
}

export async function createBookReviewInFirestore(
  review: Omit<BookReview, 'date'> & { bookId: string; userId: string }
): Promise<void> {
  try {
    await setDoc(doc(db, 'reviews', review.id), {
      id: review.id,
      bookId: review.bookId,
      userId: review.userId,
      authorName: review.author.slice(0, 120),
      location: (review.location || 'Tashkent').slice(0, 100),
      rating: Math.max(1, Math.min(5, Math.round(review.rating))),
      title: review.title,
      comment: review.comment,
      verified: review.verified,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reviews/${review.id}`);
  }
}

// ============================================================================
// Telegram Bot Account Linking (Cloud Firestore)
// ============================================================================

export async function createTelegramLinkCode(
  userId: string,
  email: string,
  locale: 'en' | 'ru' | 'uz'
): Promise<{ code: string; expiresAt: string }> {
  const bytes = new Uint8Array(12);
  window.crypto.getRandomValues(bytes);
  const code = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  const expiresDate = new Date(Date.now() + 15 * 60 * 1000);

  try {
    await setDoc(doc(db, 'telegramLinkCodes', code), {
      code,
      userId,
      email,
      locale,
      used: false,
      expiresAt: Timestamp.fromDate(expiresDate),
      createdAt: serverTimestamp(),
    });
    return { code, expiresAt: expiresDate.toISOString() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `telegramLinkCodes/${code}`);
  }
}

export async function unlinkTelegramAccount(
  userId: string,
  chatId?: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', userId), {
      telegramChatId: '',
      telegramUsername: '',
      updatedAt: serverTimestamp(),
    });
    if (chatId) {
      await deleteDoc(doc(db, 'telegramSessions', chatId)).catch(() => {
        // Session doc may already be removed
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
  }
}
