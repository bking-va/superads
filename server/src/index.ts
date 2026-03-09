/**
 * Cloud Run API — Vendasta Ads
 *
 * Entrypoint for the Express application.
 * Port 3001 matches the Vite dev-server proxy target in client/vite.config.ts.
 *
 * Middleware stack (applied in order):
 *   helmet    — sets security-related HTTP headers
 *   cors      — allows requests from the Vite dev origin
 *   morgan    — HTTP request logging
 *   compression — gzip responses
 *   express.json — parses JSON request bodies
 *   rateLimiter  — 200 req / 15 min per IP (global guard)
 *   requireAuth  — validates Firebase ID token (all /api/* routes)
 *
 * Routes:
 *   /api/settings/datasources  — data-source CRUD + OAuth connect/disconnect
 *   /api/auth/oauth            — OAuth start / callback (no auth required)
 *   /api/reports               — report CRUD + analytics query
 *   /api/home                  — home dashboard summary
 *   /api/ads                   — ad metadata lookup
 *   /api/boards                — board CRUD
 *   /health                    — Cloud Run health check (no auth)
 */

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';

import { requireAuth } from './middleware/auth.js';
import datasourcesRouter from './routes/datasources.js';
import oauthRouter from './routes/oauth.js';
import reportsRouter from './routes/reports.js';
import homeRouter from './routes/home.js';
import adsRouter from './routes/ads.js';
import boardsRouter from './routes/boards.js';

const app = express();
const PORT = parseInt(process.env.PORT ?? '3001', 10);
const isDev = process.env.NODE_ENV !== 'production';

// ─── Security & utility middleware ────────────────────────────────────────────

app.set('trust proxy', 1);  // Cloud Run sits behind Google's LB

app.use(helmet({
  // Allow cross-origin resources needed by the SPA
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

app.use(cors({
  origin: isDev
    ? ['http://localhost:5173', 'http://localhost:4173']
    : (process.env.ALLOWED_ORIGIN ?? 'https://ads.vendasta.com'),
  credentials: true,
}));

app.use(morgan(isDev ? 'dev' : 'combined'));
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));

// ─── Rate limiting ────────────────────────────────────────────────────────────

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});
app.use(limiter);

// ─── Health check (no auth — required by Cloud Run) ───────────────────────────

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', ts: new Date().toISOString() });
});

// ─── OAuth routes (unauthenticated — the user is logging IN here) ─────────────

app.use('/api/auth/oauth', oauthRouter);

// ─── All other /api routes require a valid Firebase ID token ─────────────────

app.use('/api', requireAuth);

app.use('/api/settings/datasources', datasourcesRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/home', homeRouter);
app.use('/api/ads', adsRouter);
app.use('/api/boards', boardsRouter);

// ─── 404 handler ─────────────────────────────────────────────────────────────

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// ─── Global error handler ─────────────────────────────────────────────────────

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const message = err instanceof Error ? err.message : 'Internal server error';
  const status  = (err as { status?: number }).status ?? 500;
  console.error('[server] Unhandled error:', err);
  res.status(status).json({ error: message });
});

// ─── Start ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`[server] Vendasta Ads API listening on port ${PORT} (${process.env.NODE_ENV ?? 'development'})`);
});

export default app;
