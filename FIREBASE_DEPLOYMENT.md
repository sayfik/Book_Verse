# BookVerse — Firebase Architecture & Deployment Guide

BookVerse runs exclusively on **Firebase** (Firebase Authentication, Cloud Firestore, Firebase Storage, and Firebase Admin SDK on the Express backend). No Supabase services or dependencies are used.

---

## 1. Firebase Services Overview

- **Firebase Authentication**: Google Sign-In, Email/Password registration & login, Password Reset, and persistent sessions (`browserLocalPersistence`).
- **Cloud Firestore Collections**:
  - `users` — Reader profiles (`role: 'customer' | 'admin'`, shipping details, avatar URL).
  - `admins` — Authorized administrator registry (separate from `users` for defense-in-depth).
  - `books` — Published & draft editions with multilingual `en/ru/uz` copy, pricing, stock, ISBN, and cover URLs.
  - `categories` — Multilingual catalog categories.
  - `orders` — Test-only checkout orders with fulfillment & simulated payment status.
  - `payments` — Simulated payment audit records (`simulated_paid`, `pending_cod`, `refunded`).
  - `carts` — Per-user synced shopping bag (`/carts/{uid}`).
  - `favorites` — Per-user saved reading list (`/favorites/{uid}`).
  - `reviews` — Verified reader reviews.
- **Firebase Storage**:
  - `books/{bookId}/{fileName}` — Admin-only book cover uploads (JPEG/PNG/WebP, max 5 MB).
  - `avatars/{userId}/{fileName}` — User profile photo uploads (JPEG/PNG/WebP, max 2 MB).
- **Express Backend (`server.ts`) + Firebase Admin SDK**:
  - Verifies Firebase Authentication ID tokens via `firebase-admin` (`server/firebaseAdmin.ts`).
  - Protects `/api/admin/*` routes with `requireAuth` and `requireAdmin`.
  - Hosts the Telegram Bot webhook at `POST /api/telegram/webhook` and order notification endpoint at `POST /api/telegram/notify-order`.

---

## 2. Firebase Console Setup Checklist

1. **Authentication Providers**
   - Open **Firebase Console → Authentication → Sign-in method**.
   - Ensure **Google** is enabled (enabled automatically by provisioning).
   - Enable **Email/Password** if you want readers to register and sign in with email and password or reset passwords.
2. **Firebase Storage**
   - Open **Firebase Console → Storage** and initialize the default storage bucket if not yet activated.
   - Deploy `storage.rules` via the Firebase CLI:
     ```bash
     firebase deploy --only storage
     ```
3. **Cloud Firestore Rules & Indexes**
   - Validate security rules locally:
     ```bash
     npm run lint:rules
     ```
   - Deploy `firestore.rules` and `firestore.indexes.json` when deploying externally:
     ```bash
     firebase deploy --only firestore:rules,firestore:indexes
     ```

---

## 3. Environment Variables

Copy `.env.example` to `.env` for local or external deployment and fill in your credentials (never commit real secrets):

### Frontend (`VITE_*`)
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_DATABASE_ID` (optional; defaults to `firebase-applet-config.json`)

### Backend (`server.ts`)
- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`
- `ADMIN_EMAILS` (comma-separated list of authorized administrator emails)
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_WEBHOOK_SECRET`
- `TELEGRAM_ADMIN_CHAT_ID` (optional chat ID for simulated order notifications)

---

## 4. Initializing the Catalog (6 Categories & 20 Multilingual Books)

Two secure admin-only options are provided:

### Option A: Admin Panel UI (Recommended)
1. Sign in at `/auth` with an authorized administrator account.
2. Navigate to `/admin` → **Dashboard**.
3. Click **Seed 6 Categories & 20 Books**. This runs an idempotent batch write to Cloud Firestore (existing IDs are preserved) enforced by `firestore.rules`.

### Option B: CLI Seed Script (User-Owned Firebase Projects with Service Account)
```bash
npx tsx scripts/seed-firestore.ts
```
Requires `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` configured in `.env`.

---

## 5. Telegram Bot Webhook Registration

With `TELEGRAM_BOT_TOKEN` and `TELEGRAM_WEBHOOK_SECRET` configured on your server:

```bash
curl -X POST "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/setWebhook" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://YOUR_DOMAIN/api/telegram/webhook",
    "secret_token": "YOUR_TELEGRAM_WEBHOOK_SECRET"
  }'
```

Supported bot commands: `/start`, `/catalog`, `/help`.

---

## 6. Production Build & Start

```bash
npm install
npm run build
npm run start
```
The Express server serves the compiled Vite bundle from `dist/` and all `/api/*` routes on port `3000` (or `process.env.PORT`).
