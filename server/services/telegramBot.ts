import { logger } from '../utils/logger.ts';
import { escapeHtml, getPublicAppUrl, sendTelegramMessage } from './telegramApi.ts';
import {
  getLinkedChatIdForUser,
  getLinkedSessionByChatId,
  getOrdersForLinkedUser,
  getPublishedCatalogBooks,
  redeemLinkCodeAndBindSession,
  type BotLocale,
} from './telegramStore.ts';

export interface TelegramUpdatePayload {
  update_id?: number;
  message?: {
    message_id?: number;
    text?: string;
    chat?: {
      id?: number;
      type?: string;
    };
    from?: {
      id?: number;
      username?: string;
      first_name?: string;
      language_code?: string;
    };
  };
}

function getAppBaseUrl(): string {
  return getPublicAppUrl();
}

function detectLocale(fromLang?: string, sessionLocale?: BotLocale): BotLocale {
  if (sessionLocale) return sessionLocale;
  const lc = (fromLang ?? '').toLowerCase();
  if (lc.startsWith('ru')) return 'ru';
  if (lc.startsWith('uz')) return 'uz';
  return 'en';
}

const ORDER_STATUS_LABELS: Record<BotLocale, Record<string, string>> = {
  en: {
    pending: 'Pending',
    confirmed: 'Confirmed',
    preparing: 'Preparing',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
  },
  ru: {
    pending: 'Ожидает',
    confirmed: 'Подтверждён',
    preparing: 'Собирается',
    shipped: 'Отправлен',
    delivered: 'Доставлен',
    cancelled: 'Отменён',
  },
  uz: {
    pending: 'Kutilmoqda',
    confirmed: 'Tasdiqlangan',
    preparing: 'Tayyorlanmoqda',
    shipped: 'Yuborilgan',
    delivered: 'Yetkazilgan',
    cancelled: 'Bekor qilingan',
  },
};

const PAYMENT_STATUS_LABELS: Record<BotLocale, Record<string, string>> = {
  en: {
    pending: 'Pending (Simulated)',
    successful: 'Successful (Simulated)',
    failed: 'Failed (Simulated)',
    refunded: 'Refunded (Simulated)',
    simulated_paid: 'Successful (Simulated)',
    pending_cod: 'Pending (Simulated)',
  },
  ru: {
    pending: 'Ожидает оплаты (тест)',
    successful: 'Оплачено (тест)',
    failed: 'Ошибка оплаты (тест)',
    refunded: 'Возврат (тест)',
    simulated_paid: 'Оплачено (тест)',
    pending_cod: 'Ожидает оплаты (тест)',
  },
  uz: {
    pending: 'Kutilmoqda (test)',
    successful: 'Muvaffaqiyatli (test)',
    failed: 'Rad etilgan (test)',
    refunded: 'Qaytarilgan (test)',
    simulated_paid: 'Muvaffaqiyatli (test)',
    pending_cod: 'Kutilmoqda (test)',
  },
};

function buildWelcomeMessage(locale: BotLocale, firstName: string): string {
  const safeName = escapeHtml(firstName || 'Reader');
  if (locale === 'ru') {
    return (
      `<b>Добро пожаловать в BookVerse, ${safeName}!</b>\n\n` +
      `Кураторский книжный салон и каталог изданий на английском, русском и узбекском языках.\n\n` +
      `Доступные команды:\n` +
      `/catalog — Показать каталог книг\n` +
      `/orders — Мои заказы\n` +
      `/contact — Поддержка и салон\n` +
      `/help — Справка по командам`
    );
  }
  if (locale === 'uz') {
    return (
      `<b>BookVerse kitob saloniga xush kelibsiz, ${safeName}!</b>\n\n` +
      `Ingliz, rus va o‘zbek tillaridagi saralangan nashrlar katalogi.\n\n` +
      `Mavjud buyruqlar:\n` +
      `/catalog — Kitoblar katalogi\n` +
      `/orders — Mening buyurtmalarim\n` +
      `/contact — Aloqa va qo‘llab-quvvatlash\n` +
      `/help — Buyruqlar ro‘yxati`
    );
  }
  return (
    `<b>Welcome to BookVerse, ${safeName}!</b>\n\n` +
    `Discover curated collector & editorial editions in English, Russian, and Uzbek.\n\n` +
    `Available commands:\n` +
    `/catalog — Browse featured catalog editions\n` +
    `/orders — View your linked BookVerse orders\n` +
    `/contact — Customer support & salon info\n` +
    `/help — Show all commands`
  );
}

function buildHelpMessage(locale: BotLocale, appUrl: string): string {
  if (locale === 'ru') {
    return (
      `<b>Команды BookVerse Bot</b>\n\n` +
      `/start — Приветствие и привязка аккаунта\n` +
      `/help — Список доступных команд\n` +
      `/catalog — Актуальные книги из Cloud Firestore\n` +
      `/orders — Ваши заказы и их статусы\n` +
      `/contact — Контакты службы поддержки\n\n` +
      `Чтобы привязать аккаунт и получать уведомления об изменении статуса заказа, откройте раздел <b>Профиль</b> на сайте: ${escapeHtml(appUrl)}/profile`
    );
  }
  if (locale === 'uz') {
    return (
      `<b>BookVerse Bot buyruqlari</b>\n\n` +
      `/start — Xush kelibsiz va hisobni ulash\n` +
      `/help — Mavjud buyruqlar ro‘yxati\n` +
      `/catalog — Cloud Firestore’dagi kitoblar katalogi\n` +
      `/orders — Sizning buyurtmalaringiz va holati\n` +
      `/contact — Qo‘llab-quvvatlash xizmati\n\n` +
      `Buyurtma holati haqida xabarnomalar olish uchun saytdagi <b>Profil</b> sahifasida hisobingizni ulang: ${escapeHtml(appUrl)}/profile`
    );
  }
  return (
    `<b>BookVerse Bot Commands</b>\n\n` +
    `/start — Welcome message & account linking\n` +
    `/help — Show available commands\n` +
    `/catalog — View live book catalog from Cloud Firestore\n` +
    `/orders — View your authenticated BookVerse orders\n` +
    `/contact — Customer support & salon details\n\n` +
    `To view orders and receive instant order status notifications, link your Telegram account from your BookVerse <b>Profile</b>: ${escapeHtml(appUrl)}/profile`
  );
}

function buildContactMessage(locale: BotLocale, appUrl: string): string {
  if (locale === 'ru') {
    return (
      `<b>Поддержка и салон BookVerse</b>\n\n` +
      `Адрес: пр. Амира Темура, 42, Юнусабадский район, Ташкент\n` +
      `Часы работы: Вторник – Воскресенье, 10:00 – 21:00\n` +
      `Email: concierge@bookverse.uz\n` +
      `Телефон: +998 71 200 42 18\n` +
      `Форма обратной связи: ${escapeHtml(appUrl)}/contact`
    );
  }
  if (locale === 'uz') {
    return (
      `<b>BookVerse qo‘llab-quvvatlash va salon</b>\n\n` +
      `Manzil: Amir Temur shoh ko‘chasi, 42, Yunusobod tumani, Toshkent\n` +
      `Ish vaqti: Seshanba – Yakshanba, 10:00 – 21:00\n` +
      `Email: concierge@bookverse.uz\n` +
      `Telefon: +998 71 200 42 18\n` +
      `Aloqa sahifasi: ${escapeHtml(appUrl)}/contact`
    );
  }
  return (
    `<b>BookVerse Customer Support & Salon</b>\n\n` +
    `Address: 42 Amir Temur Avenue, Yunusabad District, Tashkent\n` +
    `Hours: Tuesday – Sunday, 10:00 – 21:00\n` +
    `Email: concierge@bookverse.uz\n` +
    `Phone: +998 71 200 42 18\n` +
    `Contact Desk: ${escapeHtml(appUrl)}/contact`
  );
}

export async function handleTelegramUpdate(update: TelegramUpdatePayload): Promise<{
  command: string;
  replied: boolean;
}> {
  const message = update.message;
  const rawChatId = message?.chat?.id;
  const rawText = (message?.text ?? '').trim();

  if (typeof rawChatId !== 'number' || !Number.isFinite(rawChatId) || !rawText) {
    return { command: 'ignored', replied: false };
  }

  const chatId = String(rawChatId);
  const appUrl = getAppBaseUrl();
  const [rawCommand, ...args] = rawText.split(/\s+/);
  // Strip optional @BotUsername suffix (e.g. /catalog@BookVerseBot)
  const command = rawCommand.toLowerCase().split('@')[0];

  const existingSession = await getLinkedSessionByChatId(chatId);
  const locale = detectLocale(message?.from?.language_code, existingSession?.locale);

  // 1. /start (also handles deep-link account linking: /start link_<code>)
  if (command === '/start') {
    const payload = args[0]?.trim() ?? '';
    if (payload.startsWith('link_') || payload.length >= 16) {
      const code = payload.startsWith('link_') ? payload.slice('link_'.length) : payload;
      const linkResult = await redeemLinkCodeAndBindSession(
        code,
        chatId,
        message?.from?.username
      );
      if (linkResult.ok) {
        const linkedLocale = linkResult.session.locale;
        const text =
          linkedLocale === 'ru'
            ? `<b>Аккаунт BookVerse успешно привязан!</b>\n\nEmail: <code>${escapeHtml(
                linkResult.session.email
              )}</code>\nТеперь вы можете просматривать заказы через /orders и получать мгновенные уведомления об изменении их статуса.`
            : linkedLocale === 'uz'
            ? `<b>BookVerse hisobingiz muvaffaqiyatli ulandi!</b>\n\nEmail: <code>${escapeHtml(
                linkResult.session.email
              )}</code>\nEndi /orders orqali buyurtmalaringizni ko‘rishingiz va holat o‘zgarishlari haqida xabarnoma olishingiz mumkin.`
            : `<b>Your BookVerse account is now linked!</b>\n\nEmail: <code>${escapeHtml(
                linkResult.session.email
              )}</code>\nYou can now run /orders to view your orders and receive real-time order status notifications here.`;

        const replied = await sendTelegramMessage(chatId, text);
        return { command: '/start:link', replied };
      } else {
        const errText =
          locale === 'ru'
            ? `Не удалось привязать аккаунт: ${escapeHtml(linkResult.reason)}`
            : locale === 'uz'
            ? `Hisobni ulab bo‘lmadi: ${escapeHtml(linkResult.reason)}`
            : `Could not link your BookVerse account: ${escapeHtml(linkResult.reason)}`;
        const replied = await sendTelegramMessage(chatId, errText);
        return { command: '/start:link_failed', replied };
      }
    }

    const catalogBtn =
      locale === 'ru' ? 'Открыть каталог' : locale === 'uz' ? 'Katalogni ochish' : 'Open BookVerse Catalog';
    const profileBtn =
      locale === 'ru' ? 'Мой профиль' : locale === 'uz' ? 'Mening profilim' : 'My Profile';

    const replied = await sendTelegramMessage(
      chatId,
      buildWelcomeMessage(locale, message?.from?.first_name ?? ''),
      {
        inlineKeyboard: [
          [
            { text: catalogBtn, url: `${appUrl}/catalog` },
            { text: profileBtn, url: `${appUrl}/profile` },
          ],
        ],
      }
    );
    return { command: '/start', replied };
  }

  // 2. /help
  if (command === '/help') {
    const replied = await sendTelegramMessage(chatId, buildHelpMessage(locale, appUrl));
    return { command: '/help', replied };
  }

  // 3. /catalog
  if (command === '/catalog') {
    const books = await getPublishedCatalogBooks(8);
    if (books.length === 0) {
      const emptyMsg =
        locale === 'ru'
          ? `Каталог BookVerse доступен на сайте: ${escapeHtml(appUrl)}/catalog`
          : locale === 'uz'
          ? `BookVerse katalogini saytda ko‘ring: ${escapeHtml(appUrl)}/catalog`
          : `Browse the complete BookVerse catalog online: ${escapeHtml(appUrl)}/catalog`;
      const replied = await sendTelegramMessage(chatId, emptyMsg);
      return { command: '/catalog', replied };
    }

    const heading =
      locale === 'ru'
        ? '<b>Каталог BookVerse (Cloud Firestore)</b>'
        : locale === 'uz'
        ? '<b>BookVerse katalogi (Cloud Firestore)</b>'
        : '<b>BookVerse Curated Catalog</b>';

    const lines = books.map((b, idx) => {
      const title = escapeHtml(b.title[locale] || b.title.en);
      const author = escapeHtml(b.author[locale] || b.author.en);
      const stockTag = b.stock > 0 ? `$${b.price.toFixed(2)}` : `$${b.price.toFixed(2)} (Out of stock)`;
      return `${idx + 1}. <b>${title}</b> — ${author}\n   ${stockTag} · <a href="${escapeHtml(
        `${appUrl}/book/${b.slug}`
      )}">View</a>`;
    });

    const replied = await sendTelegramMessage(
      chatId,
      `${heading}\n\n${lines.join('\n\n')}`,
      {
        inlineKeyboard: [[{ text: 'Explore Full Catalog', url: `${appUrl}/catalog` }]],
      }
    );
    return { command: '/catalog', replied };
  }

  // 4. /orders (authenticated / linked BookVerse users only)
  if (command === '/orders') {
    if (!existingSession) {
      const linkPrompt =
        locale === 'ru'
          ? `<b>Требуется привязка аккаунта</b>\n\nЧтобы просмотреть ваши заказы, откройте <b>Профиль</b> в BookVerse (${escapeHtml(
              appUrl
            )}/profile), нажмите «Подключить Telegram» и отправьте полученную команду <code>/start link_...</code> в этот чат.`
          : locale === 'uz'
          ? `<b>Hisobni ulash talab qilinadi</b>\n\nBuyurtmalaringizni ko‘rish uchun BookVerse <b>Profil</b> sahifasini oching (${escapeHtml(
              appUrl
            )}/profile), «Telegram’ni ulash» tugmasini bosing va olingan <code>/start link_...</code> buyrug‘ini shu chatga yuboring.`
          : `<b>Account Linking Required</b>\n\nTo view your personal orders securely, open your BookVerse <b>Profile</b> (${escapeHtml(
              appUrl
            )}/profile), generate a Telegram link code, and send <code>/start link_...</code> here.`;

      const replied = await sendTelegramMessage(chatId, linkPrompt, {
        inlineKeyboard: [[{ text: 'Link Account in Profile', url: `${appUrl}/profile` }]],
      });
      return { command: '/orders:unlinked', replied };
    }

    const orders = await getOrdersForLinkedUser(existingSession.userId, 5);
    if (orders.length === 0) {
      const noOrdersMsg =
        locale === 'ru'
          ? `У аккаунта <code>${escapeHtml(
              existingSession.email
            )}</code> пока нет заказов. Оформите тестовый заказ в каталоге: ${escapeHtml(
              appUrl
            )}/catalog`
          : locale === 'uz'
          ? `<code>${escapeHtml(
              existingSession.email
            )}</code> hisobida hali buyurtmalar yo‘q. Katalogdan test buyurtma bering: ${escapeHtml(
              appUrl
            )}/catalog`
          : `No orders found yet for <code>${escapeHtml(
              existingSession.email
            )}</code>. Browse our catalog to place a test order: ${escapeHtml(appUrl)}/catalog`;

      const replied = await sendTelegramMessage(chatId, noOrdersMsg);
      return { command: '/orders:empty', replied };
    }

    const heading =
      locale === 'ru'
        ? '<b>Ваши последние заказы BookVerse</b>'
        : locale === 'uz'
        ? '<b>So‘nggi BookVerse buyurtmalaringiz</b>'
        : '<b>Your Recent BookVerse Orders</b>';

    const lines = orders.map((order) => {
      const stLabel = ORDER_STATUS_LABELS[locale][order.status] ?? order.status;
      const payLabel = PAYMENT_STATUS_LABELS[locale][order.paymentStatus] ?? order.paymentStatus;
      return (
        `• <b>${escapeHtml(order.orderNumber)}</b> — $${order.total.toFixed(2)} (${order.itemCount} pcs)\n` +
        `  Status: <b>${escapeHtml(stLabel)}</b> · ${escapeHtml(payLabel)}\n` +
        `  ETA: ${escapeHtml(order.estimatedDelivery || '—')}`
      );
    });

    const replied = await sendTelegramMessage(chatId, `${heading}\n\n${lines.join('\n\n')}`, {
      inlineKeyboard: [[{ text: 'Open Order History', url: `${appUrl}/orders` }]],
    });
    return { command: '/orders', replied };
  }

  // 5. /contact
  if (command === '/contact') {
    const replied = await sendTelegramMessage(chatId, buildContactMessage(locale, appUrl), {
      inlineKeyboard: [[{ text: 'Open Contact Page', url: `${appUrl}/contact` }]],
    });
    return { command: '/contact', replied };
  }

  // Fallback for unrecognized input
  const fallbackMsg =
    locale === 'ru'
      ? 'Неизвестная команда. Отправьте /help, чтобы увидеть список команд BookVerse.'
      : locale === 'uz'
      ? 'Noma’lum buyruq. Mavjud buyruqlar uchun /help yuboring.'
      : 'Unrecognized command. Send /help to view available BookVerse commands.';

  const replied = await sendTelegramMessage(chatId, fallbackMsg);
  return { command: 'unknown', replied };
}

export async function sendOrderCreatedNotification(params: {
  orderNumber: string;
  total: number;
  itemCount: number;
  userId?: string;
  customerEmail?: string;
  customerChatId?: string;
}): Promise<{ customerDelivered: boolean; adminDelivered: boolean }> {
  let customerDelivered = false;
  let adminDelivered = false;

  const appUrl = getAppBaseUrl();

  // Notify linked customer if available
  const resolvedCustomer = params.customerChatId
    ? { chatId: params.customerChatId, locale: 'en' as BotLocale }
    : params.userId
    ? await getLinkedChatIdForUser(params.userId)
    : null;

  if (resolvedCustomer) {
    const loc = resolvedCustomer.locale;
    const customerText =
      loc === 'ru'
        ? `<b>Заказ ${escapeHtml(params.orderNumber)} оформлен!</b>\n\nПозиций: ${
            params.itemCount
          }\nСумма: <b>$${params.total.toFixed(2)}</b>\nСтатус: Подтверждён (тестовый заказ)`
        : loc === 'uz'
        ? `<b>${escapeHtml(params.orderNumber)} raqamli buyurtma qabul qilindi!</b>\n\nKitoblar soni: ${
            params.itemCount
          }\nJami: <b>$${params.total.toFixed(2)}</b>\nHolat: Tasdiqlangan (test buyurtma)`
        : `<b>Order ${escapeHtml(params.orderNumber)} Confirmed</b>\n\nItems: ${
            params.itemCount
          }\nTotal: <b>$${params.total.toFixed(2)}</b>\nStatus: Confirmed (Simulated Order)`;

    customerDelivered = await sendTelegramMessage(resolvedCustomer.chatId, customerText, {
      inlineKeyboard: [[{ text: 'View Order History', url: `${appUrl}/orders` }]],
    });
  }

  // Notify admin chat if configured
  const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();
  if (adminChatId && !adminChatId.startsWith('YOUR_')) {
    const adminText =
      `<b>New BookVerse Test Order</b>\n\n` +
      `Order: <code>${escapeHtml(params.orderNumber)}</code>\n` +
      `Customer: ${escapeHtml(params.customerEmail || params.userId || 'Guest')}\n` +
      `Items: ${params.itemCount}\n` +
      `Total: <b>$${params.total.toFixed(2)}</b>`;
    adminDelivered = await sendTelegramMessage(adminChatId, adminText, {
      inlineKeyboard: [[{ text: 'Manage in Admin Panel', url: `${appUrl}/admin` }]],
    });
  }

  logger.info('telegram-bot', 'Dispatched order creation notifications', {
    orderNumber: params.orderNumber,
    customerDelivered,
    adminDelivered,
  });

  return { customerDelivered, adminDelivered };
}

export async function sendOrderStatusChangeNotification(params: {
  orderId: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  customerUserId?: string;
  customerChatId?: string;
  estimatedDelivery?: string;
}): Promise<{ customerDelivered: boolean; adminDelivered: boolean }> {
  let customerDelivered = false;
  let adminDelivered = false;
  const appUrl = getAppBaseUrl();

  const resolvedCustomer = params.customerChatId
    ? { chatId: params.customerChatId, locale: 'en' as BotLocale }
    : params.customerUserId
    ? await getLinkedChatIdForUser(params.customerUserId)
    : null;

  if (resolvedCustomer) {
    const loc = resolvedCustomer.locale;
    const statusLabel = ORDER_STATUS_LABELS[loc][params.status] ?? params.status;
    const payLabel = PAYMENT_STATUS_LABELS[loc][params.paymentStatus] ?? params.paymentStatus;
    const etaLine = params.estimatedDelivery
      ? `\nETA: ${escapeHtml(params.estimatedDelivery)}`
      : '';

    const customerText =
      loc === 'ru'
        ? `<b>Обновление статуса заказа ${escapeHtml(params.orderNumber)}</b>\n\n` +
          `Новый статус: <b>${escapeHtml(statusLabel)}</b>\n` +
          `Оплата (тест): ${escapeHtml(payLabel)}${etaLine}`
        : loc === 'uz'
        ? `<b>Buyurtma holati yangilandi: ${escapeHtml(params.orderNumber)}</b>\n\n` +
          `Yangi holat: <b>${escapeHtml(statusLabel)}</b>\n` +
          `To‘lov (test): ${escapeHtml(payLabel)}${etaLine}`
        : `<b>Order Status Updated — ${escapeHtml(params.orderNumber)}</b>\n\n` +
          `Fulfillment Status: <b>${escapeHtml(statusLabel)}</b>\n` +
          `Simulated Payment: ${escapeHtml(payLabel)}${etaLine}`;

    customerDelivered = await sendTelegramMessage(resolvedCustomer.chatId, customerText, {
      inlineKeyboard: [
        [{ text: 'View Order Receipt', url: `${appUrl}/order-confirmation/${params.orderId}` }],
      ],
    });
  }

  const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();
  if (adminChatId && !adminChatId.startsWith('YOUR_')) {
    const adminText =
      `<b>Order Updated in Admin Panel</b>\n\n` +
      `Order: <code>${escapeHtml(params.orderNumber)}</code>\n` +
      `Status: <b>${escapeHtml(params.status)}</b>\n` +
      `Simulated Payment: ${escapeHtml(params.paymentStatus)}`;
    adminDelivered = await sendTelegramMessage(adminChatId, adminText);
  }

  logger.info('telegram-bot', 'Dispatched order status change notifications', {
    orderNumber: params.orderNumber,
    status: params.status,
    paymentStatus: params.paymentStatus,
    customerDelivered,
    adminDelivered,
  });

  return { customerDelivered, adminDelivered };
}
