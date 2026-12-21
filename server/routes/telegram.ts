import { Router } from 'express';
import { isAdminFirestoreConfigured } from '../firebaseAdmin.ts';
import { requireAdmin, requireAuth } from '../middleware/auth.ts';
import { validateBody } from '../middleware/validation.ts';
import {
  getPublicAppUrl,
  getTelegramBotToken,
  getTelegramBotUsername,
  getTelegramStartupSyncState,
  getTelegramWebhookSecret,
  verifyTelegramWebhookSecret,
} from '../services/telegramApi.ts';
import {
  handleTelegramUpdate,
  sendOrderCreatedNotification,
  sendOrderStatusChangeNotification,
  type TelegramUpdatePayload,
} from '../services/telegramBot.ts';
import { claimWebhookUpdate } from '../services/telegramStore.ts';
import { logger } from '../utils/logger.ts';

const VALID_ORDER_STATUSES = new Set([
  'pending',
  'confirmed',
  'preparing',
  'shipped',
  'delivered',
  'cancelled',
]);
const VALID_PAYMENT_STATUSES = new Set(['pending', 'successful', 'failed', 'refunded']);

export const telegramRouter = Router();

// Safe public status endpoint (never returns secrets)
telegramRouter.get('/status', (_req, res) => {
  res.json({
    botConfigured: Boolean(getTelegramBotToken()),
    webhookSecretConfigured: Boolean(getTelegramWebhookSecret()),
    firestoreAdminConfigured: isAdminFirestoreConfigured(),
    botUsername: getTelegramBotUsername(),
    appUrl: getPublicAppUrl(),
    startupSync: getTelegramStartupSyncState(),
  });
});

// POST /api/telegram/webhook — Telegram Bot API Webhook
telegramRouter.post('/webhook', async (req, res) => {
  const configuredSecret = getTelegramWebhookSecret();
  if (!configuredSecret) {
    logger.warn('telegram-webhook', 'Rejected webhook request because TELEGRAM_WEBHOOK_SECRET is unset');
    res.status(503).json({
      ok: false,
      error: 'Telegram webhook secret is not configured on this server.',
    });
    return;
  }

  const headerSecret = req.headers['x-telegram-bot-api-secret-token'];
  const provided = typeof headerSecret === 'string' ? headerSecret : undefined;

  if (!verifyTelegramWebhookSecret(provided, configuredSecret)) {
    logger.warn('telegram-webhook', 'Rejected webhook request with invalid secret token');
    res.status(401).json({ ok: false, error: 'Invalid Telegram webhook secret.' });
    return;
  }

  const update = req.body as TelegramUpdatePayload;
  const updateId = update?.update_id;

  if (typeof updateId !== 'number' || !Number.isInteger(updateId) || updateId <= 0) {
    res.status(400).json({ ok: false, error: 'Invalid Telegram update payload.' });
    return;
  }

  const chatId =
    typeof update.message?.chat?.id === 'number' ? String(update.message.chat.id) : undefined;
  const rawCommand = (update.message?.text ?? '').trim().split(/\s+/)[0] ?? '';

  // Deduplicate webhook update_id via memory + Cloud Firestore transaction
  const claimed = await claimWebhookUpdate(updateId, { chatId, command: rawCommand });
  if (!claimed) {
    res.json({ ok: true, duplicate: true });
    return;
  }

  try {
    const result = await handleTelegramUpdate(update);
    logger.info('telegram-webhook', 'Processed Telegram update', {
      updateId,
      chatId,
      command: result.command,
      replied: result.replied,
    });
    res.json({ ok: true, command: result.command });
  } catch (err) {
    logger.error('telegram-webhook', 'Unhandled error while processing Telegram update', {
      updateId,
      chatId,
      error: err,
    });
    // Return 200 to Telegram so transient formatting/downstream errors do not trigger infinite retry loops
    res.json({ ok: true, handledWithError: true });
  }
});

// POST /api/telegram/notify-order — Dispatches notification on new simulated order
telegramRouter.post(
  '/notify-order',
  requireAuth,
  validateBody((body) => {
    const errors: string[] = [];
    if (
      typeof body.orderNumber !== 'string' ||
      body.orderNumber.length < 4 ||
      body.orderNumber.length > 40
    ) {
      errors.push('Invalid orderNumber.');
    }
    if (typeof body.total !== 'number' || Number.isNaN(body.total) || body.total < 0) {
      errors.push('Invalid order total.');
    }
    if (typeof body.itemCount !== 'number' || !Number.isInteger(body.itemCount) || body.itemCount < 1) {
      errors.push('Invalid itemCount.');
    }
    return { valid: errors.length === 0, errors };
  }),
  async (req, res) => {
    const { orderNumber, total, itemCount, customerChatId } = req.body as {
      orderNumber: string;
      total: number;
      itemCount: number;
      customerChatId?: string;
    };

    const result = await sendOrderCreatedNotification({
      orderNumber,
      total,
      itemCount,
      userId: req.user?.uid,
      customerEmail: req.user?.email,
      customerChatId:
        typeof customerChatId === 'string' && /^\d{1,30}$/.test(customerChatId)
          ? customerChatId
          : undefined,
    });

    res.json({ delivered: result.customerDelivered || result.adminDelivered, ...result });
  }
);

// POST /api/telegram/notify-order-status — Admin-only notification on order status transition
telegramRouter.post(
  '/notify-order-status',
  requireAuth,
  requireAdmin,
  validateBody((body) => {
    const errors: string[] = [];
    if (typeof body.orderId !== 'string' || body.orderId.trim().length === 0) {
      errors.push('orderId is required.');
    }
    if (
      typeof body.orderNumber !== 'string' ||
      body.orderNumber.length < 4 ||
      body.orderNumber.length > 40
    ) {
      errors.push('Invalid orderNumber.');
    }
    if (typeof body.status !== 'string' || !VALID_ORDER_STATUSES.has(body.status)) {
      errors.push('Invalid order status.');
    }
    if (
      typeof body.paymentStatus !== 'string' ||
      !VALID_PAYMENT_STATUSES.has(body.paymentStatus)
    ) {
      errors.push('Invalid paymentStatus.');
    }
    return { valid: errors.length === 0, errors };
  }),
  async (req, res) => {
    const {
      orderId,
      orderNumber,
      status,
      paymentStatus,
      customerUserId,
      customerChatId,
      estimatedDelivery,
    } = req.body as {
      orderId: string;
      orderNumber: string;
      status: string;
      paymentStatus: string;
      customerUserId?: string;
      customerChatId?: string;
      estimatedDelivery?: string;
    };

    const result = await sendOrderStatusChangeNotification({
      orderId,
      orderNumber,
      status,
      paymentStatus,
      customerUserId: typeof customerUserId === 'string' ? customerUserId : undefined,
      customerChatId:
        typeof customerChatId === 'string' && /^\d{1,30}$/.test(customerChatId)
          ? customerChatId
          : undefined,
      estimatedDelivery:
        typeof estimatedDelivery === 'string' ? estimatedDelivery.slice(0, 30) : undefined,
    });

    res.json({ delivered: result.customerDelivered || result.adminDelivered, ...result });
  }
);
