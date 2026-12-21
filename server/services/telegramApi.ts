import crypto from 'crypto';
import { logger } from '../utils/logger.ts';

export interface TelegramInlineButton {
  text: string;
  url?: string;
  callback_data?: string;
}

export interface SendMessageOptions {
  parseMode?: 'HTML';
  disableWebPagePreview?: boolean;
  inlineKeyboard?: TelegramInlineButton[][];
}

const TELEGRAM_TOKEN_REGEX = /^\d{5,20}:[A-Za-z0-9_-]{20,120}$/;

function stripWrappingQuotes(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function getTelegramBotToken(): string | null {
  const raw = process.env.TELEGRAM_BOT_TOKEN;
  if (!raw) return null;
  const token = stripWrappingQuotes(raw);
  if (!token || token.startsWith('YOUR_')) return null;
  if (!TELEGRAM_TOKEN_REGEX.test(token)) {
    logger.warn('telegram-api', 'TELEGRAM_BOT_TOKEN does not match expected Telegram token format');
    return null;
  }
  return token;
}

export function getTelegramWebhookSecret(): string | null {
  const raw = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!raw) return null;
  const secret = stripWrappingQuotes(raw);
  if (!secret || secret.startsWith('YOUR_')) return null;
  return secret;
}

export function getTelegramBotUsername(): string | null {
  const raw = process.env.TELEGRAM_BOT_USERNAME;
  if (!raw) return null;
  const username = stripWrappingQuotes(raw).replace(/^@/, '');
  if (!username || username.startsWith('YOUR_')) return null;
  return username;
}

export function getPublicAppUrl(): string {
  const raw = process.env.APP_URL || process.env.RAILWAY_PUBLIC_DOMAIN || '';
  const cleaned = stripWrappingQuotes(raw).replace(/\/+$/, '');
  if (!cleaned || cleaned === 'MY_APP_URL' || cleaned.includes('${{')) {
    return 'https://bookverse.uz';
  }
  if (/^https?:\/\//i.test(cleaned)) {
    return cleaned;
  }
  return `https://${cleaned}`;
}

export function verifyTelegramWebhookSecret(
  provided: string | undefined,
  expected: string
): boolean {
  if (!provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildTelegramEndpoint(token: string, method: string): string {
  // CRITICAL: Do NOT encodeURIComponent(token) because Telegram requires the literal ":" separator
  // in /bot<id>:<hash>/<method>. Token is strictly validated by TELEGRAM_TOKEN_REGEX above.
  return `https://api.telegram.org/bot${token}/${method}`;
}

export async function callTelegramApi(
  method: string,
  payload: Record<string, unknown>
): Promise<{ ok: boolean; status: number; body: string }> {
  const token = getTelegramBotToken();
  if (!token) {
    return { ok: false, status: 0, body: 'TELEGRAM_BOT_TOKEN not configured' };
  }

  const endpoint = buildTelegramEndpoint(token, method);
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10_000),
  });

  const body = await response.text().catch(() => '');
  return { ok: response.ok, status: response.status, body };
}

export async function sendTelegramMessage(
  chatId: string | number,
  text: string,
  options: SendMessageOptions = {}
): Promise<boolean> {
  const token = getTelegramBotToken();
  if (!token) {
    logger.warn('telegram-api', 'Skipped sendMessage because TELEGRAM_BOT_TOKEN is not configured', {
      chatId: String(chatId),
    });
    return false;
  }

  const endpoint = buildTelegramEndpoint(token, 'sendMessage');
  const basePayload: Record<string, unknown> = {
    chat_id: chatId,
    text: text.slice(0, 4000),
    parse_mode: options.parseMode ?? 'HTML',
    disable_web_page_preview: options.disableWebPagePreview ?? true,
  };

  const payload: Record<string, unknown> = { ...basePayload };
  if (options.inlineKeyboard && options.inlineKeyboard.length > 0) {
    payload.reply_markup = { inline_keyboard: options.inlineKeyboard };
  }

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10_000),
      });

      if (response.ok) {
        return true;
      }

      const errBody = await response.text().catch(() => '');
      logger.warn('telegram-api', 'Telegram sendMessage returned non-OK response', {
        status: response.status,
        attempt,
        chatId: String(chatId),
        body: errBody.slice(0, 240),
      });

      // If Telegram rejected an inline button URL or HTML formatting, retry plain text so the user still gets a reply
      if (response.status === 400 && payload.reply_markup) {
        delete payload.reply_markup;
        continue;
      }

      if (response.status < 500 && response.status !== 429) {
        return false;
      }
    } catch (err) {
      logger.error('telegram-api', 'Telegram sendMessage network error', {
        attempt,
        chatId: String(chatId),
        error: err,
      });
    }
  }

  return false;
}

export interface TelegramStartupSyncState {
  checked: boolean;
  tokenValid: boolean;
  commandsOk: boolean;
  webhookOk: boolean;
  webhookUrl: string | null;
  lastError: string | null;
}

const startupSyncState: TelegramStartupSyncState = {
  checked: false,
  tokenValid: false,
  commandsOk: false,
  webhookOk: false,
  webhookUrl: null,
  lastError: null,
};

export function getTelegramStartupSyncState(): TelegramStartupSyncState {
  return { ...startupSyncState };
}

/**
 * Automatically verifies the bot token and registers Telegram bot commands menu
 * and webhook in production when TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET,
 * and a public HTTPS APP_URL are present.
 */
export async function syncTelegramBotSetup(): Promise<void> {
  const token = getTelegramBotToken();
  startupSyncState.checked = true;
  if (!token) {
    startupSyncState.lastError = 'TELEGRAM_BOT_TOKEN missing or invalid format';
    return;
  }

  try {
    const meRes = await callTelegramApi('getMe', {});
    startupSyncState.tokenValid = meRes.ok;
    if (!meRes.ok) {
      startupSyncState.lastError = `getMe failed (HTTP ${meRes.status})`;
      logger.warn('telegram-api', 'Telegram getMe failed — check TELEGRAM_BOT_TOKEN', {
        status: meRes.status,
      });
      return;
    }

    const commandsRes = await callTelegramApi('setMyCommands', {
      commands: [
        { command: 'start', description: 'Добро пожаловать / Welcome' },
        { command: 'catalog', description: 'Каталог книг / Book catalog' },
        { command: 'orders', description: 'Мои заказы / My orders' },
        { command: 'contact', description: 'Контакты и поддержка / Support' },
        { command: 'help', description: 'Справка по командам / Help' },
      ],
    });
    startupSyncState.commandsOk = commandsRes.ok;
    if (commandsRes.ok) {
      logger.info('telegram-api', 'Synced Telegram bot command menu');
    } else {
      startupSyncState.lastError = `setMyCommands failed (HTTP ${commandsRes.status})`;
      logger.warn('telegram-api', 'Failed to sync Telegram command menu', {
        status: commandsRes.status,
        body: commandsRes.body.slice(0, 200),
      });
    }

    const secret = getTelegramWebhookSecret();
    const appUrl = getPublicAppUrl();
    if (secret && appUrl.startsWith('https://') && appUrl !== 'https://bookverse.uz') {
      const webhookUrl = `${appUrl}/api/telegram/webhook`;
      startupSyncState.webhookUrl = webhookUrl;
      const hookRes = await callTelegramApi('setWebhook', {
        url: webhookUrl,
        secret_token: secret,
        allowed_updates: ['message'],
      });
      startupSyncState.webhookOk = hookRes.ok;
      if (hookRes.ok) {
        logger.info('telegram-api', 'Verified Telegram webhook registration', { webhookUrl });
      } else {
        startupSyncState.lastError = `setWebhook failed (HTTP ${hookRes.status})`;
        logger.warn('telegram-api', 'Failed to verify Telegram webhook registration', {
          status: hookRes.status,
          body: hookRes.body.slice(0, 200),
        });
      }
    } else {
      startupSyncState.lastError = 'Missing TELEGRAM_WEBHOOK_SECRET or public HTTPS APP_URL';
    }
  } catch (err) {
    startupSyncState.lastError = 'Network error contacting Telegram Bot API';
    logger.warn('telegram-api', 'Non-blocking Telegram startup sync error', { error: err });
  }
}
