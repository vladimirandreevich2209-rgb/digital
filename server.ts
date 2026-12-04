import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';
import { createServer as createViteServer } from 'vite';
import { LeadSubmissionPayload, validateLeadPayload } from './src/utils/leadValidation';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Simple in-memory rate limiter per IP (10 requests per 10 minutes)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 10;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

// In-memory lead store for session verification (never exposed publicly)
interface StoredLead {
  leadId: string;
  createdAt: string;
  name: string;
  contact: string;
  company: string;
  message: string;
  consentPdn: boolean;
  consentMarketing: boolean;
}
const acceptedLeads: StoredLead[] = [];

async function bootstrap() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  // Basic security headers (no external hosts)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/lead', (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Слишком много запросов. Пожалуйста, повторите попытку позже.',
      });
      return;
    }

    const body = (req.body ?? {}) as LeadSubmissionPayload;
    const result = validateLeadPayload(body);

    // Honeypot triggered: return neutral 200 OK without storing spam
    if (result.isSpamHoneypot) {
      res.status(200).json({ ok: true, leadId: 'REQ-OK' });
      return;
    }

    if (!result.valid) {
      res.status(400).json({
        ok: false,
        errors: result.errors,
        error: 'Проверьте корректность заполнения обязательных полей и согласия 152-ФЗ.',
      });
      return;
    }

    const leadId = `KNT-${new Date().getFullYear()}-${String(acceptedLeads.length + 1041)}`;
    acceptedLeads.push({
      leadId,
      createdAt: new Date().toISOString(),
      ...result.sanitized,
    });

    res.status(201).json({
      ok: true,
      leadId,
      consentRecorded: {
        pdn: result.sanitized.consentPdn,
        marketing: result.sanitized.consentMarketing,
      },
    });
  });

  // Preview runtime mirror of send.php for standalone index.html
  app.post('/send.php', (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Превышен лимит заявок. Повторите попытку через 10 минут.',
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const honeypot = typeof body.website === 'string' ? body.website.trim() : '';
    if (honeypot.length > 0) {
      res.status(200).json({ ok: true, id: 1000 });
      return;
    }

    const mapped = validateLeadPayload({
      name: String(body.name ?? ''),
      contact: String(body.contact ?? ''),
      company: String(body.company ?? ''),
      message: String(body.message ?? ''),
      website: '',
      consentPdn: body.consent_pd === true || body.consent_pd === '1' || body.consent_pd === 'true',
      consentMarketing:
        body.consent_ads === true || body.consent_ads === '1' || body.consent_ads === 'true',
    });

    if (!mapped.valid) {
      const firstError =
        mapped.errors.consentPdn ??
        mapped.errors.name ??
        mapped.errors.contact ??
        'Проверьте корректность заполнения полей.';
      res.status(400).json({ ok: false, error: firstError });
      return;
    }

    const numericId = acceptedLeads.length + 1001;
    acceptedLeads.push({
      leadId: String(numericId),
      createdAt: new Date().toISOString(),
      ...mapped.sanitized,
    });

    res.status(200).json({ ok: true, id: numericId });
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const MIME_TYPES: Record<string, string> = {
      '.html': 'text/html; charset=utf-8',
      '.js': 'application/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.json': 'application/json; charset=utf-8',
      '.svg': 'image/svg+xml',
      '.woff2': 'font/woff2',
      '.webp': 'image/webp',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.pdf': 'application/pdf',
    };
    const GZIP_EXTS = new Set(['.html', '.js', '.css', '.json', '.svg']);
    const gzipCache = new Map<string, Buffer>();

    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      const cleanPath = req.path === '/' ? '/index.html' : req.path;
      const resolved = path.resolve(distDir, `.${cleanPath}`);
      if (!resolved.startsWith(distDir) || !fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
        next();
        return;
      }
      const ext = path.extname(resolved).toLowerCase();
      const mime = MIME_TYPES[ext];
      if (mime) {
        res.setHeader('Content-Type', mime);
      }

      const isImmutable =
        cleanPath.startsWith('/assets/') || cleanPath.startsWith('/fonts/');
      res.setHeader(
        'Cache-Control',
        isImmutable ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate'
      );

      const acceptEnc = String(req.headers['accept-encoding'] || '');
      if (GZIP_EXTS.has(ext) && acceptEnc.includes('gzip')) {
        let gz = gzipCache.get(resolved);
        if (!gz) {
          gz = zlib.gzipSync(fs.readFileSync(resolved), { level: 9 });
          gzipCache.set(resolved, gz);
        }
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Vary', 'Accept-Encoding');
        res.send(gz);
        return;
      }

      res.sendFile(resolved);
    });

    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

bootstrap();
