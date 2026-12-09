import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {
  getNotifyRecipient,
  isGmailConfigured,
  sendOrderEmailNotification,
  sendTestNotificationEmail,
  verifyAdminToken,
} from './server/orderMailer.ts';

const PORT = Number(process.env.PORT) || 3000;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 25;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || now > entry.resetAt) {
    if (rateBuckets.size >= 1000) {
      rateBuckets.clear();
    }
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/notify-status', (_req, res) => {
    res.json({
      configured: isGmailConfigured(),
      recipient: getNotifyRecipient(),
    });
  });

  app.post('/api/notify-order', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ ok: false, message: 'Too many requests.' });
      return;
    }

    try {
      const result = await sendOrderEmailNotification(req.body);
      res.status(result.status).json(result.body);
    } catch (error) {
      console.error('Order email error:', error);
      res.status(500).json({
        ok: false,
        message: 'Failed to send order notification email.',
      });
    }
  });

  app.post('/api/notify-test', async (req, res) => {
    try {
      const authorized = await verifyAdminToken(req.headers.authorization);
      if (!authorized) {
        res.status(401).json({ ok: false, message: 'Admin authorization required.' });
        return;
      }

      const result = await sendTestNotificationEmail();
      res.status(result.status).json(result.body);
    } catch (error) {
      console.error('Test email error:', error);
      res.status(500).json({
        ok: false,
        configured: isGmailConfigured(),
        message: error instanceof Error ? error.message : 'Failed to send test email.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexHtml = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
