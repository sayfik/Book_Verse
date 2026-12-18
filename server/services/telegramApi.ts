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

export function getTelegramBotToken(): string | null {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token || token.startsWith('YOUR_')) return null;
  return token;
}

export function getTelegramWebhookSecret(): string | null {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (!secret || secret.startsWith('YOUR_')) return null;
  return secret;
}

export function getTelegramBotUsername(): string | null {
  const raw = process.env.TELEGRAM_BOT_USERNAME?.trim().replace(/^@/, '');
  if (!raw || raw.startsWith('YOUR_')) return null;
  return raw;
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

  const endpoint = `https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`;
  const payload: Record<string, unknown> = {
    chat_id: chatId,
    text: text.slice(0, 4000),
    parse_mode: options.parseMode ?? 'HTML',
    disable_web_page_preview: options.disableWebPagePreview ?? true,
  };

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
