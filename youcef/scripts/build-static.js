'use strict';

/**
 * Build a fully static version of the portfolio in ./site.
 *
 * - No server, database or admin dashboard is needed to view or host it.
 * - Content is read from content.json (falling back to the built-in defaults).
 * - A CV PDF is generated for English and French.
 *
 * Usage: npm run build
 * Optional: SITE_URL=https://example.com npm run build   (absolute SEO URLs)
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { normalizeContent } = require('../lib/content');
const { defaultContent } = require('../lib/default-content');
const { renderHome, renderPrivacy, renderError } = require('../lib/render');
const { generateCvPdf } = require('../lib/pdf');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'site');
const ASSETS_SRC = path.join(ROOT, 'public', 'assets');
const CONTENT_FILE = path.join(ROOT, 'content.json');

const rawContent = fs.existsSync(CONTENT_FILE)
  ? JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8'))
  : defaultContent;
const content = normalizeContent(rawContent);
const updatedAt = fs.existsSync(CONTENT_FILE)
  ? fs.statSync(CONTENT_FILE).mtime.toISOString()
  : new Date().toISOString();
const baseUrl = String(process.env.SITE_URL || '').trim().replace(/\/+$/, '');
const assetVersion = crypto
  .createHash('sha256')
  .update(fs.readFileSync(path.join(ASSETS_SRC, 'styles.css')))
  .update(fs.readFileSync(path.join(ASSETS_SRC, 'app.js')))
  .digest('hex')
  .slice(0, 12);

const PAGES = [
  { file: 'index.html', locale: 'en', privacy: false, depth: 0 },
  { file: 'fr/index.html', locale: 'fr', privacy: false, depth: 1 },
  { file: 'ar/index.html', locale: 'ar', privacy: false, depth: 1 },
  { file: 'privacy.html', locale: 'en', privacy: true, depth: 0 },
  { file: 'fr/privacy.html', locale: 'fr', privacy: true, depth: 1 },
  { file: 'ar/privacy.html', locale: 'ar', privacy: true, depth: 1 }
];

function rewriteLinks(html, depth) {
  const prefix = depth > 0 ? '../' : '';
  const replacements = [
    ['href="/fr/privacy"', `href="${prefix}fr/privacy.html"`],
    ['href="/ar/privacy"', `href="${prefix}ar/privacy.html"`],
    ['href="/privacy"', `href="${prefix}privacy.html"`],
    ['href="/fr/', `href="${prefix}fr/index.html`],
    ['href="/ar/', `href="${prefix}ar/index.html`],
    ['href="/#', `href="${prefix}index.html#`],
    ['href="/"', `href="${prefix}index.html"`],
    ['/cv.pdf?lang=fr', `${prefix}cv-fr.pdf`],
    ['/cv.pdf?lang=en', `${prefix}cv-en.pdf`],
    ['/cv.pdf', `${prefix}cv-en.pdf`],
    ['href="/assets/', `href="${prefix}assets/`],
    ['src="/assets/', `src="${prefix}assets/`]
  ];
  return replacements.reduce((html, [from, to]) => html.split(from).join(to), html);
}

function copyAssets() {
  const dest = path.join(OUT, 'assets');
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(ASSETS_SRC, { withFileTypes: true })) {
    if (entry.name === 'admin.css' || entry.name === 'admin.js') continue;
    const src = path.join(ASSETS_SRC, entry.name);
    const target = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      fs.cpSync(src, target, { recursive: true });
    } else {
      fs.copyFileSync(src, target);
    }
  }
}

function copyPortrait() {
  const photo = String(content.shared.photo || '');
  if (!photo.startsWith('/uploads/')) return;
  const filename = path.basename(photo);
  const source = path.join(ROOT, 'data', 'uploads', filename);
  if (!fs.existsSync(source)) {
    console.warn(`Portrait not found: ${source}`);
    return;
  }
  const destDir = path.join(OUT, 'uploads');
  fs.mkdirSync(destDir, { recursive: true });
  fs.copyFileSync(source, path.join(destDir, filename));
}

function writeExtras() {
  const robots = baseUrl
    ? `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`
    : 'User-agent: *\nAllow: /\n';
  fs.writeFileSync(path.join(OUT, 'robots.txt'), robots, 'utf8');

  if (baseUrl) {
    const pages = ['/', '/fr/', '/ar/', '/privacy.html', '/fr/privacy.html', '/ar/privacy.html'];
    const lastmod = updatedAt.slice(0, 10);
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((page) => `  <url><loc>${baseUrl}${page}</loc><lastmod>${lastmod}</lastmod><changefreq>monthly</changefreq></url>`).join('\n')}
</urlset>
`;
    fs.writeFileSync(path.join(OUT, 'sitemap.xml'), xml, 'utf8');
  }
}

async function main() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });

  for (const page of PAGES) {
    const html = page.privacy
      ? renderPrivacy({
          content,
          locale: page.locale,
          baseUrl,
          assetVersion,
          cspNonce: '',
          updatedAt,
          staticMode: true
        })
      : renderHome({
          content,
          locale: page.locale,
          baseUrl,
          assetVersion,
          cspNonce: '',
          updatedAt,
          staticMode: true
        });
    const target = path.join(OUT, page.file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, rewriteLinks(html, page.depth), 'utf8');
    console.log(`  wrote ${path.relative(ROOT, target)}`);
  }

  const notFound = renderError({
    content,
    locale: 'en',
    baseUrl,
    assetVersion,
    cspNonce: '',
    status: 404,
    staticMode: true
  });
  fs.writeFileSync(path.join(OUT, '404.html'), rewriteLinks(notFound, 0), 'utf8');
  console.log('  wrote site/404.html');

  copyAssets();
  copyPortrait();
  writeExtras();

  fs.writeFileSync(path.join(OUT, 'cv-en.pdf'), await generateCvPdf(content, 'en', updatedAt));
  fs.writeFileSync(path.join(OUT, 'cv-fr.pdf'), await generateCvPdf(content, 'fr', updatedAt));
  console.log('  wrote site/cv-en.pdf and site/cv-fr.pdf');

  console.log('');
  console.log(`Static site ready: ${path.join(OUT, 'index.html')}`);
  console.log('Open index.html directly in a browser - no server required.');
  if (!baseUrl) {
    console.log('Tip: set SITE_URL=https://your-domain when building to enable absolute SEO links.');
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
