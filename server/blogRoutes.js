import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { INITIAL_BLOG_POSTS } from '../src/data/blogSeed.js';
import {
  seedBlogPostsIfEmpty,
  listBlogPostsDb,
  getBlogPostBySlugDb,
  saveBlogPostDb,
  deleteBlogPostDb,
  checkRateLimit
} from './persistence.js';
import {
  renderBlogIndexHtml,
  renderBlogPostHtml,
  renderDynamicSitemapXml
} from './blogRenderer.js';

const ADMIN_COOKIE_NAME = 'cnp_admin_session';
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

function getAdminPassword() {
  return (process.env.ADMIN_BLOG_PASSWORD || '').trim();
}

function getSigningSecret() {
  const explicit = (process.env.ADMIN_SESSION_SECRET || '').trim();
  if (explicit) return explicit;
  const pwd = getAdminPassword();
  return pwd ? crypto.createHash('sha256').update(`cnp-admin-key:${pwd}`).digest('hex') : '';
}

function sha256Buffer(val) {
  return crypto.createHash('sha256').update(String(val || '')).digest();
}

function verifyPasswordTimingSafe(provided, expected) {
  if (!provided || !expected) return false;
  return crypto.timingSafeEqual(sha256Buffer(provided), sha256Buffer(expected));
}

function createAdminToken() {
  const secret = getSigningSecret();
  if (!secret) return null;
  const exp = Date.now() + TOKEN_TTL_MS;
  const nonce = crypto.randomBytes(12).toString('hex');
  const payload = `${exp}.${nonce}`;
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token) {
  if (!token || typeof token !== 'string') return false;
  const secret = getSigningSecret();
  if (!secret) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp || !nonce || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(`${expStr}.${nonce}`)
    .digest('hex');

  try {
    return crypto.timingSafeEqual(Buffer.from(sig, 'utf8'), Buffer.from(expectedSig, 'utf8'));
  } catch {
    return false;
  }
}

function parseCookies(cookieHeader) {
  const map = {};
  if (!cookieHeader) return map;
  for (const part of String(cookieHeader).split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) map[k] = decodeURIComponent(v);
  }
  return map;
}

function extractAdminToken(req) {
  const auth = req.headers.authorization || '';
  if (auth.toLowerCase().startsWith('bearer ')) {
    return auth.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[ADMIN_COOKIE_NAME] || '';
}

function isRequestAuthenticated(req) {
  if (!getAdminPassword()) return false;
  return verifyAdminToken(extractAdminToken(req));
}

function setAdminCookie(res, req, token) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.floor(TOKEN_TTL_MS / 1000)}`
  ];
  if (isHttps) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearAdminCookie(res) {
  res.setHeader(
    'Set-Cookie',
    `${ADMIN_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
  );
}

function requireAdminAuth(req, res, next) {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'no-store');
  if (!getAdminPassword()) {
    return res.status(503).json({
      error: 'ADMIN_BLOG_PASSWORD is not configured in .env on the server.'
    });
  }
  if (!isRequestAuthenticated(req)) {
    return res.status(401).json({ error: 'Unauthorized. Please log in.' });
  }
  return next();
}

export function registerBlogRoutes(app, { distDir }) {
  // Seed SQLite blog_posts table once if empty
  seedBlogPostsIfEmpty(INITIAL_BLOG_POSTS);

  const jsonParser = express.json({ limit: '1mb' });

  // Prevent search indexing on any /admin or /api/admin route
  app.use(['/admin', '/api/admin'], (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  // ==============================================================
  // PUBLIC BLOG & DYNAMIC SITEMAP API / SSR ROUTES
  // ==============================================================

  app.get('/sitemap.xml', (req, res) => {
    const posts = listBlogPostsDb({ includeDrafts: false });
    const xml = renderDynamicSitemapXml(posts, req);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    return res.status(200).send(xml);
  });

  app.get('/api/blog', (_req, res) => {
    const posts = listBlogPostsDb({ includeDrafts: false });
    return res.json({ ok: true, posts });
  });

  app.get('/api/blog/:slug', (req, res) => {
    const post = getBlogPostBySlugDb(req.params.slug, { includeDrafts: false });
    if (!post) return res.status(404).json({ error: 'Article not found.' });
    return res.json({ ok: true, post });
  });

  // SSR /blog and /:locale/blog (only when dist blog HTML shell exists)
  app.get(
    [
      '/blog', '/blog/',
      '/de/blog', '/de/blog/',
      '/es/blog', '/es/blog/',
      '/pt/blog', '/pt/blog/',
      '/hi/blog', '/hi/blog/',
      '/ar/blog', '/ar/blog/'
    ],
    (req, res, next) => {
      const firstSeg = req.path.split('/')[1];
      const locale = ['de', 'es', 'pt', 'hi', 'ar'].includes(firstSeg) ? firstSeg : 'en';
      const posts = listBlogPostsDb({ includeDrafts: false });
      const html = renderBlogIndexHtml(distDir, posts, req, locale);
      if (!html) return next();
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      return res.status(200).send(html);
    }
  );

  // SSR /blog/:slug
  app.get('/blog/:slug', (req, res, next) => {
    const posts = listBlogPostsDb({ includeDrafts: false });
    const post = posts.find((p) => p.slug === req.params.slug);
    if (!post) {
      const notFoundFile = path.join(distDir, '404.html');
      if (fs.existsSync(notFoundFile)) {
        return res.status(404).sendFile(notFoundFile);
      }
      return next();
    }
    const html = renderBlogPostHtml(distDir, post, posts, req);
    if (!html) return next();
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    return res.status(200).send(html);
  });

  // ==============================================================
  // PROTECTED ADMIN BLOG ROUTES (Hidden — No Links on Website)
  // ==============================================================

  app.get('/api/admin/status', (req, res) => {
    const configured = Boolean(getAdminPassword());
    const authenticated = configured && isRequestAuthenticated(req);
    return res.json({ ok: true, configured, authenticated });
  });

  app.post('/api/admin/login', jsonParser, (req, res) => {
    const ipKey = req.ip || 'unknown';
    const rl = checkRateLimit(ipKey, 'admin_login', 8, 60000);
    if (!rl.allowed) {
      return res.status(429).json({ error: 'Too many login attempts. Please wait a minute.' });
    }

    const expected = getAdminPassword();
    if (!expected) {
      return res.status(503).json({
        error: 'ADMIN_BLOG_PASSWORD is not set in .env on the server.'
      });
    }

    const password = String(req.body?.password || '');
    if (!verifyPasswordTimingSafe(password, expected)) {
      return res.status(401).json({ error: 'Invalid admin password.' });
    }

    const token = createAdminToken();
    setAdminCookie(res, req, token);
    return res.json({ ok: true, token });
  });

  app.post('/api/admin/logout', (_req, res) => {
    clearAdminCookie(res);
    return res.json({ ok: true });
  });

  app.get('/api/admin/posts', requireAdminAuth, (_req, res) => {
    const posts = listBlogPostsDb({ includeDrafts: true });
    return res.json({ ok: true, posts });
  });

  app.post('/api/admin/posts', requireAdminAuth, jsonParser, (req, res) => {
    const result = saveBlogPostDb(req.body || {});
    if (result.error) return res.status(400).json({ error: result.error });
    return res.status(201).json(result);
  });

  app.put('/api/admin/posts/:slug', requireAdminAuth, jsonParser, (req, res) => {
    const result = saveBlogPostDb(req.body || {}, req.params.slug);
    if (result.error) {
      const code = result.error === 'Article not found.' ? 404 : 400;
      return res.status(code).json({ error: result.error });
    }
    return res.json(result);
  });

  app.delete('/api/admin/posts/:slug', requireAdminAuth, (req, res) => {
    const result = deleteBlogPostDb(req.params.slug);
    if (result.error || !result.ok) {
      return res.status(404).json({ error: result.error || 'Article not found.' });
    }
    return res.json({ ok: true });
  });
}
