import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import path from 'path';
import zlib from 'zlib';
import crypto from 'crypto';
import { env } from './config/env.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { maintenanceMiddleware } from './middlewares/maintenance.middleware.js';
import { sendSuccess } from './utils/apiResponse.js';
import { apiRouter } from './routes/index.js';

export const app = express();

// Trust proxy for Render / Cloudflare reverse proxies so rate limiter gets real client IP
app.set('trust proxy', 1);

// Security headers with cross-origin resource sharing for uploads
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginEmbedderPolicy: false
  })
);

// CORS configuration for Frontend & External Gateways
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const allowedOrigins = [
        env.FRONTEND_URL,
        'http://localhost:5173',
        'http://localhost:5174',
        'http://localhost:3000',
        'http://127.0.0.1:5173',
        'http://127.0.0.1:5174',
        'http://127.0.0.1:3000'
      ];
      if (allowedOrigins.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  })
);

// Logging
if (env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Request parsers (Support large file payloads up to 50MB)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());

// توفير الباندويث: ردود JSON لـ /api تُضغط بـ gzip، وطلبات GET المتكررة بدون تغيير ترجع 304 (بدون إعادة إرسال البيانات)
app.use('/api', (req, res, next) => {
  const origJson = res.json.bind(res);
  res.json = ((body: unknown) => {
    if (res.headersSent) return origJson(body);
    const str = JSON.stringify(body) ?? 'null';
    if (req.method === 'GET' && res.statusCode === 200) {
      const tag = 'W/"' + crypto.createHash('md5').update(str).digest('hex').slice(0, 20) + '"';
      res.setHeader('ETag', tag);
      if (!res.getHeader('Cache-Control')) res.setHeader('Cache-Control', 'private, no-cache');
      if (String(req.headers['if-none-match'] || '').split(',').some((t) => t.trim() === tag)) {
        res.status(304);
        return res.end();
      }
    }
    if (!res.getHeader('Content-Type')) res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.vary('Accept-Encoding');
    if (str.length > 1024 && /\bgzip\b/.test(String(req.headers['accept-encoding'] || ''))) {
      const buf = zlib.gzipSync(str, { level: 6 });
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Content-Length', buf.length);
      return res.end(buf);
    }
    res.setHeader('Content-Length', Buffer.byteLength(str));
    return res.end(str);
  }) as typeof res.json;
  next();
});

// Static uploads serving for public documents and WhatsApp attachments (Permissive CORS & CORP)
app.use(
  '/uploads',
  cors(),
  express.static(path.resolve(process.cwd(), env.UPLOAD_DIR), {
    setHeaders: (res) => {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Cache-Control', 'public, max-age=86400');
    }
  })
);

// Health check & Infrastructure monitoring endpoint (Always accessible for Render / Ping)
app.get(['/api/health', '/health'], (req, res) => {
  return res.json({
    success: true,
    status: 'ok',
    maintenance: Boolean(env.MAINTENANCE_MODE),
    timestamp: new Date().toISOString()
  });
});

// Dedicated Maintenance Status check endpoint (Always accessible)
app.get(['/api/maintenance/status', '/api/system/status'], (req, res) => {
  return res.json({
    success: true,
    maintenance: Boolean(env.MAINTENANCE_MODE),
    message: env.MAINTENANCE_MODE
      ? 'الخدمة متوقفة مؤقتًا للصيانة'
      : 'الخدمة تعمل بشكل طبيعي'
  });
});

// Production Maintenance Mode Guard
app.use(maintenanceMiddleware);

// Mount API Router
app.use('/api', apiRouter);

// Centralized error handling
app.use(errorHandler);