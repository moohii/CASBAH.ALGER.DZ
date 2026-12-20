'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');
const { defaultContent } = require('./default-content');
const { normalizeContent } = require('./content');

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(__dirname, '..', 'data');

fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, 'portfolio.db');
const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  PRAGMA busy_timeout = 5000;

  CREATE TABLE IF NOT EXISTS content (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    created_at TEXT NOT NULL,
    password_changed_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
    csrf TEXT NOT NULL,
    created_at TEXT NOT NULL,
    last_seen_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    ip_hash TEXT,
    user_agent TEXT
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    created_at TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    ip_hash TEXT
  );

  CREATE TABLE IF NOT EXISTS rate_limits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bucket TEXT NOT NULL,
    key_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_rate_limits_lookup
    ON rate_limits(bucket, key_hash, created_at);
  CREATE INDEX IF NOT EXISTS idx_sessions_expiry
    ON sessions(expires_at);
  CREATE INDEX IF NOT EXISTS idx_messages_created
    ON messages(created_at DESC);
`);

let contentCache = null;

function nowIso() {
  return new Date().toISOString();
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function getSessionSecret() {
  const envSecret = process.env.SESSION_SECRET;
  if (envSecret && envSecret.length >= 32) return envSecret;
  const secretPath = path.join(DATA_DIR, '.session-secret');
  if (fs.existsSync(secretPath)) {
    return fs.readFileSync(secretPath, 'utf8').trim();
  }
  const secret = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(secretPath, secret, { mode: 0o600 });
  return secret;
}

const SESSION_SECRET = getSessionSecret();

function hashIp(ip) {
  return crypto
    .createHash('sha256')
    .update(`${SESSION_SECRET}:${ip || 'unknown'}`)
    .digest('hex');
}

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
}

function createAdmin(username, password) {
  const cleanUsername = String(username || '').trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,40}$/.test(cleanUsername)) {
    throw new Error('Invalid administrator username.');
  }
  if (typeof password !== 'string' || password.length < 12) {
    throw new Error('Administrator password must be at least 12 characters.');
  }
  const salt = crypto.randomBytes(24).toString('hex');
  const hash = hashPassword(password, salt);
  const timestamp = nowIso();
  db.prepare(
    `INSERT INTO admins (username, password_hash, password_salt, created_at, password_changed_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(cleanUsername, hash, salt, timestamp, timestamp);
  return cleanUsername;
}

function getAdminByUsername(username) {
  return db.prepare('SELECT * FROM admins WHERE username = ?').get(String(username || '').trim().toLowerCase());
}

function getAdminById(id) {
  return db.prepare('SELECT id, username, created_at, password_changed_at FROM admins WHERE id = ?').get(id);
}

function countAdmins() {
  return Number(db.prepare('SELECT COUNT(*) AS count FROM admins').get().count);
}

function verifyAdmin(username, password) {
  const admin = getAdminByUsername(username);
  if (!admin) return null;
  const supplied = Buffer.from(hashPassword(String(password || ''), admin.password_salt), 'hex');
  const expected = Buffer.from(admin.password_hash, 'hex');
  if (supplied.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(supplied, expected)) return null;
  return admin;
}

function changeAdminPassword(adminId, currentPassword, newPassword) {
  const admin = db.prepare('SELECT * FROM admins WHERE id = ?').get(adminId);
  if (!admin) return false;
  const supplied = Buffer.from(hashPassword(String(currentPassword || ''), admin.password_salt), 'hex');
  const expected = Buffer.from(admin.password_hash, 'hex');
  if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) return false;
  if (typeof newPassword !== 'string' || newPassword.length < 12) {
    throw new Error('The new password must be at least 12 characters.');
  }
  const salt = crypto.randomBytes(24).toString('hex');
  const hash = hashPassword(newPassword, salt);
  db.prepare(
    'UPDATE admins SET password_hash = ?, password_salt = ?, password_changed_at = ? WHERE id = ?'
  ).run(hash, salt, nowIso(), adminId);
  db.prepare('DELETE FROM sessions WHERE admin_id = ?').run(adminId);
  return true;
}

function ensureAdmin() {
  if (countAdmins() > 0) return null;
  const username = (process.env.ADMIN_USERNAME || 'youcef').trim().toLowerCase();
  const generated = !process.env.ADMIN_PASSWORD;
  const password = process.env.ADMIN_PASSWORD || crypto.randomBytes(18).toString('base64url');
  createAdmin(username, password);
  const credentialsPath = path.join(DATA_DIR, 'admin-credentials.txt');
  const content = [
    'Youcef Portfolio - administrator credentials',
    '',
    `Username: ${username}`,
    `Password: ${password}`,
    '',
    'Sign in at /admin and change this password immediately in Settings.',
    `Created: ${nowIso()}`,
    ''
  ].join('\n');
  fs.writeFileSync(credentialsPath, content, { mode: 0o600 });
  if (generated) {
    console.log('\nAdministrator account created.');
    console.log(`Username: ${username}`);
    console.log(`Password: ${password}`);
    console.log(`Saved to: ${credentialsPath}\n`);
  }
  return { username, password, credentialsPath };
}

function createSession(adminId, ip, userAgent) {
  const token = crypto.randomBytes(32).toString('base64url');
  const csrf = crypto.randomBytes(32).toString('hex');
  const created = nowIso();
  const expires = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
  db.prepare(
    `INSERT INTO sessions (token_hash, admin_id, csrf, created_at, last_seen_at, expires_at, ip_hash, user_agent)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(hashToken(token), adminId, csrf, created, created, expires, hashIp(ip), String(userAgent || '').slice(0, 300));
  return { token, csrf, expiresAt: expires };
}

function getSession(token) {
  if (!token || typeof token !== 'string') return null;
  const tokenHash = hashToken(token);
  const session = db.prepare(
    `SELECT s.*, a.username
     FROM sessions s JOIN admins a ON a.id = s.admin_id
     WHERE s.token_hash = ?`
  ).get(tokenHash);
  if (!session) return null;
  if (new Date(session.expires_at).getTime() <= Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    return null;
  }
  // Throttle last_seen updates to once every ten minutes.
  const lastSeen = new Date(session.last_seen_at).getTime();
  if (Date.now() - lastSeen > 10 * 60 * 1000) {
    db.prepare('UPDATE sessions SET last_seen_at = ? WHERE token_hash = ?').run(nowIso(), tokenHash);
  }
  return {
    tokenHash,
    adminId: session.admin_id,
    username: session.username,
    csrf: session.csrf,
    expiresAt: session.expires_at
  };
}

function deleteSession(token) {
  if (!token) return;
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
}

function cleanupSessions() {
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(nowIso());
}

function recordRateLimit(bucket, key, windowMs) {
  const keyHash = hashIp(key);
  const cutoff = new Date(Date.now() - windowMs).toISOString();
  db.prepare('DELETE FROM rate_limits WHERE created_at < ?').run(cutoff);
  db.prepare('INSERT INTO rate_limits (bucket, key_hash, created_at) VALUES (?, ?, ?)')
    .run(bucket, keyHash, nowIso());
  return keyHash;
}

function countRateLimit(bucket, key, windowMs) {
  const keyHash = hashIp(key);
  const cutoff = new Date(Date.now() - windowMs).toISOString();
  return Number(
    db.prepare(
      'SELECT COUNT(*) AS count FROM rate_limits WHERE bucket = ? AND key_hash = ? AND created_at >= ?'
    ).get(bucket, keyHash, cutoff).count
  );
}

function clearRateLimit(bucket, key) {
  db.prepare('DELETE FROM rate_limits WHERE bucket = ? AND key_hash = ?').run(bucket, hashIp(key));
}

function getContent() {
  if (contentCache) return contentCache;
  const row = db.prepare('SELECT json, updated_at FROM content WHERE id = 1').get();
  if (!row) {
    const normalized = normalizeContent(defaultContent);
    const updatedAt = nowIso();
    db.prepare('INSERT INTO content (id, json, updated_at) VALUES (1, ?, ?)')
      .run(JSON.stringify(normalized), updatedAt);
    contentCache = { data: normalized, updatedAt };
    return contentCache;
  }
  let parsed;
  try {
    parsed = JSON.parse(row.json);
  } catch {
    parsed = defaultContent;
  }
  contentCache = { data: normalizeContent(parsed), updatedAt: row.updated_at };
  return contentCache;
}

function saveContent(content) {
  const normalized = normalizeContent(content);
  const updatedAt = nowIso();
  db.prepare(
    `INSERT INTO content (id, json, updated_at) VALUES (1, ?, ?)
     ON CONFLICT(id) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at`
  ).run(JSON.stringify(normalized), updatedAt);
  contentCache = { data: normalized, updatedAt };
  return contentCache;
}

function createMessage({ name, email, subject, message, ip }) {
  const info = db.prepare(
    `INSERT INTO messages (name, email, subject, message, created_at, ip_hash)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(name, email, subject, message, nowIso(), hashIp(ip));
  return Number(info.lastInsertRowid);
}

function listMessages() {
  return db.prepare(
    `SELECT id, name, email, subject, message, created_at, is_read
     FROM messages ORDER BY created_at DESC LIMIT 200`
  ).all();
}

function getMessage(id) {
  return db.prepare('SELECT * FROM messages WHERE id = ?').get(id);
}

function markMessage(id, isRead) {
  db.prepare('UPDATE messages SET is_read = ? WHERE id = ?').run(isRead ? 1 : 0, id);
}

function deleteMessage(id) {
  db.prepare('DELETE FROM messages WHERE id = ?').run(id);
}

function unreadMessageCount() {
  return Number(db.prepare('SELECT COUNT(*) AS count FROM messages WHERE is_read = 0').get().count);
}

function stats() {
  return {
    messages: Number(db.prepare('SELECT COUNT(*) AS count FROM messages').get().count),
    unread: unreadMessageCount(),
    admins: countAdmins()
  };
}

module.exports = {
  DATA_DIR,
  DB_PATH,
  ensureAdmin,
  verifyAdmin,
  createAdmin,
  changeAdminPassword,
  getAdminById,
  getSession,
  createSession,
  deleteSession,
  cleanupSessions,
  recordRateLimit,
  countRateLimit,
  clearRateLimit,
  getContent,
  saveContent,
  createMessage,
  listMessages,
  getMessage,
  markMessage,
  deleteMessage,
  unreadMessageCount,
  stats,
  hashIp,
  nowIso
};
