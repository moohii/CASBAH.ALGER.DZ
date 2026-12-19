/* =====================================================================
   CASBAH ALGER · Service Worker (PWA)
   - precaches the app shell
   - network-first for page navigations (with offline fallback)
   - stale-while-revalidate for same-origin assets
   Bump VERSION whenever shell files change.
   ===================================================================== */
const VERSION = 'v3';
const SHELL = 'casbah-shell-' + VERSION;
const RUNTIME = 'casbah-runtime-' + VERSION;

const SHELL_FILES = [
  './index.html',
  './archive.html',
  './approach.html',
  './contact.html',
  './style.css',
  './phase2/home.css',
  './phase2/home.js',
  './phase3/archive.css',
  './phase3/search.js',
  './phase3/archive-data.js',
  './siteui.js',
  './hud.js',
  './ring.js',
  './manifest.webmanifest',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/icons/apple-touch-icon.png'
];

const OFFLINE_HTML = '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">'
  + '<meta name="viewport" content="width=device-width,initial-scale=1"><title>غير متصل — القصبة القلعة</title>'
  + '<style>body{background:#0C0C0C;color:#EDE8DC;font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center}'
  + 'p{max-width:30ch;line-height:1.8}main{padding:24px}a{color:#C8A96A}</style></head>'
  + '<body><main><h1>القصبة القلعة</h1><p>لا يوجد اتصال بالإنترنت، وهذه الصفحة ليست محفوظة بعد.</p>'
  + '<p><a href="./index.html">العودة إلى الصفحة الرئيسية</a></p></main></body></html>';

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    // one failure must not abort the whole install
    await Promise.allSettled(SHELL_FILES.map(url => cache.add(new Request(url, { cache: 'reload' }))));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== SHELL && k !== RUNTIME).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (req.headers.has('range')) return; // let the browser handle media ranges
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // fonts, APIs, GTM: untouched

  // ---- page navigations: network first, offline fallback ----
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const key = new Request(url.origin + url.pathname);
      const fallback = async () =>
        (await caches.match(key, { ignoreSearch: true }))
        || (await caches.match('./index.html'))
        || new Response(OFFLINE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) {
          const cache = await caches.open(RUNTIME);
          cache.put(key, fresh.clone()).catch(() => {});
          return fresh;
        }
        // a proxy/server error (5xx) is effectively "offline": prefer the cached page
        if (!fresh || fresh.status >= 500) {
          const cached = await fallback();
          if (cached) return cached;
        }
        return fresh;
      } catch (e) {
        return fallback();
      }
    })());
    return;
  }

  // ---- assets: stale-while-revalidate ----
  event.respondWith((async () => {
    const cached = await caches.match(req, { ignoreSearch: true });
    const network = fetch(req).then(async res => {
      if (res && res.ok) {
        const cache = await caches.open(RUNTIME);
        cache.put(req, res.clone()).catch(() => {});
      }
      return res;
    }).catch(() => null);
    if (cached) return cached;
    const res = await network;
    return res || new Response('', { status: 504, statusText: 'Offline' });
  })());
});
