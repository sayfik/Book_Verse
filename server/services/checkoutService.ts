import crypto from 'crypto';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { BOOKS as CANONICAL_BOOKS, FREE_SHIPPING_THRESHOLD, PROMO_CODES } from '../../src/data/books.ts';
import type {
  Book,
  BookEditionOption,
  BookFormat,
  DeliveryMethod,
  LocalizedText,
  Order,
  OrderItemRecord,
  OrderStatus,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
  ShippingDetails,
  SimulatedPaymentOutcome,
} from '../../src/types/book.ts';
import { getFirebaseAdminFirestore, getFirebaseProjectMeta } from '../firebaseAdmin.ts';
import { logger } from '../utils/logger.ts';

export interface CheckoutLineInput {
  bookId: string;
  format: BookFormat;
  quantity: number;
}

export interface CheckoutRequestInput {
  userId: string;
  userEmail?: string;
  items: CheckoutLineInput[];
  shipping: ShippingDetails;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  promoCode?: string;
  simulatedOutcome?: SimulatedPaymentOutcome;
}

export interface StockUpdateInstruction {
  bookId: string;
  format: BookFormat;
  quantity: number;
  nextBookStock: number;
  nextEditions: BookEditionOption[];
}

export interface CheckoutExecutionResult {
  order: Order;
  orderItems: OrderItemRecord[];
  payment: PaymentRecord;
  persistedBy: 'admin-sdk' | 'client-sync';
  inventoryUpdated: boolean;
  stockUpdates: StockUpdateInstruction[];
}

export class CheckoutError extends Error {
  statusCode: number;
  code: string;
  details?: unknown;

  constructor(statusCode: number, code: string, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

const VALID_FORMATS = new Set<BookFormat>(['hardcover', 'paperback', 'collectors', 'ebook']);
const VALID_DELIVERY = new Set<DeliveryMethod>(['standard', 'express', 'pickup']);
const VALID_PAYMENT_METHODS = new Set<PaymentMethod>(['card', 'uzcard', 'cod']);
const VALID_OUTCOMES = new Set<SimulatedPaymentOutcome>(['successful', 'pending', 'failed']);
const ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function generateUniqueIds(): {
  orderId: string;
  orderNumber: string;
  paymentId: string;
  simulatedRef: string;
} {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(4).toString('hex');
  const orderId = `ord-${Date.now()}-${suffix}`;
  const orderCode = crypto.randomBytes(3).toString('hex').toUpperCase();
  const refCode = crypto.randomBytes(4).toString('hex').toUpperCase();
  return {
    orderId,
    orderNumber: `BV-${year}-${orderCode}`,
    paymentId: `pay-${orderId}`,
    simulatedRef: `SIM-${year}-${refCode}`,
  };
}

function computeEstimatedDelivery(deliveryMethod: DeliveryMethod, now: Date): string {
  const eta = new Date(now);
  eta.setDate(
    eta.getDate() + (deliveryMethod === 'pickup' ? 0 : deliveryMethod === 'express' ? 2 : 5)
  );
  return eta.toISOString().slice(0, 10);
}

function computeShippingCost(
  deliveryMethod: DeliveryMethod,
  subtotal: number,
  isFreeShippingByPromo: boolean
): number {
  if (deliveryMethod === 'pickup') return 0;
  if (isFreeShippingByPromo) return 0;
  if (deliveryMethod === 'express') return 16;
  return subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : 8;
}

function sanitizeShipping(raw: ShippingDetails, deliveryMethod: DeliveryMethod): ShippingDetails {
  const clean: ShippingDetails = {
    fullName: raw.fullName.trim().slice(0, 140),
    email: raw.email.trim().slice(0, 200),
    phone: raw.phone.trim().slice(0, 40),
    country: (deliveryMethod === 'pickup' ? 'Uzbekistan' : raw.country.trim()).slice(0, 100),
    city: (deliveryMethod === 'pickup' ? 'Tashkent' : raw.city.trim()).slice(0, 100),
    address: (
      deliveryMethod === 'pickup'
        ? raw.address.trim() || '42 Amir Temur Avenue, Yunusabad District, Tashkent'
        : raw.address.trim()
    ).slice(0, 240),
    postalCode: (deliveryMethod === 'pickup' ? raw.postalCode.trim() || '100084' : raw.postalCode.trim()).slice(0, 30),
  };
  if (raw.notes && raw.notes.trim()) {
    clean.notes = raw.notes.trim().slice(0, 500);
  }
  return clean;
}

function resolveSimulatedOutcome(
  paymentMethod: PaymentMethod,
  requested?: SimulatedPaymentOutcome
): SimulatedPaymentOutcome {
  if (requested && VALID_OUTCOMES.has(requested)) {
    return requested;
  }
  return paymentMethod === 'cod' ? 'pending' : 'successful';
}

function normalizeItems(items: CheckoutLineInput[]): CheckoutLineInput[] {
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    throw new CheckoutError(400, 'INVALID_ITEMS', 'Cart must contain between 1 and 50 items.');
  }

  const merged = new Map<string, CheckoutLineInput>();
  for (const raw of items) {
    if (!raw || typeof raw !== 'object') {
      throw new CheckoutError(400, 'INVALID_ITEM', 'Invalid item payload.');
    }
    const bookId = typeof raw.bookId === 'string' ? raw.bookId.trim() : '';
    const format = raw.format as BookFormat;
    const quantity = Number(raw.quantity);

    if (!ID_REGEX.test(bookId)) {
      throw new CheckoutError(400, 'INVALID_BOOK_ID', `Invalid bookId: ${bookId}`);
    }
    if (!VALID_FORMATS.has(format)) {
      throw new CheckoutError(400, 'INVALID_FORMAT', `Unsupported edition format: ${String(format)}`);
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      throw new CheckoutError(400, 'INVALID_QUANTITY', 'Item quantity must be an integer between 1 and 20.');
    }

    const key = `${bookId}::${format}`;
    const existing = merged.get(key);
    if (existing) {
      existing.quantity = Math.min(20, existing.quantity + quantity);
    } else {
      merged.set(key, { bookId, format, quantity });
    }
  }

  return Array.from(merged.values());
}

// ============================================================================
// Firestore REST Readers (for server-side authoritative price & stock reads
// when Admin SDK IAM credentials are not active in preview)
// ============================================================================

function parseFirestoreRestValue(val: unknown): unknown {
  if (!val || typeof val !== 'object') return undefined;
  const v = val as Record<string, unknown>;
  if (typeof v.stringValue === 'string') return v.stringValue;
  if (typeof v.booleanValue === 'boolean') return v.booleanValue;
  if (typeof v.integerValue === 'string') return Number(v.integerValue);
  if (typeof v.doubleValue === 'number') return v.doubleValue;
  if ('nullValue' in v) return undefined;
  if (v.arrayValue && typeof v.arrayValue === 'object') {
    const arr = (v.arrayValue as { values?: unknown[] }).values;
    return Array.isArray(arr) ? arr.map(parseFirestoreRestValue) : [];
  }
  if (v.mapValue && typeof v.mapValue === 'object') {
    const fields = (v.mapValue as { fields?: Record<string, unknown> }).fields ?? {};
    const out: Record<string, unknown> = {};
    for (const [k, fv] of Object.entries(fields)) {
      out[k] = parseFirestoreRestValue(fv);
    }
    return out;
  }
  return undefined;
}

async function fetchPublishedBookFromRest(bookId: string): Promise<Book | null> {
  try {
    const { projectId, firestoreDatabaseId } = getFirebaseProjectMeta();
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      projectId
    )}/databases/${encodeURIComponent(firestoreDatabaseId)}/documents/books/${encodeURIComponent(
      bookId
    )}`;

    const response = await fetch(url, {
      method: 'GET',
      signal: AbortSignal.timeout(8_000),
    });

    if (!response.ok) {
      return null;
    }

    const doc = (await response.json()) as { fields?: Record<string, unknown> };
    if (!doc.fields) return null;

    const parsed: Record<string, unknown> = {};
    for (const [key, fieldVal] of Object.entries(doc.fields)) {
      parsed[key] = parseFirestoreRestValue(fieldVal);
    }

    return parsed as unknown as Book;
  } catch (err) {
    logger.warn('checkout-service', 'Firestore REST book lookup failed', { bookId, error: err });
    return null;
  }
}

function getCanonicalSeedBook(bookId: string): Book | null {
  return CANONICAL_BOOKS.find((b) => b.id === bookId) ?? null;
}

function extractLocalized(raw: unknown): LocalizedText {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const en = typeof obj.en === 'string' && obj.en ? obj.en : 'BookVerse Edition';
  return {
    en,
    ru: typeof obj.ru === 'string' && obj.ru ? obj.ru : en,
    uz: typeof obj.uz === 'string' && obj.uz ? obj.uz : en,
  };
}

interface ValidatedLineComputation {
  bookId: string;
  book: Book;
  editionIndex: number;
  edition: BookEditionOption;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

function validateAndComputeStockDeltas(
  requestedItems: CheckoutLineInput[],
  booksById: Map<string, Book>,
  shouldDeductInventory: boolean
): {
  validatedLines: ValidatedLineComputation[];
  stockUpdates: StockUpdateInstruction[];
  subtotal: number;
} {
  // Group requested quantities per bookId so multiple formats of the same book
  // cannot bypass aggregate stock validation.
  const editionsByBook = new Map<string, BookEditionOption[]>();
  const aggregateBookDeduction = new Map<string, number>();
  const validatedLines: ValidatedLineComputation[] = [];

  for (const item of requestedItems) {
    const book = booksById.get(item.bookId);
    if (!book || book.published === false) {
      throw new CheckoutError(
        404,
        'BOOK_UNAVAILABLE',
        `Requested book "${item.bookId}" is unavailable or no longer published.`
      );
    }

    const currentEditions =
      editionsByBook.get(item.bookId) ??
      (Array.isArray(book.editions) ? book.editions.map((e) => ({ ...e })) : []);

    const editionIndex = currentEditions.findIndex((e) => e.format === item.format);
    if (editionIndex === -1) {
      throw new CheckoutError(
        400,
        'EDITION_UNAVAILABLE',
        `Format "${item.format}" is not available for "${extractLocalized(book.title).en}".`
      );
    }

    const edition = currentEditions[editionIndex];
    const availableStock = Number(edition.stockCount ?? 0);
    const isDigital = item.format === 'ebook';

    if (!edition.inStock || (!isDigital && availableStock < item.quantity)) {
      throw new CheckoutError(
        409,
        'INSUFFICIENT_STOCK',
        `Insufficient stock for "${extractLocalized(book.title).en}" (${item.format}). Available: ${availableStock}, requested: ${item.quantity}.`,
        { bookId: item.bookId, format: item.format, available: availableStock, requested: item.quantity }
      );
    }

    const unitPrice = Number(edition.price);
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new CheckoutError(500, 'INVALID_CATALOG_PRICE', 'Catalog price configuration error.');
    }

    const lineTotal = round2(unitPrice * item.quantity);
    validatedLines.push({
      bookId: item.bookId,
      book,
      editionIndex,
      edition: { ...edition },
      quantity: item.quantity,
      unitPrice,
      lineTotal,
    });

    if (shouldDeductInventory && !isDigital) {
      const nextCount = Math.max(0, availableStock - item.quantity);
      currentEditions[editionIndex] = {
        ...edition,
        stockCount: nextCount,
        inStock: nextCount > 0,
      };
      aggregateBookDeduction.set(
        item.bookId,
        (aggregateBookDeduction.get(item.bookId) ?? 0) + item.quantity
      );
    }

    editionsByBook.set(item.bookId, currentEditions);
  }

  const stockUpdates: StockUpdateInstruction[] = [];
  if (shouldDeductInventory) {
    for (const [bookId, deducted] of aggregateBookDeduction.entries()) {
      const book = booksById.get(bookId)!;
      const nextEditions = editionsByBook.get(bookId)!;
      const nextBookStock = Math.max(0, Number(book.stock ?? 0) - deducted);
      const firstLine = validatedLines.find((l) => l.bookId === bookId)!;
      stockUpdates.push({
        bookId,
        format: firstLine.edition.format,
        quantity: deducted,
        nextBookStock,
        nextEditions,
      });
    }
  }

  const subtotal = round2(validatedLines.reduce((sum, line) => sum + line.lineTotal, 0));
  return { validatedLines, stockUpdates, subtotal };
}

function buildOrderPayloadFromComputation(params: {
  userId: string;
  validatedLines: ValidatedLineComputation[];
  subtotal: number;
  shipping: ShippingDetails;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  promoCode?: string;
  paymentStatus: PaymentStatus;
  inventoryDeducted: boolean;
  now: Date;
}): { order: Order; orderItems: OrderItemRecord[]; payment: PaymentRecord } {
  const {
    userId,
    validatedLines,
    subtotal,
    shipping,
    deliveryMethod,
    paymentMethod,
    promoCode,
    paymentStatus,
    inventoryDeducted,
    now,
  } = params;

  const normalizedPromo = promoCode ? promoCode.trim().toUpperCase() : '';
  const validPromo = normalizedPromo && PROMO_CODES[normalizedPromo] ? PROMO_CODES[normalizedPromo] : null;
  const appliedPromo = validPromo ? normalizedPromo : undefined;

  const discount =
    validPromo && validPromo.type === 'percent'
      ? round2((subtotal * validPromo.value) / 100)
      : 0;
  const isFreeShippingByPromo = Boolean(validPromo && validPromo.type === 'freeship');
  const shippingCost = computeShippingCost(deliveryMethod, subtotal, isFreeShippingByPromo);
  const total = Math.max(0, round2(subtotal - discount + shippingCost));

  const { orderId, orderNumber, paymentId, simulatedRef } = generateUniqueIds();
  const isoNow = now.toISOString();
  const estimatedDelivery = computeEstimatedDelivery(deliveryMethod, now);

  const orderStatus: OrderStatus = paymentStatus === 'successful' ? 'confirmed' : 'pending';

  const orderItems: OrderItemRecord[] = validatedLines.map((line, idx) => {
    const title = extractLocalized(line.book.title);
    const author = extractLocalized(line.book.author);
    return {
      id: `item-${idx + 1}-${crypto.randomBytes(3).toString('hex')}`,
      orderId,
      userId,
      bookId: line.bookId,
      slug: String(line.book.slug ?? line.bookId),
      title,
      author,
      format: line.edition.format,
      isbn: line.edition.isbn || line.book.isbn || undefined,
      unitPrice: line.unitPrice,
      quantity: line.quantity,
      lineTotal: line.lineTotal,
      coverImage: line.book.coverImage || undefined,
      coverStyle: line.book.coverStyle,
      createdAt: isoNow,
    };
  });

  const order: Order = {
    id: orderId,
    orderNumber,
    userId,
    createdAt: isoNow,
    updatedAt: isoNow,
    status: orderStatus,
    paymentStatus,
    paymentId,
    simulatedRef,
    inventoryDeducted,
    items: orderItems.map((it) => ({
      bookId: it.bookId,
      slug: it.slug,
      title: it.title,
      author: it.author,
      format: it.format,
      isbn: it.isbn,
      unitPrice: it.unitPrice,
      quantity: it.quantity,
      lineTotal: it.lineTotal,
      coverImage: it.coverImage,
      coverStyle: it.coverStyle,
    })),
    subtotal,
    discount,
    promoCode: appliedPromo,
    shippingCost,
    total,
    deliveryMethod,
    paymentMethod,
    shipping,
    estimatedDelivery,
  };

  const payment: PaymentRecord = {
    id: paymentId,
    orderId,
    orderNumber,
    userId,
    amount: total,
    currency: 'USD',
    method: paymentMethod,
    status: paymentStatus,
    simulatedRef,
    failureReason:
      paymentStatus === 'failed'
        ? 'Simulated payment was declined by the demonstration gateway. No real charge was attempted.'
        : undefined,
    createdAt: isoNow,
    updatedAt: isoNow,
  };

  return { order, orderItems, payment };
}

function stripUndefinedDeep<T extends Record<string, unknown>>(obj: T): T {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result as T;
}

/**
 * Executes secure server-side checkout:
 * 1. Validates cart items, shipping details, delivery & payment methods (rejects any raw card data).
 * 2. Reads authoritative book prices and stock from Cloud Firestore (never trusts client prices/totals).
 * 3. Computes subtotal, promo discount, shipping, and total strictly server-side.
 * 4. Persists Order, OrderItems subcollection, Payment record, and atomically decrements inventory
 *    on successful simulated payment via Firebase Admin SDK transaction when configured.
 */
export async function processSecureCheckout(
  input: CheckoutRequestInput
): Promise<CheckoutExecutionResult> {
  if (!VALID_DELIVERY.has(input.deliveryMethod)) {
    throw new CheckoutError(400, 'INVALID_DELIVERY', 'Invalid delivery method.');
  }
  if (!VALID_PAYMENT_METHODS.has(input.paymentMethod)) {
    throw new CheckoutError(400, 'INVALID_PAYMENT_METHOD', 'Invalid simulated payment method.');
  }

  const normalizedItems = normalizeItems(input.items);
  const cleanShipping = sanitizeShipping(input.shipping, input.deliveryMethod);
  const paymentStatus: PaymentStatus = resolveSimulatedOutcome(
    input.paymentMethod,
    input.simulatedOutcome
  );
  const shouldDeductInventory = paymentStatus === 'successful';
  const now = new Date();

  const db = getFirebaseAdminFirestore();

  // Path A: Full Firebase Admin SDK Transaction (Railway / user-owned project with IAM)
  if (db) {
    const uniqueBookIds = Array.from(new Set(normalizedItems.map((i) => i.bookId)));

    const txResult = await db.runTransaction(async (tx) => {
      const bookRefs = uniqueBookIds.map((id) => db.collection('books').doc(id));
      const bookSnaps = await Promise.all(bookRefs.map((ref) => tx.get(ref)));

      const booksById = new Map<string, Book>();
      const existsInFirestore = new Set<string>();
      for (let i = 0; i < uniqueBookIds.length; i++) {
        const id = uniqueBookIds[i];
        const snap = bookSnaps[i];
        if (snap.exists) {
          booksById.set(id, snap.data() as Book);
          existsInFirestore.add(id);
        } else {
          const seedBook = getCanonicalSeedBook(id);
          if (seedBook) {
            booksById.set(id, seedBook);
          }
        }
      }

      const { validatedLines, stockUpdates, subtotal } = validateAndComputeStockDeltas(
        normalizedItems,
        booksById,
        shouldDeductInventory
      );

      const { order, orderItems, payment } = buildOrderPayloadFromComputation({
        userId: input.userId,
        validatedLines,
        subtotal,
        shipping: cleanShipping,
        deliveryMethod: input.deliveryMethod,
        paymentMethod: input.paymentMethod,
        promoCode: input.promoCode,
        paymentStatus,
        inventoryDeducted: shouldDeductInventory && stockUpdates.length > 0,
        now,
      });

      const orderRef = db.collection('orders').doc(order.id);
      const paymentRef = db.collection('payments').doc(payment.id);

      tx.set(
        orderRef,
        stripUndefinedDeep({
          ...order,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        })
      );

      for (const itemRecord of orderItems) {
        const itemRef = orderRef.collection('items').doc(itemRecord.id);
        tx.set(
          itemRef,
          stripUndefinedDeep({
            ...itemRecord,
            createdAt: FieldValue.serverTimestamp(),
          })
        );
      }

      tx.set(
        paymentRef,
        stripUndefinedDeep({
          ...payment,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        })
      );

      // Update inventory safely ONLY after successful simulated payment
      let inventoryUpdated = false;
      if (shouldDeductInventory) {
        for (const update of stockUpdates) {
          if (existsInFirestore.has(update.bookId)) {
            tx.update(db.collection('books').doc(update.bookId), {
              stock: update.nextBookStock,
              editions: update.nextEditions,
              updatedAt: FieldValue.serverTimestamp(),
            });
            inventoryUpdated = true;
          }
        }
      }

      // Clear persisted cart unless payment failed (so customer can retry easily)
      if (paymentStatus !== 'failed') {
        tx.set(db.collection('carts').doc(input.userId), {
          userId: input.userId,
          items: [],
          updatedAt: FieldValue.serverTimestamp(),
        });
      }

      return {
        order,
        orderItems,
        payment,
        inventoryUpdated,
        stockUpdates,
      };
    });

    logger.info('checkout-service', 'Order created via Firebase Admin SDK transaction', {
      orderId: txResult.order.id,
      orderNumber: txResult.order.orderNumber,
      userId: input.userId,
      paymentStatus: txResult.payment.status,
      total: txResult.order.total,
      inventoryUpdated: txResult.inventoryUpdated,
    });

    return {
      ...txResult,
      persistedBy: 'admin-sdk',
    };
  }

  // Path B: Server-side authoritative validation using live Cloud Firestore REST catalog
  // (for AI Studio Starter Tier preview without Admin IAM credentials)
  const uniqueBookIds = Array.from(new Set(normalizedItems.map((i) => i.bookId)));
  const booksById = new Map<string, Book>();

  await Promise.all(
    uniqueBookIds.map(async (bookId) => {
      const liveBook = await fetchPublishedBookFromRest(bookId);
      if (liveBook) {
        booksById.set(bookId, liveBook);
      } else {
        const seedBook = getCanonicalSeedBook(bookId);
        if (seedBook) {
          booksById.set(bookId, seedBook);
        }
      }
    })
  );

  const { validatedLines, stockUpdates, subtotal } = validateAndComputeStockDeltas(
    normalizedItems,
    booksById,
    shouldDeductInventory
  );

  const { order, orderItems, payment } = buildOrderPayloadFromComputation({
    userId: input.userId,
    validatedLines,
    subtotal,
    shipping: cleanShipping,
    deliveryMethod: input.deliveryMethod,
    paymentMethod: input.paymentMethod,
    promoCode: input.promoCode,
    paymentStatus,
    inventoryDeducted: false,
    now,
  });

  logger.info('checkout-service', 'Order validated server-side for authenticated client Firestore batch commit', {
    orderId: order.id,
    orderNumber: order.orderNumber,
    userId: input.userId,
    paymentStatus: payment.status,
    total: order.total,
  });

  return {
    order,
    orderItems,
    payment,
    persistedBy: 'client-sync',
    inventoryUpdated: false,
    stockUpdates,
  };
}

/**
 * Retries or settles a pending/failed simulated payment on the server.
 * Safely deducts inventory inside a Firestore transaction when transitioning to `successful`.
 */
export async function processSimulatedPaymentTransition(params: {
  orderId: string;
  requesterUid: string;
  isAdmin: boolean;
  outcome: SimulatedPaymentOutcome;
  itemsForValidation?: CheckoutLineInput[];
}): Promise<{
  orderId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  failureReason?: string;
  inventoryUpdated: boolean;
  persistedBy: 'admin-sdk' | 'client-sync';
  stockUpdates: StockUpdateInstruction[];
}> {
  if (!ID_REGEX.test(params.orderId)) {
    throw new CheckoutError(400, 'INVALID_ORDER_ID', 'Invalid orderId.');
  }
  if (!VALID_OUTCOMES.has(params.outcome)) {
    throw new CheckoutError(400, 'INVALID_OUTCOME', 'Simulated payment status must be pending, successful, or failed.');
  }

  const db = getFirebaseAdminFirestore();
  const nextOrderStatus: OrderStatus = params.outcome === 'successful' ? 'confirmed' : 'pending';
  const failureReason =
    params.outcome === 'failed'
      ? 'Simulated payment was declined by the demonstration gateway. No real charge was attempted.'
      : undefined;

  if (db) {
    const result = await db.runTransaction(async (tx) => {
      const orderRef = db.collection('orders').doc(params.orderId);
      const orderSnap = await tx.get(orderRef);
      if (!orderSnap.exists) {
        throw new CheckoutError(404, 'ORDER_NOT_FOUND', 'Order not found.');
      }

      const orderData = orderSnap.data()!;
      if (!params.isAdmin && String(orderData.userId) !== params.requesterUid) {
        throw new CheckoutError(403, 'FORBIDDEN', 'You can only manage payments for your own orders.');
      }
      if (['delivered', 'cancelled', 'shipped'].includes(String(orderData.status))) {
        throw new CheckoutError(409, 'ORDER_TERMINAL', 'Order can no longer be modified.');
      }
      if (orderData.paymentStatus === 'successful') {
        throw new CheckoutError(409, 'ALREADY_PAID', 'Simulated payment is already marked successful.');
      }

      const rawItems = Array.isArray(orderData.items)
        ? (orderData.items as Array<{ bookId: string; format: BookFormat; quantity: number }>)
        : [];
      const lineInputs: CheckoutLineInput[] = rawItems.map((it) => ({
        bookId: String(it.bookId),
        format: it.format,
        quantity: Number(it.quantity),
      }));

      let inventoryUpdated = false;
      let stockUpdates: StockUpdateInstruction[] = [];

      if (params.outcome === 'successful' && orderData.inventoryDeducted !== true) {
        const uniqueBookIds = Array.from(new Set(lineInputs.map((i) => i.bookId)));
        const bookSnaps = await Promise.all(
          uniqueBookIds.map((id) => tx.get(db.collection('books').doc(id)))
        );
        const booksById = new Map<string, Book>();
        const existsInFirestore = new Set<string>();
        for (let i = 0; i < uniqueBookIds.length; i++) {
          if (bookSnaps[i].exists) {
            booksById.set(uniqueBookIds[i], bookSnaps[i].data() as Book);
            existsInFirestore.add(uniqueBookIds[i]);
          } else {
            const seedBook = getCanonicalSeedBook(uniqueBookIds[i]);
            if (seedBook) booksById.set(uniqueBookIds[i], seedBook);
          }
        }

        const computed = validateAndComputeStockDeltas(lineInputs, booksById, true);
        stockUpdates = computed.stockUpdates;

        for (const update of stockUpdates) {
          if (existsInFirestore.has(update.bookId)) {
            tx.update(db.collection('books').doc(update.bookId), {
              stock: update.nextBookStock,
              editions: update.nextEditions,
              updatedAt: FieldValue.serverTimestamp(),
            });
            inventoryUpdated = true;
          }
        }
      }

      tx.update(orderRef, {
        status: nextOrderStatus,
        paymentStatus: params.outcome,
        inventoryDeducted: inventoryUpdated || orderData.inventoryDeducted === true,
        updatedAt: FieldValue.serverTimestamp(),
      });

      const paymentId = String(orderData.paymentId || `pay-${params.orderId}`);
      const paymentRef = db.collection('payments').doc(paymentId);
      const paySnap = await tx.get(paymentRef);
      if (paySnap.exists) {
        tx.update(
          paymentRef,
          stripUndefinedDeep({
            status: params.outcome,
            failureReason: failureReason ?? '',
            updatedAt: FieldValue.serverTimestamp(),
          })
        );
      }

      if (params.outcome !== 'failed') {
        tx.set(db.collection('carts').doc(String(orderData.userId)), {
          userId: String(orderData.userId),
          items: [],
          updatedAt: FieldValue.serverTimestamp(),
        });
      }

      return { inventoryUpdated, stockUpdates };
    });

    return {
      orderId: params.orderId,
      status: nextOrderStatus,
      paymentStatus: params.outcome,
      failureReason,
      inventoryUpdated: result.inventoryUpdated,
      persistedBy: 'admin-sdk',
      stockUpdates: result.stockUpdates,
    };
  }

  // Preview fallback: validate live stock server-side before allowing client Firestore transition
  let stockUpdates: StockUpdateInstruction[] = [];
  if (params.outcome === 'successful' && Array.isArray(params.itemsForValidation) && params.itemsForValidation.length > 0) {
    const normalized = normalizeItems(params.itemsForValidation);
    const uniqueBookIds = Array.from(new Set(normalized.map((i) => i.bookId)));
    const booksById = new Map<string, Book>();
    await Promise.all(
      uniqueBookIds.map(async (bookId) => {
        const liveBook = await fetchPublishedBookFromRest(bookId);
        if (liveBook) booksById.set(bookId, liveBook);
        else {
          const seedBook = getCanonicalSeedBook(bookId);
          if (seedBook) booksById.set(bookId, seedBook);
        }
      })
    );
    stockUpdates = validateAndComputeStockDeltas(normalized, booksById, true).stockUpdates;
  }

  return {
    orderId: params.orderId,
    status: nextOrderStatus,
    paymentStatus: params.outcome,
    failureReason,
    inventoryUpdated: false,
    persistedBy: 'client-sync',
    stockUpdates,
  };
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

export async function getUserOrdersFromAdminSdk(
  userId: string
): Promise<{ persistedBy: 'admin-sdk'; orders: Order[] } | { persistedBy: 'client-sync' }> {
  const db = getFirebaseAdminFirestore();
  if (!db) {
    return { persistedBy: 'client-sync' };
  }

  const snap = await db.collection('orders').where('userId', '==', userId).limit(50).get();
  const orders: Order[] = snap.docs
    .map((d) => {
      const data = d.data();
      return {
        ...(data as unknown as Order),
        id: String(data.id ?? d.id),
        createdAt: timestampToIso(data.createdAt),
        updatedAt: timestampToIso(data.updatedAt),
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return { persistedBy: 'admin-sdk', orders };
}

export async function getOrderDetailFromAdminSdk(
  orderId: string,
  requesterUid: string,
  isAdmin: boolean
): Promise<
  | {
      persistedBy: 'admin-sdk';
      order: Order;
      orderItems: OrderItemRecord[];
      payment: PaymentRecord | null;
    }
  | { persistedBy: 'client-sync' }
> {
  if (!ID_REGEX.test(orderId)) {
    throw new CheckoutError(400, 'INVALID_ORDER_ID', 'Invalid orderId.');
  }

  const db = getFirebaseAdminFirestore();
  if (!db) {
    return { persistedBy: 'client-sync' };
  }

  const orderRef = db.collection('orders').doc(orderId);
  const orderSnap = await orderRef.get();
  if (!orderSnap.exists) {
    throw new CheckoutError(404, 'ORDER_NOT_FOUND', 'Order not found.');
  }

  const data = orderSnap.data()!;
  if (!isAdmin && String(data.userId) !== requesterUid) {
    throw new CheckoutError(403, 'FORBIDDEN', 'You can only access your own orders.');
  }

  const [itemsSnap, paymentSnap] = await Promise.all([
    orderRef.collection('items').limit(50).get(),
    db
      .collection('payments')
      .doc(String(data.paymentId || `pay-${orderId}`))
      .get(),
  ]);

  const order: Order = {
    ...(data as unknown as Order),
    id: String(data.id ?? orderSnap.id),
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
  };

  const orderItems: OrderItemRecord[] = itemsSnap.docs.map((d) => {
    const it = d.data();
    return {
      ...(it as unknown as OrderItemRecord),
      id: String(it.id ?? d.id),
      createdAt: timestampToIso(it.createdAt),
    };
  });

  const payment: PaymentRecord | null = paymentSnap.exists
    ? {
        ...(paymentSnap.data() as unknown as PaymentRecord),
        id: String(paymentSnap.data()?.id ?? paymentSnap.id),
        createdAt: timestampToIso(paymentSnap.data()?.createdAt),
        updatedAt: timestampToIso(paymentSnap.data()?.updatedAt),
      }
    : null;

  return {
    persistedBy: 'admin-sdk',
    order,
    orderItems,
    payment,
  };
}
