'use strict';

const { getUi } = require('./i18n');

const LOCALE_PATHS = {
  en: '/',
  fr: '/fr/',
  ar: '/ar/'
};

const PRIVACY_PATHS = {
  en: '/privacy',
  fr: '/fr/privacy',
  ar: '/ar/privacy'
};

const HTML_LANG = {
  en: 'en-IE',
  fr: 'fr',
  ar: 'ar'
};

const DATE_LOCALES = {
  en: 'en-IE',
  fr: 'fr-IE',
  ar: 'ar'
};

const ICONS = {
  arrow: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  arrowUp: '<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>',
  arrowUpRight: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
  download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  location: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18z"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/>',
  graduation: '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/><path d="M22 9v6"/>',
  sparkle: '<path d="m12 3 1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6z"/>',
  lock: '<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  quote: '<path d="M10 11H6a4 4 0 0 1 4-4V4a7 7 0 0 0-7 7v7h7z"/><path d="M21 11h-4a4 4 0 0 1 4-4V4a7 7 0 0 0-7 7v7h7z"/>'
};

const LINKEDIN_ICON = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor" stroke="none"><path d="M4.98 3.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.3c0-1.27-.02-2.9-1.77-2.9-1.77 0-2.04 1.38-2.04 2.8V21H9z"/></svg>';

function icon(name) {
  const body = ICONS[name] || ICONS.arrow;
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
}

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/`/g, '&#96;');
}

function paragraphs(value, className = '') {
  const raw = String(value || '').trim();
  if (!raw) return '';
  return raw
    .split(/\n{2,}/)
    .map((part) => `<p${className ? ` class="${className}"` : ''}>${escapeHtml(part).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

function lines(value) {
  return String(value || '')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function safeHref(value) {
  const raw = String(value || '').trim();
  if (/^https:\/\//i.test(raw)) return raw;
  if (/^mailto:[^\s]+$/i.test(raw)) return raw;
  if (raw.startsWith('/')) return raw;
  return '';
}

function safePhoto(value) {
  const raw = String(value || '').trim();
  if (/^\/(?:uploads|assets)\/[A-Za-z0-9._/-]+$/.test(raw) && !raw.includes('..')) return raw;
  return '';
}

function localeHome(code) {
  return LOCALE_PATHS[code] || '/';
}

function languageSwitch(code, current, paths = null) {
  const ui = getUi(code);
  const order = code === 'ar' ? ['ar', 'fr', 'en'] : ['en', 'fr', 'ar'];
  return `<nav class="language-switch" aria-label="${escapeAttr(ui.languageLabel)}">
    ${order.map((key) => {
      const isCurrent = key === current;
      const href = paths && paths[key] ? paths[key] : localeHome(key);
      return `<a href="${escapeAttr(href)}" hreflang="${key}" lang="${key}"${isCurrent ? ' aria-current="page"' : ''}>${escapeHtml(key.toUpperCase())}</a>`;
    }).join('')}
  </nav>`;
}

function brand(code, ui, content) {
  const name = String(content.shared.name || 'Youcef').replace(/\s+/g, ' ').trim().slice(0, 60) || 'Youcef';
  const initial = (Array.from(name)[0] || 'Y').toUpperCase();
  return `<a class="brand" href="${escapeAttr(localeHome(code))}">
    <span class="brand__mark" aria-hidden="true">${escapeHtml(initial)}</span>
    <span class="brand__text">
      <span class="brand__name">${escapeHtml(name)}</span>
      <span class="brand__tag">${escapeHtml(ui.hero.signature)}</span>
    </span>
  </a>`;
}

function navHref(code, hash, page) {
  return page === 'home' ? `#${hash}` : `${localeHome(code)}#${hash}`;
}

function navLink(code, hash, label, page) {
  return `<a href="${escapeAttr(navHref(code, hash, page))}" data-nav-link>${escapeHtml(label)}</a>`;
}

function portraitMarkup(content, ui, { className = 'portrait', eager = false } = {}) {
  const photo = safePhoto(content.shared.photo);
  const rawName = String(content.shared.name || 'Youcef').trim();
  if (photo) {
    return `<div class="${className}">
      <img src="${escapeAttr(photo)}" alt="${escapeAttr(`${ui.hero.portraitLabel} — ${rawName}`)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
      <span class="portrait__badge">${escapeHtml(ui.hero.open)}</span>
      <span class="portrait__caption">${escapeHtml(ui.hero.signature)}</span>
    </div>`;
  }
  return `<div class="${className}">
    <div class="portrait__fallback" role="img" aria-label="${escapeAttr(ui.hero.portraitAlt)}">
      <span class="portrait__monogram" aria-hidden="true">Y</span>
    </div>
    <span class="portrait__badge">${escapeHtml(ui.hero.open)}</span>
    <span class="portrait__caption">${escapeHtml(ui.hero.signature)}</span>
  </div>`;
}

function aboutPortraitMarkup(content, ui) {
  const photo = safePhoto(content.shared.photo);
  if (photo) {
    return `<div class="about__portrait-inner">
      <img src="${escapeAttr(photo)}" alt="${escapeAttr(ui.hero.portraitLabel)}" loading="lazy" decoding="async">
    </div>`;
  }
  return `<div class="about__portrait-inner">
    <div class="portrait__fallback" role="img" aria-label="${escapeAttr(ui.hero.portraitAlt)}">
      <span class="portrait__monogram" aria-hidden="true">Y</span>
    </div>
  </div>`;
}

function portraitCardLanguages(ui) {
  return `<div class="portrait-card portrait-card--languages">
    <span class="portrait-card__icon">${icon('globe')}</span>
    <span>
      <span class="portrait-card__label">${escapeHtml(ui.about.languages)}</span>
      <span class="portrait-card__value">${escapeHtml(ui.hero.languages)}</span>
    </span>
  </div>`;
}

function portraitCardLocation(ui) {
  return `<div class="portrait-card portrait-card--location">
    <span class="portrait-card__label">${escapeHtml(ui.hero.based)}</span>
    <span class="portrait-card__value">${escapeHtml(ui.about.locationValue)}</span>
  </div>`;
}

function sectionHead(ui, key, titleId) {
  const section = ui.section[key];
  return `<div class="section-head" data-reveal>
    <div class="section-head__left">
      <span class="section-index">${escapeHtml(section.index)}</span>
      <p class="eyebrow">${escapeHtml(section.eyebrow)}</p>
      <h2 class="section-title" id="${titleId}">${escapeHtml(section.title)}</h2>
    </div>
    <div class="section-head__right">
      <div data-lead-slot></div>
      <span class="section-kicker">${escapeHtml(section.kicker)}</span>
    </div>
  </div>`;
}

function sectionHeadWithLead(ui, key, titleId, lead) {
  return `<div class="section-head" data-reveal>
    <div class="section-head__left">
      <span class="section-index">${escapeHtml(ui.section[key].index)}</span>
      <p class="eyebrow">${escapeHtml(ui.section[key].eyebrow)}</p>
      <h2 class="section-title" id="${titleId}">${escapeHtml(ui.section[key].title)}</h2>
    </div>
    <div class="section-head__right">
      <p class="section-lead">${escapeHtml(lead)}</p>
      <span class="section-kicker">${escapeHtml(ui.section[key].kicker)}</span>
    </div>
  </div>`;
}

function emptyState({ seal, title, text, ctaLabel, ctaHref, dark = false }) {
  return `<div class="empty-state" data-reveal>
    <div class="empty-state__visual">
      <div class="empty-state__seal" aria-hidden="true">${escapeHtml(seal)}</div>
    </div>
    <div class="empty-state__copy">
      <span class="empty-state__eyebrow">${dark ? '—' : '—'}</span>
      <h3 class="empty-state__title">${escapeHtml(title)}</h3>
      <p class="empty-state__text">${escapeHtml(text)}</p>
      ${ctaLabel && ctaHref ? `<div class="empty-state__action"><a class="text-link" href="${escapeAttr(ctaHref)}">${escapeHtml(ctaLabel)} ${icon('arrow')}</a></div>` : ''}
    </div>
  </div>`;
}

function snapshot(ui, content) {
  const languages = content.locales[content.__locale || 'en']?.languages?.items || [];
  const languageNames = languages.length
    ? languages.map((item) => item.name).join(' · ')
    : ui.about.languagesValue;
  return `<div class="about__snapshot" data-reveal>
    <div class="about__snapshot-title">
      <span>${escapeHtml(ui.about.snapshot)}</span>
      ${icon('user')}
    </div>
    <div class="snapshot-row">
      <span class="snapshot-row__label">${escapeHtml(ui.about.location)}</span>
      <span class="snapshot-row__value">${escapeHtml(ui.about.locationValue)}</span>
    </div>
    <div class="snapshot-row">
      <span class="snapshot-row__label">${escapeHtml(ui.about.languages)}</span>
      <span class="snapshot-row__value">${escapeHtml(languageNames)}</span>
    </div>
    <div class="snapshot-row">
      <span class="snapshot-row__label">${escapeHtml(ui.about.focus)}</span>
      <span class="snapshot-row__value">${escapeHtml(ui.about.focusValue)}</span>
    </div>
    <div class="snapshot-row">
      <span class="snapshot-row__label">${escapeHtml(ui.about.availability)}</span>
      <span class="snapshot-row__value">${escapeHtml(ui.about.availabilityValue)}</span>
    </div>
  </div>`;
}

function formatDate(iso, code) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(DATE_LOCALES[code] || 'en-IE', {
      month: 'long',
      year: 'numeric'
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 7);
  }
}

function jsonLd(content, locale, baseUrl, cspNonce) {
  if (!baseUrl) return '';
  const loc = content.locales[locale];
  const person = {
    '@type': 'Person',
    name: content.shared.name || 'Youcef',
    jobTitle: loc.hero.eyebrow || 'Professional',
    description: loc.meta.description,
    url: `${baseUrl}${localeHome(locale)}`,
    image: `${baseUrl}/assets/og-image.png`,
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'IE'
    },
    knowsLanguage: ['Arabic', 'French', 'English']
  };
  if (content.shared.email) person.email = content.shared.email;
  if (content.shared.linkedin) person.sameAs = [content.shared.linkedin];
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      person,
      {
        '@type': 'WebSite',
        name: `${content.shared.name || 'Youcef'} — Professional Portfolio`,
        url: `${baseUrl}/`,
        inLanguage: ['en-IE', 'fr', 'ar']
      }
    ]
  };
  return `<script type="application/ld+json"${cspNonce ? ` nonce="${escapeAttr(cspNonce)}"` : ''}>${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>`;
}

function head({ ui, content, locale, baseUrl, assetVersion, cspNonce, canonicalPath, title, description, ogType = 'website' }) {
  const loc = content.locales[locale];
  const pageTitle = title || loc.meta.title || `${content.shared.name || 'Youcef'} — Professional Portfolio`;
  const pageDescription = description || loc.meta.description || '';
  const canonical = baseUrl ? `${baseUrl}${canonicalPath}` : '';
  const absoluteLinks = baseUrl
    ? `<link rel="canonical" href="${escapeAttr(canonical)}">
  <link rel="alternate" hreflang="en" href="${escapeAttr(baseUrl)}/">
  <link rel="alternate" hreflang="fr" href="${escapeAttr(baseUrl)}/fr/">
  <link rel="alternate" hreflang="ar" href="${escapeAttr(baseUrl)}/ar/">
  <link rel="alternate" hreflang="x-default" href="${escapeAttr(baseUrl)}/">
  <meta property="og:url" content="${escapeAttr(canonical)}">
  <meta property="og:image" content="${escapeAttr(baseUrl)}/assets/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escapeAttr(pageTitle)}">
  <meta name="twitter:image" content="${escapeAttr(baseUrl)}/assets/og-image.png">`
    : '';
  const fontPreloads = locale === 'ar'
    ? `<link rel="preload" href="/assets/fonts/IBMPlexSansArabic-400-arabic.woff2" as="font" type="font/woff2" crossorigin>
       <link rel="preload" href="/assets/fonts/Amiri-400-arabic.woff2" as="font" type="font/woff2" crossorigin>`
    : `<link rel="preload" href="/assets/fonts/Manrope-300_700-latin.woff2" as="font" type="font/woff2" crossorigin>
       <link rel="preload" href="/assets/fonts/CormorantGaramond-400_700-latin.woff2" as="font" type="font/woff2" crossorigin>`;
  return `<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeAttr(pageDescription)}">
  <meta name="author" content="${escapeAttr(content.shared.name || 'Youcef')}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#08352a">
  ${absoluteLinks}
  <meta property="og:type" content="${escapeAttr(ogType)}">
  <meta property="og:title" content="${escapeAttr(pageTitle)}">
  <meta property="og:description" content="${escapeAttr(pageDescription)}">
  <meta property="og:site_name" content="${escapeAttr(content.shared.name || 'Youcef')} — Professional Portfolio">
  <meta property="og:locale" content="${escapeAttr(ui.ogLocale)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeAttr(pageTitle)}">
  <meta name="twitter:description" content="${escapeAttr(pageDescription)}">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
  ${fontPreloads}
  <link rel="stylesheet" href="/assets/styles.css?v=${escapeAttr(assetVersion)}">
  <script src="/assets/app.js?v=${escapeAttr(assetVersion)}" defer></script>
  ${jsonLd(content, locale, baseUrl, cspNonce)}
</head>`;
}

function header({ ui, content, locale, page }) {
  const nav = ui.nav;
  const navItems = [
    ['home', nav.home],
    ['about', nav.about],
    ['experience', nav.experience],
    ['education', nav.education],
    ['skills', nav.skills],
    ['projects', nav.projects],
    ['community', nav.community],
    ['objectives', nav.objectives],
    ['contact', nav.contact]
  ];
  const navLinks = navItems.map(([hash, label]) => navLink(locale, hash, label, page)).join('');
  const mobileLinks = navItems.map(([hash, label], index) => `<a href="${escapeAttr(navHref(locale, hash, page))}"${hash === 'home' ? ' aria-current="page"' : ''}><span>${String(index).padStart(2, '0')}</span>${escapeHtml(label)}</a>`).join('');
  const langSwitch = languageSwitch(locale, locale, page === 'legal' ? PRIVACY_PATHS : null);
  const cvHref = `/cv.pdf?lang=${encodeURIComponent(locale === 'fr' ? 'fr' : 'en')}`;
  return `<header class="site-header">
    <div class="container header-inner">
      ${brand(locale, ui, content)}
      <nav class="main-nav" aria-label="${escapeAttr(ui.aria.mainNav)}">${navLinks}</nav>
      <div class="header-tools">
        ${langSwitch}
        <a class="btn btn--sm header-cta" href="${escapeAttr(cvHref)}" download>${escapeHtml(ui.cta.downloadCv)} ${icon('download')}</a>
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="${escapeAttr(ui.menuOpen)}">
          <span class="menu-toggle__lines" aria-hidden="true"></span>
        </button>
      </div>
    </div>
  </header>
  <div class="mobile-menu" id="mobile-menu" aria-hidden="true">
    <nav class="mobile-menu__nav" aria-label="${escapeAttr(ui.aria.mobileNav)}">${mobileLinks}</nav>
    <div class="mobile-menu__foot">
      <div class="mobile-menu__langs">
        ${['en','fr','ar'].map((key) => `<a href="${escapeAttr(page === 'home' ? localeHome(key) : localeHome(key))}" hreflang="${key}" lang="${key}"${key === locale ? ' aria-current="page"' : ''}>${escapeHtml(getUi(key).languageName)}</a>`).join('')}
      </div>
      <a class="btn btn--sm" href="${escapeAttr(cvHref)}" download>${escapeHtml(ui.cta.downloadCv)} ${icon('download')}</a>
    </div>
  </div>`;
}

function hero({ ui, content, locale, baseUrl }) {
  const loc = content.locales[locale];
  const photo = safePhoto(content.shared.photo);
  const cvHref = `/cv.pdf?lang=${encodeURIComponent(locale === 'fr' ? 'fr' : 'en')}`;
  return `<section class="hero" id="home" aria-labelledby="hero-title">
    <div class="container hero__grid">
      <div class="hero__copy" data-reveal>
        <p class="eyebrow hero__eyebrow">${escapeHtml(loc.hero.eyebrow || ui.hero.signature)}</p>
        <h1 class="hero__title" id="hero-title">${escapeHtml(loc.hero.headline)}${loc.hero.accent ? `<em>${escapeHtml(loc.hero.accent)}</em>` : ''}</h1>
        <p class="hero__intro">${escapeHtml(loc.hero.intro)}</p>
        <div class="hero__actions">
          <a class="btn" href="#about">${escapeHtml(loc.hero.primaryCta || ui.cta.explore)} ${icon('arrow')}</a>
          <a class="btn btn--ghost" href="${escapeAttr(cvHref)}" download>${escapeHtml(loc.hero.secondaryCta || ui.cta.downloadCv)} ${icon('download')}</a>
        </div>
        <div class="hero__meta">
          <div class="hero__meta-item">
            <span class="hero__meta-label">${escapeHtml(ui.about.location)}</span>
            <span class="hero__meta-value">${escapeHtml(ui.about.locationValue)}</span>
          </div>
          <div class="hero__meta-item">
            <span class="hero__meta-label">${escapeHtml(ui.about.languages)}</span>
            <span class="hero__meta-value">${escapeHtml(ui.hero.languages)}</span>
          </div>
          <div class="hero__meta-item">
            <span class="hero__meta-label">${escapeHtml(ui.about.availability)}</span>
            <span class="hero__meta-value">${escapeHtml(ui.about.availabilityValue)}</span>
          </div>
        </div>
      </div>
      <div class="hero__visual" data-reveal style="--reveal-delay: 120ms">
        ${portraitMarkup(content, ui, { eager: true })}
        ${portraitCardLanguages(ui)}
        ${portraitCardLocation(ui)}
      </div>
    </div>
    <div class="hero__scroll" aria-hidden="true">
      <span class="hero__scroll-line"></span>
      <span>${escapeHtml(ui.hero.scroll)}</span>
    </div>
  </section>`;
}

function about({ ui, content, locale }) {
  const loc = content.locales[locale];
  const values = loc.about.values || [];
  const snapshotLanguages = loc.languages.items.length
    ? loc.languages.items.map((item) => item.name).join(' · ')
    : ui.about.languagesValue;
  return `<section class="section about" id="about" aria-labelledby="about-title">
    <div class="container">
      ${sectionHeadWithLead(ui, 'about', 'about-title', loc.about.lead)}
      <div class="about__layout">
        <aside class="about__aside">
          <div class="about__portrait" data-reveal>
            ${aboutPortraitMarkup(content, ui)}
          </div>
          ${snapshot(ui, { ...content, __locale: locale })}
        </aside>
        <div class="about__main">
          <div class="body-copy" data-reveal>${paragraphs(loc.about.paragraphs.join('\n\n'))}</div>
          ${loc.about.quote ? `<blockquote class="about__quote" data-reveal><p>“${escapeHtml(loc.about.quote)}”</p><cite>${escapeHtml(ui.about.quoteLabel)}</cite></blockquote>` : ''}
          ${values.length ? `<div class="about__values" data-reveal>
            <div class="about__values-title">${escapeHtml(ui.about.valuesTitle)}</div>
            <div class="values-grid">
              ${values.map((value, index) => `<article class="value-card">
                <span class="value-card__index">${String(index + 1).padStart(2, '0')}</span>
                <h3 class="value-card__title">${escapeHtml(value.title)}</h3>
                <p class="value-card__text">${escapeHtml(value.description)}</p>
              </article>`).join('')}
            </div>
          </div>` : ''}
        </div>
      </div>
    </div>
  </section>`;
}

function experience({ ui, content, locale }) {
  const loc = content.locales[locale];
  const items = loc.experience.items || [];
  return `<section class="section experience" id="experience" aria-labelledby="experience-title">
    <div class="container">
      ${sectionHeadWithLead(ui, 'experience', 'experience-title', loc.experience.intro)}
      ${items.length ? `<div class="timeline">
        ${items.map((item, index) => `<article class="timeline-item" data-reveal style="--reveal-delay: ${index * 60}ms">
          <div class="timeline-item__period">${escapeHtml(item.period || ui.experience.present)}</div>
          <span class="timeline-item__dot" aria-hidden="true"></span>
          <div class="timeline-item__content">
            <h3 class="timeline-item__role">${escapeHtml(item.role)}</h3>
            ${item.company || item.location ? `<p class="timeline-item__company">${escapeHtml(item.company)}${item.location ? `<span>${escapeHtml(item.location)}</span>` : ''}</p>` : ''}
            ${item.description ? `<p class="timeline-item__description">${escapeHtml(item.description).replace(/\n/g, '<br>')}</p>` : ''}
            ${item.achievements && item.achievements.length ? `<ul class="timeline-item__achievements" aria-label="${escapeAttr(ui.experience.achievements)}">${item.achievements.map((achievement) => `<li>${escapeHtml(achievement)}</li>`).join('')}</ul>` : ''}
          </div>
        </article>`).join('')}
      </div>` : emptyState({
        seal: '02',
        title: loc.experience.emptyTitle,
        text: loc.experience.emptyText,
        ctaLabel: ui.experience.emptyCta,
        ctaHref: '#contact'
      })}
    </div>
  </section>`;
}

function education({ ui, content, locale }) {
  const loc = content.locales[locale];
  const items = loc.education.items || [];
  return `<section class="section education" id="education" aria-labelledby="education-title">
    <div class="container">
      ${sectionHeadWithLead(ui, 'education', 'education-title', loc.education.intro)}
      ${items.length ? `<div class="education__grid">
        ${items.map((item, index) => `<article class="education-card" data-reveal style="--reveal-delay: ${index * 60}ms">
          <div class="education-card__top">
            <span class="education-card__year">${escapeHtml(item.period)}</span>
            <span class="education-card__mark" aria-hidden="true">${icon('graduation')}</span>
          </div>
          <h3 class="education-card__qualification">${escapeHtml(item.qualification)}</h3>
          <p class="education-card__institution">${escapeHtml(item.institution)}</p>
          ${item.description ? `<p class="education-card__description">${escapeHtml(item.description)}</p>` : ''}
          ${item.location ? `<p class="education-card__location">${escapeHtml(item.location)}</p>` : ''}
        </article>`).join('')}
      </div>` : emptyState({
        seal: '03',
        title: loc.education.emptyTitle,
        text: loc.education.emptyText,
        ctaLabel: ui.education.emptyCta,
        ctaHref: '#contact'
      })}
    </div>
  </section>`;
}

function skills({ ui, content, locale }) {
  const loc = content.locales[locale];
  const core = loc.skills.core || [];
  const technical = loc.skills.technical || [];
  return `<section class="section skills" id="skills" aria-labelledby="skills-title">
    <div class="container">
      ${sectionHeadWithLead(ui, 'skills', 'skills-title', loc.skills.intro)}
      <div class="skills__layout">
        <div class="skills__main" data-reveal>
          <div class="skills__label">${escapeHtml(ui.skills.coreTitle)} <span>— ${escapeHtml(ui.skills.selfDescribed)}</span></div>
          <div class="skills__list">
            ${core.map((skill, index) => `<div class="skill-row">
              <span class="skill-row__index">${String(index + 1).padStart(2, '0')}</span>
              <h3 class="skill-row__name">${escapeHtml(skill.name)}</h3>
              <p class="skill-row__note">${escapeHtml(skill.note)}</p>
            </div>`).join('')}
          </div>
          <div class="skills__technical">
            <div class="skills__label">${escapeHtml(ui.skills.technicalTitle)}</div>
            ${technical.length ? `<div class="skill-chips">${technical.map((skill) => `<span class="skill-chip">${escapeHtml(skill.name)}${skill.level ? `<span>${escapeHtml(skill.level)}</span>` : ''}</span>`).join('')}</div>` : `<p class="skills__technical-empty">${escapeHtml(loc.skills.technicalEmpty || ui.skills.noTechnical)}</p>`}
          </div>
        </div>
        <aside class="languages" data-reveal style="--reveal-delay: 100ms">
          <div class="languages__title">${escapeHtml(ui.skills.languagesTitle)} ${icon('globe')}</div>
          <p class="languages__intro">${escapeHtml(loc.languages.intro)}</p>
          <div class="language-list">
            ${loc.languages.items.map((language) => {
              const letter = Array.from(language.name)[0] || 'A';
              return `<div class="language-card">
                <span class="language-card__mark" aria-hidden="true">${escapeHtml(letter)}</span>
                <span>
                  <span class="language-card__name">${escapeHtml(language.name)}</span>
                  ${language.note ? `<span class="language-card__note">${escapeHtml(language.note)}</span>` : ''}
                </span>
                <span class="language-card__level">${escapeHtml(language.level)}</span>
              </div>`;
            }).join('')}
          </div>
        </aside>
      </div>
    </div>
  </section>`;
}

function projects({ ui, content, locale }) {
  const loc = content.locales[locale];
  const items = loc.projects.items || [];
  return `<section class="section projects" id="projects" aria-labelledby="projects-title">
    <div class="container">
      ${sectionHeadWithLead(ui, 'projects', 'projects-title', loc.projects.intro)}
      ${items.length ? `<div class="projects__grid">
        ${items.map((item, index) => `<article class="project-card" data-reveal style="--reveal-delay: ${index * 60}ms">
          <div class="project-card__top">
            <span>${escapeHtml(item.year || '')}</span>
            <span class="project-card__year">${String(index + 1).padStart(2, '0')}</span>
          </div>
          <h3 class="project-card__title">${escapeHtml(item.title)}</h3>
          <p class="project-card__summary">${escapeHtml(item.summary)}</p>
          ${item.tags.length ? `<div class="project-card__tags" aria-label="${escapeAttr(ui.projects.projectTags)}">${item.tags.map((tag) => `<span class="project-card__tag">${escapeHtml(tag)}</span>`).join('')}</div>` : ''}
          ${item.link ? `<div class="project-card__link"><a class="text-link" href="${escapeAttr(item.link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ui.projects.visit)} ${icon('arrowUpRight')}</a></div>` : ''}
        </article>`).join('')}
      </div>` : emptyState({
        seal: '05',
        title: loc.projects.emptyTitle,
        text: loc.projects.emptyText,
        ctaLabel: ui.projects.emptyCta,
        ctaHref: '#contact'
      })}
    </div>
  </section>`;
}

function community({ ui, content, locale }) {
  const loc = content.locales[locale];
  const items = loc.community.items || [];
  return `<section class="section section--dark community" id="community" aria-labelledby="community-title">
    <div class="container">
      <div class="section-head" data-reveal>
        <div class="section-head__left">
          <span class="section-index">${escapeHtml(ui.section.community.index)}</span>
          <p class="eyebrow eyebrow--light">${escapeHtml(ui.section.community.eyebrow)}</p>
          <h2 class="section-title" id="community-title">${escapeHtml(ui.section.community.title)}</h2>
        </div>
        <div class="section-head__right">
          <span class="section-kicker">${escapeHtml(ui.section.community.kicker)}</span>
        </div>
      </div>
      <div class="community__layout">
        <div data-reveal>
          <span class="community__label">${escapeHtml(ui.community.statementLabel)}</span>
          <p class="community__statement">${escapeHtml(loc.community.statement)}</p>
        </div>
        <div data-reveal style="--reveal-delay: 100ms">
          <p class="community__intro">${escapeHtml(loc.community.intro)}</p>
          ${items.length ? `<div class="community__items">
            ${items.map((item) => `<article class="community-item">
              <h3 class="community-item__title">${escapeHtml(item.title)}</h3>
              <p class="community-item__meta">${escapeHtml(item.organisation)}${item.period ? ` · ${escapeHtml(item.period)}` : ''}</p>
              <p class="community-item__text">${escapeHtml(item.description)}</p>
            </article>`).join('')}
          </div>` : `<div class="community__empty">
            ${emptyState({
              seal: '06',
              title: loc.community.emptyTitle,
              text: loc.community.emptyText,
              ctaLabel: ui.community.emptyCta,
              ctaHref: '#contact',
              dark: true
            })}
          </div>`}
        </div>
      </div>
    </div>
  </section>`;
}

function objectives({ ui, content, locale }) {
  const loc = content.locales[locale];
  return `<section class="section objectives" id="objectives" aria-labelledby="objectives-title">
    <div class="container">
      ${sectionHeadWithLead(ui, 'objectives', 'objectives-title', loc.objectives.intro)}
      <div class="objectives__layout">
        <aside class="objectives__aside" data-reveal>
          <div class="current-card">
            <span class="current-card__label">${escapeHtml(ui.objectives.currentTitle)}</span>
            <h3 class="current-card__title">${escapeHtml(ui.objectives.currentText)}</h3>
            <div class="current-card__tags">
              ${ui.objectives.currentTags.map((tag) => `<span class="current-card__tag">${escapeHtml(tag)}</span>`).join('')}
            </div>
          </div>
          <div class="objectives__signals">
            <div class="signal-row">${icon('check')} ${escapeHtml(ui.objectives.openTo)}</div>
            <div class="signal-row">${icon('check')} ${escapeHtml(ui.objectives.learn)}</div>
            <div class="signal-row">${icon('check')} ${escapeHtml(ui.objectives.contribute)}</div>
          </div>
        </aside>
        <div class="objectives__list">
          ${loc.objectives.items.map((item, index) => `<article class="objective-row" data-reveal style="--reveal-delay: ${index * 60}ms">
            <span class="objective-row__index">${String(index + 1).padStart(2, '0')}</span>
            <div>
              <h3 class="objective-row__title">${escapeHtml(item.title)}</h3>
              <p class="objective-row__text">${escapeHtml(item.description)}</p>
            </div>
          </article>`).join('')}
        </div>
      </div>
    </div>
  </section>`;
}

function cvSection({ ui, content, locale, updatedAt }) {
  const loc = content.locales[locale];
  const cvHref = `/cv.pdf?lang=${encodeURIComponent(locale === 'fr' ? 'fr' : 'en')}`;
  return `<section class="section cv-section" id="cv" aria-labelledby="cv-title">
    <div class="container">
      <div class="cv-section__layout">
        <div class="cv-preview" data-reveal aria-hidden="true">
          <div class="cv-preview__header">
            <div>
              <div class="cv-preview__name">${escapeHtml(content.shared.name || 'Youcef')}</div>
              <div class="cv-preview__role">${escapeHtml(ui.cv.previewName)}</div>
            </div>
            <span class="cv-preview__mark">Y</span>
          </div>
          <div class="cv-preview__section">
            <div class="cv-preview__label">${escapeHtml(ui.section.about.eyebrow)}</div>
            <div class="cv-preview__lines">
              <span class="cv-preview__line"></span>
              <span class="cv-preview__line cv-preview__line--medium"></span>
              <span class="cv-preview__line cv-preview__line--short"></span>
            </div>
          </div>
          <div class="cv-preview__section">
            <div class="cv-preview__label">${escapeHtml(ui.section.objectives.eyebrow)}</div>
            <div class="cv-preview__lines">
              <span class="cv-preview__line cv-preview__line--gold"></span>
              <span class="cv-preview__line cv-preview__line--medium"></span>
              <span class="cv-preview__line"></span>
            </div>
          </div>
          <div class="cv-preview__section">
            <div class="cv-preview__label">${escapeHtml(ui.section.experience.eyebrow)}</div>
            <div class="cv-preview__lines">
              <span class="cv-preview__line cv-preview__line--short"></span>
              <span class="cv-preview__line"></span>
              <span class="cv-preview__line cv-preview__line--medium"></span>
            </div>
          </div>
          <div class="cv-preview__section">
            <div class="cv-preview__label">${escapeHtml(ui.section.skills.eyebrow)}</div>
            <div class="cv-preview__chips">
              <span class="cv-preview__chip"></span>
              <span class="cv-preview__chip"></span>
              <span class="cv-preview__chip"></span>
              <span class="cv-preview__chip"></span>
            </div>
          </div>
          <div class="cv-preview__footer">
            <span>${escapeHtml(ui.hero.signature)}</span>
            <span>${escapeHtml(ui.about.locationValue)}</span>
          </div>
        </div>
        <div class="cv-section__copy">
          <span class="section-index">${escapeHtml(ui.section.cv.index)}</span>
          <p class="eyebrow">${escapeHtml(ui.section.cv.eyebrow)}</p>
          <h2 class="section-title" id="cv-title">${escapeHtml(ui.section.cv.title)}</h2>
          <p class="section-lead" style="margin-block-start: 1rem">${escapeHtml(loc.cv.note)}</p>
          <div class="cv-section__actions">
            <a class="btn" href="${escapeAttr(cvHref)}" download>${escapeHtml(ui.cv.download)} ${icon('download')}</a>
            <a class="btn btn--ghost" href="#contact">${escapeHtml(ui.cta.contact)} ${icon('arrow')}</a>
          </div>
          <div class="cv-section__features">
            <span class="cv-feature">${icon('file')} ${escapeHtml(ui.cv.print)}</span>
            <span class="cv-feature">${icon('shield')} ${escapeHtml(ui.cv.verified)}</span>
            <span class="cv-feature">${icon('lock')} ${escapeHtml(ui.cv.privacy)}</span>
          </div>
          ${updatedAt ? `<p class="cv-section__updated">${escapeHtml(ui.cv.updated)}: ${escapeHtml(formatDate(updatedAt, locale))}</p>` : ''}
        </div>
      </div>
    </div>
  </section>`;
}

function contact({ ui, content, locale, query, staticMode = false }) {
  const loc = content.locales[locale];
  const email = content.shared.email || '';
  const linkedin = content.shared.linkedin || '';
  const hasDirect = Boolean(email || linkedin);
  const sent = query && query.sent === '1';
  const failed = query && query.error === '1';
  return `<section class="section contact" id="contact" aria-labelledby="contact-title">
    <div class="container">
      ${sectionHeadWithLead(ui, 'contact', 'contact-title', loc.contact.intro)}
      <div class="contact__layout">
        ${staticMode ? `<div class="contact__form-wrap" data-reveal>
          <h3 class="contact__form-title">${escapeHtml(ui.contact.formTitle)}</h3>
          <p class="contact__form-note">${hasDirect ? escapeHtml(ui.contact.formNote) : escapeHtml(ui.contact.staticNote)}</p>
          <div class="contact-static">
            ${email ? `<a class="btn btn--block" href="mailto:${escapeAttr(email)}">${icon('mail')} ${escapeHtml(email)}</a>` : ''}
            ${linkedin ? `<a class="btn btn--ghost btn--block" href="${escapeAttr(linkedin)}" target="_blank" rel="noopener noreferrer">${LINKEDIN_ICON} ${escapeHtml(ui.contact.linkedinLabel)}</a>` : ''}
          </div>
          <div class="contact-note" style="margin-block-start: 1rem">
            ${escapeHtml(ui.contact.consentNote)} <a href="${escapeAttr(PRIVACY_PATHS[locale])}">${escapeHtml(ui.contact.privacyLink)}</a>.
          </div>
        </div>` : `<div class="contact__form-wrap" data-reveal>
          <h3 class="contact__form-title">${escapeHtml(ui.contact.formTitle)}</h3>
          <p class="contact__form-note">${escapeHtml(ui.contact.formNote)}</p>
          <form class="contact-form" action="/contact" method="post" novalidate data-success="${escapeAttr(ui.contact.success)}" data-error="${escapeAttr(ui.contact.error)}" data-sending="${escapeAttr(ui.contact.sending)}" data-consent-error="${escapeAttr(ui.contact.consentError)}">
            <input type="hidden" name="lang" value="${escapeAttr(locale)}">
            <div class="hp-field" aria-hidden="true">
              <label for="website">Website</label>
              <input id="website" name="website" type="text" tabindex="-1" autocomplete="off">
            </div>
            <div class="form-row">
              <div class="field">
                <label for="contact-name">${escapeHtml(ui.contact.name)}</label>
                <input id="contact-name" name="name" type="text" required minlength="2" maxlength="100" autocomplete="name" placeholder="${escapeAttr(ui.contact.name)}">
              </div>
              <div class="field">
                <label for="contact-email">${escapeHtml(ui.contact.email)}</label>
                <input id="contact-email" name="email" type="email" required maxlength="254" autocomplete="email" inputmode="email" placeholder="name@example.com">
              </div>
            </div>
            <div class="field">
              <label for="contact-subject">${escapeHtml(ui.contact.subject)} <span class="optional">(${escapeHtml(ui.contact.optional)})</span></label>
              <input id="contact-subject" name="subject" type="text" maxlength="150" placeholder="${escapeAttr(ui.contact.subject)}">
            </div>
            <div class="field">
              <label for="contact-message">${escapeHtml(ui.contact.message)}</label>
              <textarea id="contact-message" name="message" required minlength="20" maxlength="5000" placeholder="${escapeAttr(ui.contact.message)}"></textarea>
            </div>
            <label class="checkbox-field" for="contact-consent">
              <input id="contact-consent" name="consent" type="checkbox" value="1" required>
              <span>${escapeHtml(ui.contact.consent)} <a href="${escapeAttr(PRIVACY_PATHS[locale])}">${escapeHtml(ui.contact.privacyLink)}</a>. ${escapeHtml(ui.contact.consentNote)}</span>
            </label>
            <div class="form-foot">
              <span class="form-foot__note">${escapeHtml(ui.contact.consentNote)}</span>
              <button class="btn" type="submit"><span data-submit-label>${escapeHtml(ui.contact.submit)}</span> ${icon('send')}</button>
            </div>
            <div class="form-status${sent ? ' form-status--success' : failed ? ' form-status--error' : ''}" ${sent || failed ? '' : 'hidden'} role="${failed ? 'alert' : 'status'}" aria-live="polite">${sent ? escapeHtml(ui.contact.success) : failed ? escapeHtml(ui.contact.error) : ''}</div>
          </form>
        </div>`}
        <aside class="contact__aside" data-reveal style="--reveal-delay: 100ms">
          <div class="contact-card">
            <span class="contact-card__label">${escapeHtml(ui.contact.directTitle)}</span>
            <h3 class="contact-card__title">${escapeHtml(ui.contact.availabilityTitle)}</h3>
            <p class="contact-card__text">${escapeHtml(ui.contact.availabilityText)}</p>
            ${hasDirect ? `<div class="contact-links">
              ${email ? `<a class="contact-link" href="mailto:${escapeAttr(email)}">
                <span class="contact-link__icon">${icon('mail')}</span>
                <span class="contact-link__text"><span class="contact-link__label">${escapeHtml(ui.contact.emailLabel)}</span><span class="contact-link__value">${escapeHtml(email)}</span></span>
              </a>` : ''}
              ${linkedin ? `<a class="contact-link" href="${escapeAttr(linkedin)}" target="_blank" rel="noopener noreferrer">
                <span class="contact-link__icon">${LINKEDIN_ICON}</span>
                <span class="contact-link__text"><span class="contact-link__label">${escapeHtml(ui.contact.linkedinLabel)}</span><span class="contact-link__value">LinkedIn</span></span>
              </a>` : ''}
            </div>` : `<p class="contact-card__foot">${escapeHtml(ui.contact.formNote)}</p>`}
            <p class="contact-card__foot">${icon('clock')} ${escapeHtml(ui.contact.responseTime)}</p>
          </div>
          <div class="contact-note">
            ${escapeHtml(ui.contact.consentNote)} <a href="${escapeAttr(PRIVACY_PATHS[locale])}">${escapeHtml(ui.contact.privacyLink)}</a>.
          </div>
        </aside>
      </div>
    </div>
  </section>`;
}

function footer({ ui, content, locale, page, updatedAt, staticMode = false }) {
  const email = content.shared.email || '';
  const linkedin = content.shared.linkedin || '';
  const cvHref = `/cv.pdf?lang=${encodeURIComponent(locale === 'fr' ? 'fr' : 'en')}`;
  const navItems = [
    ['about', ui.nav.about],
    ['experience', ui.nav.experience],
    ['education', ui.nav.education],
    ['skills', ui.nav.skills],
    ['projects', ui.nav.projects],
    ['objectives', ui.nav.objectives]
  ];
  return `<footer class="site-footer">
    <div class="container">
      <div class="footer-main">
        <div class="footer-brand">
          <div class="footer-brand__mark">
            <span class="brand__mark" aria-hidden="true">Y</span>
            <span class="footer-brand__name">${escapeHtml(content.shared.name || 'Youcef')}</span>
          </div>
          <p class="footer-brand__text">${escapeHtml(ui.footer.note)}</p>
          <span class="footer-brand__location">${icon('location')} ${escapeHtml(ui.about.locationValue)}</span>
        </div>
        <div class="footer-col">
          <h2 class="footer-col__title">${escapeHtml(ui.footer.navTitle)}</h2>
          <ul>${navItems.map(([hash, label]) => `<li><a href="${escapeAttr(navHref(locale, hash, page))}">${escapeHtml(label)}</a></li>`).join('')}</ul>
        </div>
        <div class="footer-col">
          <h2 class="footer-col__title">${escapeHtml(ui.footer.contactTitle)}</h2>
          <ul>
            <li><a href="${escapeAttr(navHref(locale, 'contact', page))}">${escapeHtml(ui.nav.contact)}</a></li>
            ${email ? `<li><a href="mailto:${escapeAttr(email)}">${escapeHtml(ui.contact.emailLabel)}</a></li>` : ''}
            ${linkedin ? `<li><a href="${escapeAttr(linkedin)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ui.contact.linkedinLabel)}</a></li>` : ''}
            <li><a href="${escapeAttr(cvHref)}" download>${escapeHtml(ui.cta.downloadCv)}</a></li>
            <li><a href="${escapeAttr(PRIVACY_PATHS[locale])}">${escapeHtml(ui.footer.privacy)}</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h2 class="footer-col__title">${escapeHtml(ui.footer.languageTitle)}</h2>
          <div class="footer-langs">
            ${['en','fr','ar'].map((key) => `<a href="${escapeAttr(localeHome(key))}" hreflang="${key}" lang="${key}"${key === locale ? ' aria-current="page"' : ''}>${escapeHtml(getUi(key).languageName)}</a>`).join('')}
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <div class="footer-bottom__left">
          <span>© ${new Date().getFullYear()} ${escapeHtml(content.shared.name || 'Youcef')}. ${escapeHtml(ui.footer.copyright)}</span>
          ${updatedAt ? `<span>${escapeHtml(ui.footer.updated)}: ${escapeHtml(formatDate(updatedAt, locale))}</span>` : ''}
          ${staticMode ? '' : `<a class="footer-bottom__admin" href="/admin">${icon('lock')} ${escapeHtml(ui.footer.admin)}</a>`}
        </div>
        <a class="text-link" href="#home" style="color: var(--gold-light); border-color: var(--gold-light)">${escapeHtml(ui.footer.backTop)} ${icon('arrowUp')}</a>
      </div>
    </div>
  </footer>
  <a class="back-to-top" href="#home" aria-label="${escapeAttr(ui.footer.backTop)}">${icon('arrowUp')}</a>`;
}

function renderHome({ content, locale, baseUrl, assetVersion, cspNonce, query = {}, updatedAt, staticMode = false }) {
  const ui = getUi(locale);
  const loc = content.locales[locale];
  return `<!doctype html>
<html lang="${HTML_LANG[locale] || 'en-IE'}" dir="${ui.dir}" class="js">
${head({ ui, content, locale, baseUrl, assetVersion, cspNonce, canonicalPath: localeHome(locale), ogType: 'profile' })}
<body>
  <a class="skip-link" href="#main">${escapeHtml(ui.skip)}</a>
  ${header({ ui, content, locale, page: 'home' })}
  <main id="main">
    ${hero({ ui, content, locale, baseUrl })}
    ${about({ ui, content, locale })}
    ${experience({ ui, content, locale })}
    ${education({ ui, content, locale })}
    ${skills({ ui, content, locale })}
    ${projects({ ui, content, locale })}
    ${community({ ui, content, locale })}
    ${objectives({ ui, content, locale })}
    ${cvSection({ ui, content, locale, updatedAt })}
    ${contact({ ui, content, locale, query, staticMode })}
  </main>
  ${footer({ ui, content, locale, page: 'home', updatedAt, staticMode })}
</body>
</html>`;
}

function renderPrivacy({ content, locale, baseUrl, assetVersion, cspNonce, updatedAt, staticMode = false }) {
  const ui = getUi(locale);
  const title = ui.privacy.title;
  return `<!doctype html>
<html lang="${HTML_LANG[locale] || 'en-IE'}" dir="${ui.dir}" class="js">
${head({ ui, content, locale, baseUrl, assetVersion, cspNonce, canonicalPath: PRIVACY_PATHS[locale], title: `${title} — ${content.shared.name || 'Youcef'}`, description: ui.privacy.intro })}
<body>
  <a class="skip-link" href="#main">${escapeHtml(ui.skip)}</a>
  ${header({ ui, content, locale, page: 'legal' })}
  <main id="main" class="legal-page">
    <div class="container">
      <div class="legal-page__head" data-reveal>
        <p class="eyebrow">${escapeHtml(ui.footer.privacy)}</p>
        <h1 class="legal-page__title">${escapeHtml(title)}</h1>
        <p class="legal-page__intro">${escapeHtml(ui.privacy.intro)}</p>
      </div>
      <div class="legal-page__body">
        ${ui.privacy.sections.map((section) => `<section class="legal-section" data-reveal>
          <h2>${escapeHtml(section.title)}</h2>
          <p>${escapeHtml(section.body)}</p>
        </section>`).join('')}
        <div class="legal-page__foot">
          <span>${escapeHtml(ui.privacy.lastUpdated)}: ${escapeHtml(formatDate(updatedAt, locale))}</span>
          <span><a href="${escapeAttr(localeHome(locale))}">${escapeHtml(ui.privacy.back)}</a></span>
        </div>
      </div>
    </div>
  </main>
  ${footer({ ui, content, locale, page: 'legal', updatedAt, staticMode })}
</body>
</html>`;
}

function renderError({ content, locale = 'en', baseUrl, assetVersion, cspNonce, status = 404, staticMode = false }) {
  const ui = getUi(locale);
  const title = status === 404 ? 'Page not found' : 'Something went wrong';
  const text = status === 404
    ? 'The page you are looking for may have moved, or the address may be incomplete.'
    : 'The page could not be loaded. Please return to the home page and try again.';
  return `<!doctype html>
<html lang="${HTML_LANG[locale] || 'en-IE'}" dir="${ui.dir}" class="js">
${head({ ui, content, locale, baseUrl, assetVersion, cspNonce, canonicalPath: '/404', title: `${title} — ${content.shared.name || 'Youcef'}`, description: text, ogType: 'website' })}
<body>
  <a class="skip-link" href="#main">${escapeHtml(ui.skip)}</a>
  ${header({ ui, content, locale, page: 'error' })}
  <main id="main" class="error-page">
    <div class="container error-page__grid">
      <div data-reveal>
        <p class="eyebrow">${escapeHtml(status === 404 ? '404' : 'Error')}</p>
        <div class="error-page__code">${status === 404 ? '404' : '!'}</div>
        <h1 class="error-page__title">${escapeHtml(title)}</h1>
        <p class="error-page__text">${escapeHtml(text)}</p>
        <div class="error-page__actions"><a class="btn" href="${escapeAttr(localeHome(locale))}">${escapeHtml(ui.privacy.back)} ${icon('arrow')}</a></div>
      </div>
      <div class="error-page__visual" aria-hidden="true">Y</div>
    </div>
  </main>
  ${footer({ ui, content, locale, page: 'error', updatedAt: null, staticMode })}
</body>
</html>`;
}

module.exports = {
  renderHome,
  renderPrivacy,
  renderError,
  formatDate,
  escapeHtml,
  escapeAttr,
  localeHome,
  PRIVACY_PATHS,
  LOCALE_PATHS
};
