# BookVerse Telegram Bot — Firebase & Railway Deployment Guide

This guide documents how to deploy the BookVerse Node.js / Express / TypeScript backend and Telegram Bot to **Railway**, connected to **Firebase Admin SDK** and **Cloud Firestore**.

> **Architecture note:** BookVerse uses **Firebase exclusively** (Firebase Authentication, Cloud Firestore, Firebase Storage, Firebase Admin SDK). No Supabase dependencies or services are used. All Telegram and Firebase Admin credentials stay strictly on the backend.

---

## 1. Prerequisites

1. A Telegram Bot created with [@BotFather](https://t.me/BotFather) (`/newbot`), giving you:
   - `TELEGRAM_BOT_TOKEN`
   - Bot username (without `@`) for optional `TELEGRAM_BOT_USERNAME`
2. A **Firebase Service Account** JSON key from Firebase Console:
   - Go to **Firebase Console → Project Settings → Service accounts → Generate new private key**.
   - Extract `project_id`, `client_email`, and `private_key`.
3. A **Railway** account connected to this repository.

---

## 2. Supported Telegram Bot Commands

| Command | Behavior |
| --- | --- |
| `/start` | Sends the BookVerse welcome message and quick navigation buttons. |
| `/start link_<code>` | Redeems a 15-minute one-time code created on `/profile`, atomically binds the user's Telegram chat ID in Cloud Firestore (`telegramSessions` & `users`), and confirms linking. |
| `/help` | Lists all available BookVerse bot commands and usage notes. |
| `/catalog` | Queries live published editions from Cloud Firestore (`books` collection) with prices, stock availability, and catalog link. |
| `/orders` | Displays the authenticated & linked user's recent BookVerse orders from Cloud Firestore (`orders` collection), including fulfillment and simulated payment status. |
| `/contact` | Displays BookVerse customer support hours, email, phone, and storefront address. |

---

## 3. Railway Environment Variables

In your Railway service (**Variables** tab), configure the following environment variables. Never commit real values to Git or prefix backend secrets with `VITE_`.

### Required Backend Variables

| Variable | Description |
| --- | --- |
| `NODE_ENV` | Set to `production` |
| `FIREBASE_PROJECT_ID` | Firebase project ID (e.g. `voice-recorder-d57ea`) |
| `FIREBASE_CLIENT_EMAIL` | Service account `client_email` |
| `FIREBASE_PRIVATE_KEY` | Service account `private_key` (preserve `\n` line escapes — the server normalizes `\\n` automatically) |
| `FIREBASE_DATABASE_ID` | Named Firestore database ID (optional if `firebase-applet-config.json` is present in the repo) |
| `TELEGRAM_BOT_TOKEN` | Token issued by `@BotFather` |
| `TELEGRAM_WEBHOOK_SECRET` | Random 32–64 char secret string (`[A-Za-z0-9_-]`) validated against the `X-Telegram-Bot-Api-Secret-Token` header |
| `APP_URL` | Public HTTPS URL of your Railway deployment (e.g. `https://bookverse-production.up.railway.app`) |

### Optional Backend Variables

| Variable | Description |
| --- | --- |
| `TELEGRAM_BOT_USERNAME` | Bot username without `@` (enables one-click "Open in Telegram" deep-linking on `/profile`) |
| `TELEGRAM_ADMIN_CHAT_ID` | Numeric Telegram chat ID that receives copies of new order and order status notifications |
| `ADMIN_EMAILS` | Comma-separated list of admin email addresses verified by the Express backend |

### Frontend Build Variables (Optional if `firebase-applet-config.json` is committed)

`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`.

---

## 4. Deploy to Railway

The repository includes `/railway.json` pre-configured for Railway:

- **Build command:** `npm run build` (builds the Vite React frontend into `dist/`)
- **Start command:** `NODE_ENV=production npx tsx server.ts` (serves both `/api/*` and the production SPA on `process.env.PORT`)
- **Healthcheck path:** `/api/health`

Steps:
1. Create a new Railway project → **Deploy from GitHub repo**.
2. Add the environment variables from Section 3.
3. Generate a public HTTPS domain in **Settings → Networking → Generate Domain**.
4. Set `APP_URL` to that HTTPS domain and trigger a redeploy.
5. Verify health and non-secret bot status:

```bash
curl -s https://YOUR_RAILWAY_DOMAIN/api/health
curl -s https://YOUR_RAILWAY_DOMAIN/api/telegram/status
```

Expected `/api/telegram/status` response when properly configured:

```json
{
  "botConfigured": true,
  "webhookSecretConfigured": true,
  "firestoreAdminConfigured": true,
  "botUsername": "your_bookverse_bot"
}
```

---

## 5. Register the Telegram Webhook & Command Menu

Generate a strong webhook secret (for example with `openssl rand -hex 24`) and set it as `TELEGRAM_WEBHOOK_SECRET` in Railway.

### Register `POST /api/telegram/webhook`

```bash
curl -X POST "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/setWebhook" \
  -H "Content-Type: application/json" \
  -d "{
    \"url\": \"https://YOUR_RAILWAY_DOMAIN/api/telegram/webhook\",
    \"secret_token\": \"${TELEGRAM_WEBHOOK_SECRET}\",
    \"allowed_updates\": [\"message\"],
    \"drop_pending_updates\": true
  }"
```

### Verify Webhook Status

```bash
curl -s "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getWebhookInfo"
```

Confirm `"url"` points to `https://YOUR_RAILWAY_DOMAIN/api/telegram/webhook` and `"last_error_message"` is absent.

### Register Telegram Bot Command Menu (`setMyCommands`)

```bash
curl -X POST "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/setMyCommands" \
  -H "Content-Type: application/json" \
  -d '{
    "commands": [
      { "command": "start", "description": "Welcome message & account linking" },
      { "command": "help", "description": "Show available commands" },
      { "command": "catalog", "description": "Browse BookVerse catalog" },
      { "command": "orders", "description": "View your BookVerse orders" },
      { "command": "contact", "description": "Customer support contact info" }
    ]
  }'
```

---

## 6. Linking Accounts & Automatic Order Status Notifications

1. **Customer linking flow**:
   - Customer signs in to BookVerse and opens `/profile`.
   - Clicks **Generate Link Code**, which writes a 15-minute single-use document to Cloud Firestore (`telegramLinkCodes/{code}`).
   - Sends `/start link_<code>` to the Telegram bot (or clicks **Open in Telegram**).
   - The backend atomically marks the code as used in Firestore, creates `telegramSessions/{chatId}`, and writes `telegramChatId` / `telegramUsername` to `users/{uid}`.
   - Running `/orders` in Telegram now fetches only that authenticated user's orders from Cloud Firestore.
2. **Order status notifications**:
   - When an administrator updates an order's fulfillment or simulated payment status in `/admin → Orders`, the frontend calls `POST /api/telegram/notify-order-status` with the admin's Firebase ID token.
   - The Express backend verifies the Firebase ID token and administrator permissions, resolves the customer's linked `telegramChatId` from Cloud Firestore, and sends a formatted status update to the customer (and optionally `TELEGRAM_ADMIN_CHAT_ID`).

---

## 7. Security & Reliability Safeguards

- **Webhook secret validation:** Every request to `POST /api/telegram/webhook` is verified using timing-safe comparison against `X-Telegram-Bot-Api-Secret-Token`. Requests without a configured secret fail closed with `503`; invalid tokens return `401`.
- **Duplicate webhook protection:** Processed Telegram `update_id` values are claimed via an in-memory bounded cache and an atomic Cloud Firestore `create()` on `/telegramUpdates/{updateId}` (which denies all client access in `firestore.rules`). Duplicate deliveries are acknowledged with `{ "ok": true, "duplicate": true }` without sending duplicate replies.
- **Secret-scrubbed structured logging:** Backend logs emit structured JSON and automatically redact tokens, secrets, private keys, and `/bot<token>` URL segments.
- **Firestore Security Rules:** `/telegramUpdates` is strictly server-only; `/telegramSessions` prevents client-side spoofing (create/update denied to clients); `/telegramLinkCodes` restricts creation to the authenticated owner with strict TTL and `used == false` validation.
