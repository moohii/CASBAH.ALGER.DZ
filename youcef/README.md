# Youcef Rai — Professional Portfolio

A premium, privacy-first professional portfolio for an Algerian professional based in Ireland.

**The ready-to-use website is in `site/`. You do not need a server:**

> Open **`youcef/site/index.html`** in any browser (double-click it), or upload the `site/`
> folder to any static host.

Available in **English** (root), **French** (`fr/`) and **Arabic** (`ar/`, right-to-left).

---

## ملخص بالعربية

- الموقع الجاهز موجود في مجلد `site/` ولا يحتاج إلى سيرفر: افتح `site/index.html` مباشرة.
- المحتوى (السيرة الذاتية) موجود في `content.json`، وبعد أي تعديل شغّل `npm run build` لإعادة إنشاء الموقع.
- الموقع بثلاث لغات: الإنجليزية والفرنسية والعربية، مع ملف PDF للسيرة الذاتية بالإنجليزية والفرنسية.
- لم يُنشر العنوان السكني ولا رقم الهاتف. المعلومات المنشورة مهنية فقط.
- لا يحتوي الموقع على أدوات تتبع أو إعلانات أو كوكيز تحليلية.

---

## What is included

- **Public portfolio** with the requested sections: Home, About, Experience, Education & Certifications, Skills & Languages, Projects & Achievements, Community & Volunteering, Career Objectives, Download CV and Contact.
- **Three languages**: English, French and Arabic (full RTL layout with Arabic typography).
- **Premium European design**: Irish green, warm white, charcoal and restrained gold accents, with tasteful animations and a responsive, mobile-first layout.
- **CV PDF** generated at build time in English and French (`site/cv-en.pdf`, `site/cv-fr.pdf`).
- **Privacy-first**: no analytics, no advertising cookies, no tracking pixels, no third-party requests. Fonts and images are self-hosted.
- **SEO & accessibility**: semantic HTML, meta/Open Graph tags, structured data (when a site URL is configured), sitemap and robots.txt. All pages score 100 in Lighthouse for Accessibility, Best Practices and SEO.
- **Optional private dashboard** (only if you choose to run the server version): password-protected content editing, message inbox, portrait upload and a privacy scanner.

## Published information

Only professional information from the provided CV is published: name, professional email, public location
(Dublin, Ireland), roles and employers, qualifications and certifications, skills and languages.

Deliberately **not** published: home address, phone number, passport or immigration references, exact birth
date, banking details or private documents. No employment, qualification or achievement was invented.

## Editing the content

1. Open `content.json` and edit the text (English `en`, French `fr`, Arabic `ar`).
2. Rebuild the site:

```bash
cd youcef
npm install        # once
npm run build
```

3. The updated pages appear in `site/`.

### Deploying

Upload the contents of `site/` to any static host (GitHub Pages, Netlify, Cloudflare Pages, Vercel,
or a classic web server). To enable absolute SEO links (canonical URLs, Open Graph image URL,
sitemap), build with your public address:

```bash
SITE_URL=https://your-domain.example npm run build
```

On Windows PowerShell:

```powershell
$env:SITE_URL="https://your-domain.example"; npm run build
```

---

## Project structure

```
youcef/
├── site/                  ← the finished static website (open index.html)
├── content.json           ← all CV content in EN / FR / AR
├── lib/                   ← rendering engine, i18n texts, PDF generator
├── public/assets/         ← design, fonts, icons, social card
├── scripts/build-static.js← static site builder
├── server.js              ← optional dynamic version with the dashboard
└── data/                  ← created at runtime by the server version (not committed)
```

## Optional: the server version with the private dashboard

The full dynamic version is still included for editing through a browser interface.

```bash
cd youcef
npm install
npm start
```

- Public site: `http://localhost:3000` (also `/fr/` and `/ar/`)
- Private dashboard: `http://localhost:3000/admin`
- On first start, an administrator account is created and its credentials are written to
  `data/admin-credentials.txt`. Change the password in **Settings** after signing in.

Configuration is read from environment variables (see `.env.example`): `SITE_URL`, `PORT`,
`HOST`, `TRUST_PROXY`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `DATA_DIR`, `SESSION_SECRET`.

### Security and privacy design

- Administrator passwords are hashed with scrypt and a unique salt.
- Sessions use random tokens stored as hashes, delivered in HTTP-only, SameSite=Strict cookies,
  and expire after 12 hours.
- All state-changing API calls require a CSRF token and a same-origin check.
- Contact messages keep only a hashed IP address, used for spam protection.
- Strict Content Security Policy, anti-framing and other security headers.
- A privacy scanner warns before publishing content that resembles passport numbers,
  immigration references, home addresses, dates of birth or banking details.

## Notes

- The portrait is currently a designed monogram. Add a professional photograph in `content.json`
  (`shared.photo`, or `/uploads/...` in the server version) when it is approved.
- LinkedIn is not included because no profile address was provided. Add it to
  `shared.linkedin` in `content.json` and rebuild.
- `npm run assets` regenerates the icons and social card (requires Python with Pillow).
