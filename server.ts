import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { verifyFirebaseTokenMiddleware } from './server/middleware/auth.ts';
import { errorHandler } from './server/middleware/validation.ts';
import { adminRouter } from './server/routes/admin.ts';
import { ordersRouter } from './server/routes/orders.ts';
import { telegramRouter } from './server/routes/telegram.ts';
import { syncTelegramBotSetup } from './server/services/telegramApi.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'bookverse-firebase-api',
      timestamp: new Date().toISOString(),
    });
  });

  // Attach Firebase ID token verification middleware to API routes
  app.use('/api', verifyFirebaseTokenMiddleware);

  // Admin & Auth verification endpoints
  app.use('/api/admin', adminRouter);

  // Secure Checkout, Simulated Payments & Order History endpoints
  app.use('/api/orders', ordersRouter);

  // Telegram Bot webhook & notification endpoints
  app.use('/api/telegram', telegramRouter);

  // 404 for unknown API paths
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  // Centralized error handler for API routes
  app.use(errorHandler);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BookVerse server listening on http://0.0.0.0:${PORT}`);
    if (isProduction) {
      void syncTelegramBotSetup();
    }
  });
}

startServer().catch((err) => {
  console.error('Failed to start BookVerse server:', err);
  process.exit(1);
});
