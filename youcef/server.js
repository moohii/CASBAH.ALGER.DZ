'use strict';

const http = require('http');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');

const db = require('./lib/db');
const { getUi } = require('./lib/i18n');
const { normalizeContent, findPrivacyRisks, cleanEmail, singleLine, text } = require('./lib/content');
const { renderHome, renderPrivacy, renderError, localeHome, PRIVACY_PATHS } = require('./lib/render');
const { generateCvPdf } = require('./lib/pdf');

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const ASSETS_DIR = path.join(PUBLIC_DIR, 'assets');
const UPLOADS_DIR = path.join(db.DATA_DIR, 'uploads');
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const TRUST_PROXY = process.env.TRUST_PROXY === '1';
const COOKIE_NAME = 'yfp_session';
const SESSION_SECONDS = 12 * 60 * 60;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

/* --------------------------------------------------------------------------
   Startup / assets
   -------------------------------------------------------------------------- */
function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

let ASSET_VERSION = '1';
try {
  ASSET_VERSION = sha256(
    fs.readFileSync(path.join(ASSETS_DIR, 'styles.css')) +
    fs.readFileSync(path.join(ASSETS_DIR, 'app.js')) +
    fs.readFileSync(path.join(ASSETS_DIR, 'admin.css')) +
    fs.readFileSync(path.join(ASSETS_DIR, 'admin.js'))
  ).slice(0, 12);
} catch {
  ASSET_VERSION = sha256(String(Date.now())).slice(0, 12);
}

db.ensureAdmin();
db.cleanupSessions();
const cleanupTimer = setInterval(() => db.cleanupSessions(), 60 * 60 * 1000);
cleanupTimer.unref();

/* --------------------------------------------------------------------------
   Utilities
   -------------------------------------------------------------------------- */
class HttpError extends Error {
  constructor(status, message, code = '') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function nowIso() {
  return new Date().toISOString();
}

function isSecureRequest(req) {
  if (req.socket && req.socket.encrypted) return true;
  if (TRUST_PROXY) {
    const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
    if (proto === 'https') return true;
  }
  return false;
}

function getClientIp(req) {
  if (TRUST_PROXY) {
    const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    if (forwarded) return forwarded;
  }
  return String(req.socket.remoteAddress || 'unknown').replace(/^::ffff:/, '');
}

function getBaseUrl(req) {
  const configured = String(process.env.SITE_URL || '').trim().replace(/\/+$/, '');
  if (configured) return configured;
  const proto = isSecureRequest(req) ? 'https' : 'http';
  return `${proto}://${req.headers.host || `localhost:${PORT}`}`;
}

function checkOrigin(req) {
  const origin = String(req.headers.origin || '').trim();
  if (!origin) return true;
  let parsed;
  try {
    parsed = new URL(origin);
  } catch {
    return false;
  }
  const host = String(req.headers.host || '').toLowerCase();
  if (parsed.host.toLowerCase() === host) return true;
  const configured = String(process.env.SITE_URL || '').trim().replace(/\/+$/, '');
  if (configured && origin === configured) return true;
  return false;
}

function parseCookies(header) {
  const cookies = {};
  String(header || '').split(';').forEach((part) => {
    const index = part.indexOf('=');
    if (index === -1) return;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (!key) return;
    try {
      cookies[key] = decodeURIComponent(value);
    } catch {
      cookies[key] = value;
    }
  });
  return cookies;
}

function getSessionToken(req) {
  return parseCookies(req.headers.cookie || '')[COOKIE_NAME] || '';
}

function cookieAttributes(req) {
  const secure = isSecureRequest(req) ? '; Secure' : '';
  return `Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_SECONDS}${secure}`;
}

function setSessionCookie(res, req, token) {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=${encodeURIComponent(token)}; ${cookieAttributes(req)}`);
}

function clearSessionCookie(res, req) {
  const secure = isSecureRequest(req) ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`);
}

function getAuth(req) {
  return db.getSession(getSessionToken(req));
}

function requireAuth(req, res) {
  const session = getAuth(req);
  if (!session) {
    sendJson(res, 401, { authenticated: false, error: 'Please sign in to continue.' });
    return null;
  }
  return session;
}

function requireCsrf(req, res, session) {
  if (!checkOrigin(req)) {
    sendJson(res, 403, { error: 'Request origin could not be verified.' });
    return false;
  }
  const supplied = String(req.headers['x-csrf-token'] || '');
  const expected = String(session.csrf || '');
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  if (!a.length || a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    sendJson(res, 403, { error: 'Security token expired. Please refresh and try again.' });
    return false;
  }
  return true;
}

function setSecurityHeaders(res, { nonce = '', secure = false, html = false } = {}) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  if (secure) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  if (html) {
    const scriptNonce = nonce ? ` 'nonce-${nonce}'` : '';
    let csp = [
      "default-src 'self'",
      `script-src 'self'${scriptNonce}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self'",
      "connect-src 'self'",
      "manifest-src 'self'",
      "media-src 'none'",
      "object-src 'none'",
      "base-uri 'none'",
      "form-action 'self'",
      "frame-ancestors 'none'"
    ].join('; ');
    if (secure) csp += '; upgrade-insecure-requests';
    res.setHeader('Content-Security-Policy', csp);
  }
}

function sendHtml(res, req, status, html, nonce, { noStore = false } = {}) {
  const secure = isSecureRequest(req);
  setSecurityHeaders(res, { nonce, secure, html: true });
  res.statusCode = status;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', noStore ? 'no-store, max-age=0' : 'public, max-age=0, must-revalidate');
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  res.end(html);
}

function sendJson(res, status, payload) {
  setSecurityHeaders(res);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.end(JSON.stringify(payload));
}

function redirect(res, location, status = 303) {
  res.statusCode = status;
  res.setHeader('Location', location);
  res.setHeader('Cache-Control', 'no-store');
  res.end();
}

function readBody(req, limit = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let done = false;
    req.on('data', (chunk) => {
      if (done) return;
      size += chunk.length;
      if (size > limit) {
        done = true;
        reject(new HttpError(413, 'Request body is too large.'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (done) return;
      resolve(Buffer.concat(chunks));
    });
    req.on('error', (error) => {
      if (done) return;
      done = true;
      reject(error);
    });
  });
}

async function readJson(req, limit = 1024 * 1024) {
  const raw = await readBody(req, limit);
  if (!raw.length) return {};
  let parsed;
  try {
    parsed = JSON.parse(raw.toString('utf8'));
  } catch {
    throw new HttpError(400, 'Invalid JSON request body.');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new HttpError(400, 'Request body must be a JSON object.');
  }
  return parsed;
}

async function readForm(req, limit = 64 * 1024) {
  const raw = await readBody(req, limit);
  const params = new URLSearchParams(raw.toString('utf8'));
  const result = {};
  for (const [key, value] of params.entries()) {
    if (!(key in result)) result[key] = value;
  }
  return result;
}

function wantsJson(req) {
  return String(req.headers.accept || '').includes('application/json') ||
    String(req.headers['content-type'] || '').includes('application/json');
}

function xmlEscape(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/* --------------------------------------------------------------------------
   Static files
   -------------------------------------------------------------------------- */
const MIME = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.html': 'text/html; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.ico': 'image/x-icon'
};

const gzipCache = new Map();

function safeJoin(root, relative) {
  const clean = String(relative || '').replace(/\\/g, '/').replace(/\0/g, '');
  if (!clean || clean.includes('..')) return null;
  const rootResolved = path.resolve(root);
  const target = path.resolve(rootResolved, clean);
  if (!target.startsWith(rootResolved + path.sep)) return null;
  return target;
}

async function serveStatic(req, res, root, relative, { immutable = false } = {}) {
  const filePath = safeJoin(root, relative);
  if (!filePath) return false;
  let stat;
  try {
    stat = await fsp.stat(filePath);
  } catch {
    return false;
  }
  if (!stat.isFile()) return false;
  const ext = path.extname(filePath).toLowerCase();
  const type = MIME[ext] || 'application/octet-stream';
  const etag = `"${stat.mtimeMs.toString(16)}-${stat.size.toString(16)}"`;
  res.setHeader('ETag', etag);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Cache-Control', immutable
    ? 'public, max-age=31536000, immutable'
    : 'public, max-age=3600');
  res.setHeader('Content-Type', type);

  if (String(req.headers['if-none-match'] || '') === etag) {
    res.statusCode = 304;
    res.end();
    return true;
  }

  let data = await fsp.readFile(filePath);
  const acceptsGzip = /\bgzip\b/.test(String(req.headers['accept-encoding'] || ''));
  const compressible = /^(text\/|application\/(json|xml|manifest\+json)|image\/svg\+xml)/.test(type) ||
    ext === '.svg' || ext === '.webmanifest' || ext === '.xml';
  if (acceptsGzip && compressible && data.length > 900) {
    const key = `${filePath}:${stat.mtimeMs}:${stat.size}`;
    let compressed = gzipCache.get(key);
    if (!compressed) {
      compressed = zlib.gzipSync(data, { level: 6 });
      if (gzipCache.size > 80) gzipCache.clear();
      gzipCache.set(key, compressed);
    }
    data = compressed;
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Vary', 'Accept-Encoding');
  }
  res.setHeader('Content-Length', String(data.length));
  res.statusCode = 200;
  if (req.method === 'HEAD') {
    res.end();
    return true;
  }
  res.end(data);
  return true;
}

/* --------------------------------------------------------------------------
   Public pages
   -------------------------------------------------------------------------- */
function nonce() {
  return crypto.randomBytes(16).toString('base64');
}

function publicPage(req, res, locale, { privacy = false } = {}) {
  const { data, updatedAt } = db.getContent();
  const baseUrl = getBaseUrl(req);
  const requestNonce = nonce();
  const url = new URL(req.url, baseUrl);
  const query = Object.fromEntries(url.searchParams.entries());
  const html = privacy
    ? renderPrivacy({ content: data, locale, baseUrl, assetVersion: ASSET_VERSION, cspNonce: requestNonce, updatedAt })
    : renderHome({ content: data, locale, baseUrl, assetVersion: ASSET_VERSION, cspNonce: requestNonce, query, updatedAt });
  sendHtml(res, req, 200, html, requestNonce);
}

function errorPage(req, res, status = 404, locale = 'en') {
  const { data, updatedAt } = db.getContent();
  const baseUrl = getBaseUrl(req);
  const requestNonce = nonce();
  const html = renderError({
    content: data,
    locale,
    baseUrl,
    assetVersion: ASSET_VERSION,
    cspNonce: requestNonce,
    status
  });
  sendHtml(res, req, status, html, requestNonce);
}

async function handleCv(req, res, url) {
  const lang = url.searchParams.get('lang') === 'fr' ? 'fr' : 'en';
  const { data, updatedAt } = db.getContent();
  const pdf = await generateCvPdf(data, lang, updatedAt);
  setSecurityHeaders(res, { secure: isSecureRequest(req) });
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="Youcef-Professional-CV.pdf"');
  res.setHeader('Content-Length', String(pdf.length));
  res.setHeader('Cache-Control', 'private, max-age=0, must-revalidate');
  res.end(pdf);
}

function handleManifest(req, res) {
  const manifest = {
    name: 'Youcef — Professional Portfolio',
    short_name: 'Youcef',
    description: 'The professional portfolio of Youcef, an Algerian professional based in Ireland.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#f7f4ed',
    theme_color: '#08352a',
    lang: 'en-IE',
    icons: [
      { src: '/assets/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/assets/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }
    ]
  };
  setSecurityHeaders(res);
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.end(JSON.stringify(manifest));
}

function handleRobots(req, res) {
  const baseUrl = getBaseUrl(req);
  const body = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${baseUrl}/sitemap.xml\n`;
  setSecurityHeaders(res);
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.end(body);
}

function handleSitemap(req, res) {
  const baseUrl = getBaseUrl(req);
  const { updatedAt } = db.getContent();
  const lastmod = (updatedAt || nowIso()).slice(0, 10);
  const pages = [
    { path: '/', priority: '1.0' },
    { path: '/fr/', priority: '0.9' },
    { path: '/ar/', priority: '0.9' },
    { path: '/privacy', priority: '0.2' },
    { path: '/fr/privacy', priority: '0.2' },
    { path: '/ar/privacy', priority: '0.2' }
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((page) => `  <url><loc>${xmlEscape(baseUrl + page.path)}</loc><lastmod>${lastmod}</lastmod><changefreq>monthly</changefreq><priority>${page.priority}</priority></url>`).join('\n')}
</urlset>\n`;
  setSecurityHeaders(res);
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.end(body);
}

/* --------------------------------------------------------------------------
   Contact
   -------------------------------------------------------------------------- */
async function handleContact(req, res) {
  const ip = getClientIp(req);
  const json = wantsJson(req);
  const contentType = String(req.headers['content-type'] || '');
  let body;
  try {
    if (contentType.includes('application/json')) {
      body = await readJson(req, 32 * 1024);
    } else {
      body = await readForm(req, 64 * 1024);
    }
  } catch (error) {
    if (json) {
      sendJson(res, error.status || 400, { error: error.message || 'Invalid submission.' });
    } else {
      redirect(res, '/?error=1#contact');
    }
    return;
  }

  const lang = ['en', 'fr', 'ar'].includes(String(body.lang || '')) ? String(body.lang) : 'en';
  const fail = (message, status = 400) => {
    if (json) sendJson(res, status, { error: message });
    else redirect(res, `${localeHome(lang)}?error=1#contact`);
  };

  // Honeypot: behave as success for bots without storing anything.
  if (String(body.website || '').trim()) {
    if (json) sendJson(res, 200, { ok: true });
    else redirect(res, `${localeHome(lang)}?sent=1#contact`);
    return;
  }

  if (db.countRateLimit('contact', ip, 10 * 60 * 1000) >= 5) {
    fail('Too many messages. Please try again in a few minutes.', 429);
    return;
  }

  const name = singleLine(body.name, 100);
  const email = cleanEmail(body.email);
  const subject = singleLine(body.subject, 150);
  const message = text(body.message, 5000);
  const consent = body.consent === '1' || body.consent === 'on' || body.consent === true;

  if (name.length < 2) return fail('Please enter your full name.');
  if (!email) return fail('Please enter a valid email address.');
  if (message.length < 20) return fail('Please write a little more in your message.');
  if (!consent) return fail('Please confirm your consent before sending.');

  db.recordRateLimit('contact', ip, 10 * 60 * 1000);
  db.createMessage({ name, email, subject, message, ip });

  if (json) {
    sendJson(res, 200, {
      ok: true,
      message: 'Thank you. Your message has been received and I will respond as soon as possible.'
    });
  } else {
    redirect(res, `${localeHome(lang)}?sent=1#contact`);
  }
}

/* --------------------------------------------------------------------------
   Admin API
   -------------------------------------------------------------------------- */
async function handleLogin(req, res) {
  if (!checkOrigin(req)) {
    sendJson(res, 403, { error: 'Request origin could not be verified.' });
    return;
  }
  const ip = getClientIp(req);
  if (db.countRateLimit('login', ip, 15 * 60 * 1000) >= 8) {
    sendJson(res, 429, { error: 'Too many sign-in attempts. Please wait 15 minutes.' });
    return;
  }
  const body = await readJson(req, 16 * 1024);
  db.recordRateLimit('login', ip, 15 * 60 * 1000);
  const username = String(body.username || '');
  const password = String(body.password || '');
  if (!username || !password) {
    sendJson(res, 400, { error: 'Please enter your username and password.' });
    return;
  }
  const admin = db.verifyAdmin(username, password);
  if (!admin) {
    sendJson(res, 401, { error: 'The username or password is incorrect.' });
    return;
  }
  db.clearRateLimit('login', ip);
  const session = db.createSession(admin.id, ip, req.headers['user-agent']);
  setSessionCookie(res, req, session.token);
  sendJson(res, 200, {
    authenticated: true,
    username: admin.username,
    csrf: session.csrf,
    expiresAt: session.expiresAt
  });
}

function handleSession(req, res) {
  const session = getAuth(req);
  if (!session) {
    sendJson(res, 401, { authenticated: false });
    return;
  }
  sendJson(res, 200, {
    authenticated: true,
    username: session.username,
    csrf: session.csrf,
    expiresAt: session.expiresAt
  });
}

function handleLogout(req, res) {
  if (!checkOrigin(req)) {
    sendJson(res, 403, { error: 'Request origin could not be verified.' });
    return;
  }
  db.deleteSession(getSessionToken(req));
  clearSessionCookie(res, req);
  sendJson(res, 200, { ok: true });
}

function handleAdminContentGet(req, res) {
  const session = requireAuth(req, res);
  if (!session) return;
  const { data, updatedAt } = db.getContent();
  sendJson(res, 200, {
    content: data,
    updatedAt,
    stats: db.stats(),
    admin: { username: session.username }
  });
}

async function handleAdminContentPut(req, res) {
  const session = requireAuth(req, res);
  if (!session) return;
  if (!requireCsrf(req, res, session)) return;
  const body = await readJson(req, 2 * 1024 * 1024);
  if (!body.content || typeof body.content !== 'object' || Array.isArray(body.content)) {
    sendJson(res, 400, { error: 'The content payload is invalid.' });
    return;
  }
  const normalized = normalizeContent(body.content);
  if (normalized.shared.photo) {
    const photo = String(normalized.shared.photo);
    if (!/^\/(?:uploads|assets)\/[A-Za-z0-9._/-]+$/.test(photo) || photo.includes('..')) {
      sendJson(res, 400, { error: 'The portrait image path is not valid. Please upload the image again.' });
      return;
    }
  }
  const warnings = findPrivacyRisks(normalized);
  if (warnings.length && body.privacyConfirmed !== true) {
    sendJson(res, 422, {
      error: 'privacy',
      message: 'Sensitive personal information may have been detected. Please review the highlighted content before publishing.',
      warnings
    });
    return;
  }
  const saved = db.saveContent(normalized);
  sendJson(res, 200, {
    ok: true,
    content: saved.data,
    updatedAt: saved.updatedAt,
    warnings: warnings.length ? warnings : []
  });
}

function handleAdminMessagesGet(req, res) {
  const session = requireAuth(req, res);
  if (!session) return;
  const messages = db.listMessages().map((message) => ({
    id: message.id,
    name: message.name,
    email: message.email,
    subject: message.subject,
    message: message.message,
    createdAt: message.created_at,
    isRead: Boolean(message.is_read)
  }));
  sendJson(res, 200, { messages });
}

async function handleAdminMessageAction(req, res, id, method) {
  const session = requireAuth(req, res);
  if (!session) return;
  if (!requireCsrf(req, res, session)) return;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    sendJson(res, 400, { error: 'Invalid message identifier.' });
    return;
  }
  const existing = db.getMessage(numericId);
  if (!existing) {
    sendJson(res, 404, { error: 'Message not found.' });
    return;
  }
  if (method === 'DELETE') {
    db.deleteMessage(numericId);
    sendJson(res, 200, { ok: true });
    return;
  }
  const body = await readJson(req, 8 * 1024);
  db.markMessage(numericId, Boolean(body.isRead));
  sendJson(res, 200, { ok: true });
}

async function handleAdminPassword(req, res) {
  const session = requireAuth(req, res);
  if (!session) return;
  if (!requireCsrf(req, res, session)) return;
  const body = await readJson(req, 16 * 1024);
  const currentPassword = String(body.currentPassword || '');
  const newPassword = String(body.newPassword || '');
  if (newPassword.length < 12) {
    sendJson(res, 400, { error: 'The new password must be at least 12 characters.' });
    return;
  }
  let changed = false;
  try {
    changed = db.changeAdminPassword(session.adminId, currentPassword, newPassword);
  } catch (error) {
    sendJson(res, 400, { error: error.message });
    return;
  }
  if (!changed) {
    sendJson(res, 401, { error: 'Your current password is incorrect.' });
    return;
  }
  clearSessionCookie(res, req);
  sendJson(res, 200, { ok: true, message: 'Password changed. Please sign in again.' });
}

function detectImage(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', type: 'image/jpeg' };
  }
  if (buffer.length >= 8 && buffer.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return { ext: 'png', type: 'image/png' };
  }
  if (buffer.length >= 12 && buffer.slice(0, 4).toString('ascii') === 'RIFF' && buffer.slice(8, 12).toString('ascii') === 'WEBP') {
    return { ext: 'webp', type: 'image/webp' };
  }
  return null;
}

async function handleAdminUpload(req, res) {
  const session = requireAuth(req, res);
  if (!session) return;
  if (!requireCsrf(req, res, session)) return;
  const body = await readJson(req, 6 * 1024 * 1024);
  const dataUrl = String(body.dataUrl || '');
  const match = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!match) {
    sendJson(res, 400, { error: 'Please upload a JPEG, PNG or WebP image.' });
    return;
  }
  const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
  if (buffer.length < 1024 || buffer.length > 3 * 1024 * 1024) {
    sendJson(res, 400, { error: 'The image must be between 1 KB and 3 MB.' });
    return;
  }
  const type = detectImage(buffer);
  if (!type) {
    sendJson(res, 400, { error: 'The file does not appear to be a valid image.' });
    return;
  }
  const filename = `portrait-${Date.now()}-${crypto.randomBytes(5).toString('hex')}.${type.ext}`;
  await fsp.writeFile(path.join(UPLOADS_DIR, filename), buffer, { mode: 0o600 });
  sendJson(res, 200, { ok: true, url: `/uploads/${filename}` });
}

/* --------------------------------------------------------------------------
   Router
   -------------------------------------------------------------------------- */
async function route(req, res) {
  const base = `http://${req.headers.host || 'localhost'}`;
  let url;
  try {
    url = new URL(req.url, base);
  } catch {
    errorPage(req, res, 400);
    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    errorPage(req, res, 400);
    return;
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    if (pathname === '/health') {
      sendJson(res, 200, { ok: true, time: nowIso() });
      return;
    }
    if (pathname === '/') {
      publicPage(req, res, 'en');
      return;
    }
    if (pathname === '/en' || pathname === '/en/') {
      redirect(res, '/', 301);
      return;
    }
    if (pathname === '/fr' || pathname === '/fr/') {
      if (pathname === '/fr') { redirect(res, '/fr/', 301); return; }
      publicPage(req, res, 'fr');
      return;
    }
    if (pathname === '/ar' || pathname === '/ar/') {
      if (pathname === '/ar') { redirect(res, '/ar/', 301); return; }
      publicPage(req, res, 'ar');
      return;
    }
    if (pathname === '/privacy') {
      publicPage(req, res, 'en', { privacy: true });
      return;
    }
    if (pathname === '/fr/privacy') {
      publicPage(req, res, 'fr', { privacy: true });
      return;
    }
    if (pathname === '/ar/privacy') {
      publicPage(req, res, 'ar', { privacy: true });
      return;
    }
    if (pathname === '/admin' || pathname === '/admin/') {
      const adminHtml = await fsp.readFile(path.join(PUBLIC_DIR, 'admin.html'), 'utf8');
      sendHtml(res, req, 200, adminHtml, '', { noStore: true });
      return;
    }
    if (pathname === '/cv.pdf') {
      await handleCv(req, res, url);
      return;
    }
    if (pathname === '/manifest.webmanifest') {
      handleManifest(req, res);
      return;
    }
    if (pathname === '/robots.txt') {
      handleRobots(req, res);
      return;
    }
    if (pathname === '/sitemap.xml') {
      handleSitemap(req, res);
      return;
    }
    if (pathname === '/favicon.ico') {
      redirect(res, '/assets/favicon.svg', 301);
      return;
    }
    if (pathname.startsWith('/assets/')) {
      const relative = pathname.slice('/assets/'.length);
      const immutable = url.searchParams.get('v') === ASSET_VERSION;
      const served = await serveStatic(req, res, ASSETS_DIR, relative, { immutable });
      if (!served) errorPage(req, res, 404);
      return;
    }
    if (pathname.startsWith('/uploads/')) {
      const relative = pathname.slice('/uploads/'.length);
      if (!/^[A-Za-z0-9._-]+$/.test(relative)) {
        errorPage(req, res, 404);
        return;
      }
      const served = await serveStatic(req, res, UPLOADS_DIR, relative, { immutable: true });
      if (!served) errorPage(req, res, 404);
      return;
    }
    if (pathname.startsWith('/api/admin/')) {
      if (pathname === '/api/admin/session') {
        handleSession(req, res);
        return;
      }
      if (pathname === '/api/admin/content') {
        handleAdminContentGet(req, res);
        return;
      }
      if (pathname === '/api/admin/messages') {
        handleAdminMessagesGet(req, res);
        return;
      }
      errorPage(req, res, 404);
      return;
    }
    if (pathname.startsWith('/api/')) {
      sendJson(res, 404, { error: 'API endpoint not found.' });
      return;
    }
    errorPage(req, res, 404);
    return;
  }

  if (req.method === 'POST') {
    if (pathname === '/contact') {
      await handleContact(req, res);
      return;
    }
    if (pathname === '/api/admin/login') {
      await handleLogin(req, res);
      return;
    }
    if (pathname === '/api/admin/logout') {
      handleLogout(req, res);
      return;
    }
    if (pathname === '/api/admin/content') {
      await handleAdminContentPut(req, res);
      return;
    }
    if (pathname === '/api/admin/password') {
      await handleAdminPassword(req, res);
      return;
    }
    if (pathname === '/api/admin/upload') {
      await handleAdminUpload(req, res);
      return;
    }
    sendJson(res, 404, { error: 'Endpoint not found.' });
    return;
  }

  if (req.method === 'PUT') {
    if (pathname === '/api/admin/content') {
      await handleAdminContentPut(req, res);
      return;
    }
    sendJson(res, 404, { error: 'Endpoint not found.' });
    return;
  }

  if (req.method === 'PATCH') {
    const messageMatch = pathname.match(/^\/api\/admin\/messages\/(\d+)$/);
    if (messageMatch) {
      await handleAdminMessageAction(req, res, messageMatch[1], 'PATCH');
      return;
    }
    sendJson(res, 404, { error: 'Endpoint not found.' });
    return;
  }

  if (req.method === 'DELETE') {
    const messageMatch = pathname.match(/^\/api\/admin\/messages\/(\d+)$/);
    if (messageMatch) {
      await handleAdminMessageAction(req, res, messageMatch[1], 'DELETE');
      return;
    }
    sendJson(res, 404, { error: 'Endpoint not found.' });
    return;
  }

  sendJson(res, 405, { error: 'Method not allowed.' });
}

async function handler(req, res) {
  try {
    await route(req, res);
  } catch (error) {
    if (res.headersSent) {
      try { res.end(); } catch { /* noop */ }
      return;
    }
    if (error instanceof HttpError) {
      if (String(req.url || '').startsWith('/api/') || wantsJson(req)) {
        sendJson(res, error.status, { error: error.message });
      } else if (error.status === 413) {
        errorPage(req, res, 413);
      } else {
        errorPage(req, res, error.status);
      }
      return;
    }
    console.error('Unhandled request error:', error);
    if (String(req.url || '').startsWith('/api/') || wantsJson(req)) {
      sendJson(res, 500, { error: 'An unexpected error occurred.' });
    } else {
      errorPage(req, res, 500);
    }
  }
}

const server = http.createServer(handler);
server.requestTimeout = 20000;
server.headersTimeout = 12000;
server.keepAliveTimeout = 5000;

server.listen(PORT, HOST, () => {
  const displayHost = HOST === '0.0.0.0' ? 'localhost' : HOST;
  console.log('');
  console.log('  Youcef — Professional Portfolio');
  console.log(`  Public site: http://${displayHost}:${PORT}`);
  console.log(`  Admin:       http://${displayHost}:${PORT}/admin`);
  console.log(`  Environment: ${IS_PRODUCTION ? 'production' : 'development'}`);
  console.log(`  Database:    ${db.DB_PATH}`);
  console.log('');
});

process.on('SIGINT', () => {
  server.close(() => process.exit(0));
});
process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});
