import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { getFirebaseAdminFirestore, getFirebaseProjectMeta } from '../firebaseAdmin.ts';
import { logger } from '../utils/logger.ts';

export type BotLocale = 'en' | 'ru' | 'uz';

export interface CatalogSummaryItem {
  id: string;
  slug: string;
  title: { en: string; ru: string; uz: string };
  author: { en: string; ru: string; uz: string };
  price: number;
  stock: number;
  category: string;
}

export interface TelegramSessionRecord {
  chatId: string;
  userId: string;
  email: string;
  username?: string;
  locale: BotLocale;
}

export interface LinkedOrderSummary {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  total: number;
  itemCount: number;
  estimatedDelivery: string;
  createdAt: string;
}

// Bounded in-memory deduplication cache (fast path + fallback when Admin Firestore is inactive)
const MAX_MEMORY_UPDATES = 5000;
const processedUpdateIds = new Set<number>();

function rememberUpdateIdInMemory(updateId: number): boolean {
  if (processedUpdateIds.has(updateId)) {
    return false;
  }
  if (processedUpdateIds.size >= MAX_MEMORY_UPDATES) {
    const oldest = processedUpdateIds.values().next().value;
    if (typeof oldest === 'number') {
      processedUpdateIds.delete(oldest);
    }
  }
  processedUpdateIds.add(updateId);
  return true;
}

/**
 * Prevents duplicate Telegram webhook processing using both fast memory lookup
 * and an atomic Cloud Firestore `create()` on `/telegramUpdates/{updateId}`.
 */
export async function claimWebhookUpdate(
  updateId: number,
  meta: { chatId?: string; command?: string }
): Promise<boolean> {
  if (!rememberUpdateIdInMemory(updateId)) {
    return false;
  }

  const db = getFirebaseAdminFirestore();
  if (!db) {
    return true;
  }

  try {
    await db
      .collection('telegramUpdates')
      .doc(String(updateId))
      .create({
        updateId,
        chatId: meta.chatId ?? '',
        command: (meta.command ?? '').slice(0, 64),
        processedAt: FieldValue.serverTimestamp(),
      });
    return true;
  } catch (err: unknown) {
    const code = (err as { code?: number | string })?.code;
    if (code === 6 || code === 'already-exists' || String(err).includes('ALREADY_EXISTS')) {
      logger.info('telegram-store', 'Duplicate Telegram update_id blocked via Firestore', {
        updateId,
      });
      return false;
    }
    logger.error('telegram-store', 'Failed to persist telegramUpdates deduplication record', {
      updateId,
      error: err,
    });
    // Allow processing after in-memory check succeeded to avoid dropping legitimate messages
    return true;
  }
}

function extractLocalized(
  raw: unknown
): { en: string; ru: string; uz: string } {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const en = typeof obj.en === 'string' ? obj.en : '';
  const ru = typeof obj.ru === 'string' ? obj.ru : en;
  const uz = typeof obj.uz === 'string' ? obj.uz : en;
  return { en, ru, uz };
}

function readRestString(field: unknown): string {
  const f = field as { stringValue?: string } | undefined;
  return typeof f?.stringValue === 'string' ? f.stringValue : '';
}

function readRestNumber(field: unknown): number {
  const f = field as { integerValue?: string; doubleValue?: number } | undefined;
  if (typeof f?.doubleValue === 'number') return f.doubleValue;
  if (typeof f?.integerValue === 'string') return Number(f.integerValue);
  return 0;
}

function readRestLocalized(field: unknown): { en: string; ru: string; uz: string } {
  const fields = (field as { mapValue?: { fields?: Record<string, unknown> } } | undefined)
    ?.mapValue?.fields;
  const en = readRestString(fields?.en);
  return {
    en,
    ru: readRestString(fields?.ru) || en,
    uz: readRestString(fields?.uz) || en,
  };
}

/**
 * Queries published books from Cloud Firestore via Firebase Admin SDK,
 * with a public Firestore REST query fallback when running without IAM credentials.
 */
export async function getPublishedCatalogBooks(limitCount = 8): Promise<CatalogSummaryItem[]> {
  const db = getFirebaseAdminFirestore();

  if (db) {
    try {
      const snap = await db
        .collection('books')
        .where('published', '==', true)
        .limit(limitCount)
        .get();

      return snap.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: String(data.id ?? docSnap.id),
          slug: String(data.slug ?? ''),
          title: extractLocalized(data.title),
          author: extractLocalized(data.author),
          price: Number(data.price ?? 0),
          stock: Number(data.stock ?? 0),
          category: String(data.category ?? ''),
        };
      });
    } catch (err) {
      logger.error('telegram-store', 'Admin Firestore catalog query failed', { error: err });
    }
  }

  // Fallback: query public published books via Firestore REST API (enforced by firestore.rules)
  try {
    const { projectId, firestoreDatabaseId } = getFirebaseProjectMeta();
    const restUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      projectId
    )}/databases/${encodeURIComponent(firestoreDatabaseId)}/documents:runQuery`;

    const response = await fetch(restUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'books' }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'published' },
              op: 'EQUAL',
              value: { booleanValue: true },
            },
          },
          limit: limitCount,
        },
      }),
      signal: AbortSignal.timeout(8_000),
    });

    if (!response.ok) return [];
    const rows = (await response.json()) as Array<{
      document?: { name?: string; fields?: Record<string, unknown> };
    }>;

    const books: CatalogSummaryItem[] = [];
    for (const row of rows) {
      const fields = row.document?.fields;
      if (!fields) continue;
      books.push({
        id: readRestString(fields.id),
        slug: readRestString(fields.slug),
        title: readRestLocalized(fields.title),
        author: readRestLocalized(fields.author),
        price: readRestNumber(fields.price),
        stock: readRestNumber(fields.stock),
        category: readRestString(fields.category),
      });
    }
    return books;
  } catch (err) {
    logger.warn('telegram-store', 'Public Firestore REST catalog query failed', { error: err });
    return [];
  }
}

/**
 * Redeems a short-lived single-use `/telegramLinkCodes/{code}` document in Cloud Firestore
 * and atomically binds `/telegramSessions/{chatId}` and `/users/{uid}.telegramChatId`.
 */
export async function redeemLinkCodeAndBindSession(
  code: string,
  chatId: string,
  username?: string
): Promise<{ ok: true; session: TelegramSessionRecord } | { ok: false; reason: string }> {
  const db = getFirebaseAdminFirestore();
  if (!db) {
    return {
      ok: false,
      reason: 'Firebase Admin SDK Firestore credentials are not configured on this server yet.',
    };
  }

  const sanitizedCode = code.trim();
  if (!/^[a-zA-Z0-9_-]{16,64}$/.test(sanitizedCode)) {
    return { ok: false, reason: 'Invalid link code format.' };
  }

  try {
    const codeRef = db.collection('telegramLinkCodes').doc(sanitizedCode);
    const sessionRef = db.collection('telegramSessions').doc(chatId);

    const session = await db.runTransaction(async (tx) => {
      const codeSnap = await tx.get(codeRef);
      if (!codeSnap.exists) {
        throw new Error('Link code not found or already expired.');
      }
      const data = codeSnap.data()!;
      if (data.used === true) {
        throw new Error('Link code has already been used.');
      }

      const expiresAt = data.expiresAt instanceof Timestamp ? data.expiresAt.toDate() : null;
      if (expiresAt && expiresAt.getTime() < Date.now()) {
        throw new Error('Link code has expired. Generate a fresh code in your BookVerse Profile.');
      }

      const userId = String(data.userId);
      const email = String(data.email ?? '');
      const locale = (['en', 'ru', 'uz'].includes(String(data.locale))
        ? String(data.locale)
        : 'en') as BotLocale;

      const userRef = db.collection('users').doc(userId);
      const userSnap = await tx.get(userRef);

      tx.update(codeRef, { used: true });
      tx.set(sessionRef, {
        chatId,
        userId,
        email,
        username: username ? username.slice(0, 80) : '',
        locale,
        linkedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });

      if (userSnap.exists) {
        tx.update(userRef, {
          telegramChatId: chatId,
          telegramUsername: username ? username.slice(0, 80) : '',
          updatedAt: FieldValue.serverTimestamp(),
        });
      }

      return {
        chatId,
        userId,
        email,
        username,
        locale,
      };
    });

    logger.info('telegram-store', 'Linked Telegram chat to BookVerse Firebase user', {
      chatId,
      userId: session.userId,
    });
    return { ok: true, session };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to link account.';
    logger.warn('telegram-store', 'Failed to redeem Telegram link code', {
      chatId,
      reason: message,
    });
    return { ok: false, reason: message };
  }
}

export async function getLinkedSessionByChatId(
  chatId: string
): Promise<TelegramSessionRecord | null> {
  const db = getFirebaseAdminFirestore();
  if (!db) return null;

  try {
    const snap = await db.collection('telegramSessions').doc(chatId).get();
    if (!snap.exists) return null;
    const data = snap.data()!;
    return {
      chatId: String(data.chatId ?? chatId),
      userId: String(data.userId),
      email: String(data.email ?? ''),
      username: typeof data.username === 'string' ? data.username : undefined,
      locale: (['en', 'ru', 'uz'].includes(String(data.locale))
        ? String(data.locale)
        : 'en') as BotLocale,
    };
  } catch (err) {
    logger.error('telegram-store', 'Failed to load telegramSessions record', {
      chatId,
      error: err,
    });
    return null;
  }
}

export async function getLinkedChatIdForUser(
  userId: string
): Promise<{ chatId: string; locale: BotLocale } | null> {
  const db = getFirebaseAdminFirestore();
  if (!db) return null;

  try {
    const sessionsSnap = await db
      .collection('telegramSessions')
      .where('userId', '==', userId)
      .limit(1)
      .get();

    if (!sessionsSnap.empty) {
      const data = sessionsSnap.docs[0].data();
      const chatId = String(data.chatId ?? sessionsSnap.docs[0].id);
      const locale = (['en', 'ru', 'uz'].includes(String(data.locale))
        ? String(data.locale)
        : 'en') as BotLocale;
      return { chatId, locale };
    }

    const userSnap = await db.collection('users').doc(userId).get();
    if (userSnap.exists) {
      const chatId = userSnap.data()?.telegramChatId;
      if (typeof chatId === 'string' && chatId.trim()) {
        return { chatId: chatId.trim(), locale: 'en' };
      }
    }
    return null;
  } catch (err) {
    logger.error('telegram-store', 'Failed to resolve linked Telegram chatId for user', {
      userId,
      error: err,
    });
    return null;
  }
}

export async function getOrdersForLinkedUser(
  userId: string,
  limitCount = 5
): Promise<LinkedOrderSummary[]> {
  const db = getFirebaseAdminFirestore();
  if (!db) return [];

  try {
    const snap = await db
      .collection('orders')
      .where('userId', '==', userId)
      .limit(20)
      .get();

    const orders = snap.docs.map((d) => {
      const data = d.data();
      const createdAt =
        data.createdAt instanceof Timestamp
          ? data.createdAt.toDate().toISOString()
          : typeof data.createdAt === 'string'
          ? data.createdAt
          : '';
      const items = Array.isArray(data.items)
        ? (data.items as Array<{ quantity?: number }>)
        : [];
      const itemCount = items.reduce((sum, i) => sum + Number(i.quantity ?? 1), 0);

      return {
        id: String(data.id ?? d.id),
        orderNumber: String(data.orderNumber ?? d.id),
        status: String(data.status ?? 'confirmed'),
        paymentStatus: String(data.paymentStatus ?? 'simulated_paid'),
        total: Number(data.total ?? 0),
        itemCount,
        estimatedDelivery: String(data.estimatedDelivery ?? ''),
        createdAt,
      };
    });

    return orders
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limitCount);
  } catch (err) {
    logger.error('telegram-store', 'Failed to query user orders for Telegram /orders', {
      userId,
      error: err,
    });
    return [];
  }
}
