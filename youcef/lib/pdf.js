'use strict';

const path = require('path');
const PDFDocument = require('pdfkit');

const FONT_DIR = path.join(__dirname, '..', 'public', 'assets', 'fonts');
const FONTS = {
  display: path.join(FONT_DIR, 'CormorantGaramond.ttf'),
  displayItalic: path.join(FONT_DIR, 'CormorantGaramond-Italic.ttf'),
  body: path.join(FONT_DIR, 'Lato-Regular.ttf'),
  bodyBold: path.join(FONT_DIR, 'Lato-Bold.ttf')
};

const COLORS = {
  green: '#08352a',
  greenDeep: '#05251d',
  greenSoft: '#eef5f0',
  gold: '#b89455',
  goldLight: '#d8bf8d',
  ink: '#1d2521',
  soft: '#4e5a54',
  faint: '#7d8882',
  line: '#d9ded9',
  white: '#fffdf9'
};

const LABELS = {
  en: {
    cv: 'Curriculum Vitae',
    profile: 'Professional Profile',
    objectives: 'Career Objectives',
    experience: 'Professional Experience',
    education: 'Education & Certifications',
    projects: 'Projects & Achievements',
    community: 'Community & Volunteering',
    contact: 'Contact',
    languages: 'Languages',
    strengths: 'Core Strengths',
    availability: 'Open to opportunities',
    present: 'Present',
    experienceEmpty: 'Verified professional experience details are available on request.',
    educationEmpty: 'Verified qualification details are available on request.',
    projectsEmpty: 'Project details are available on request.',
    communityEmpty: 'Community and volunteering details are available on request.',
    page: 'Page',
    of: 'of',
    updated: 'Updated',
    privacy: 'This CV contains only information approved for publication. Sensitive personal data is not included.',
    linkedin: 'LinkedIn',
    email: 'Email',
    location: 'Location',
    ireland: 'Ireland',
    strengthsNote: 'Self-described professional strengths'
  },
  fr: {
    cv: 'Curriculum Vitae',
    profile: 'Profil professionnel',
    objectives: 'Objectifs de carrière',
    experience: 'Expérience professionnelle',
    education: 'Formation & certifications',
    projects: 'Projets & réalisations',
    community: 'Communauté & bénévolat',
    contact: 'Contact',
    languages: 'Langues',
    strengths: 'Forces essentielles',
    availability: 'Ouvert aux opportunités',
    present: 'Aujourd’hui',
    experienceEmpty: 'Les détails vérifiés de l’expérience professionnelle sont disponibles sur demande.',
    educationEmpty: 'Les détails vérifiés des qualifications sont disponibles sur demande.',
    projectsEmpty: 'Les détails des projets sont disponibles sur demande.',
    communityEmpty: 'Les détails de l’engagement communautaire sont disponibles sur demande.',
    page: 'Page',
    of: 'sur',
    updated: 'Mis à jour',
    privacy: 'Ce CV contient uniquement des informations approuvées pour publication. Aucune donnée personnelle sensible n’est incluse.',
    linkedin: 'LinkedIn',
    email: 'Email',
    location: 'Localisation',
    ireland: 'Irlande',
    strengthsNote: 'Forces professionnelles que je décris moi-même'
  }
};

function clean(value) {
  return String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
}

function safeText(value) {
  return String(value == null ? '' : value)
    .replace(/\u0000/g, '')
    .trim();
}

function ensureSpace(doc, needed) {
  const bottom = doc.page.height - doc.page.margins.bottom - 34;
  if (doc.y + needed > bottom) {
    doc.addPage();
  }
}

function drawSectionTitle(doc, title, width) {
  ensureSpace(doc, 48);
  const x = doc.page.margins.left;
  doc.moveDown(0.7);
  doc.font('BodyBold').fontSize(7.4).fillColor(COLORS.green)
    .text(title.toUpperCase(), x, doc.y, { width, characterSpacing: 1.15, lineBreak: false });
  const lineY = doc.y + 4;
  doc.moveTo(x, lineY).lineTo(x + width, lineY).strokeColor(COLORS.gold).lineWidth(0.6).stroke();
  doc.y = lineY + 10;
}

function drawParagraph(doc, value, width, { size = 9.3, color = COLORS.soft, lineGap = 3.4 } = {}) {
  const text = safeText(value);
  if (!text) return;
  doc.font('Body').fontSize(size).fillColor(color).text(text, {
    width,
    lineGap,
    align: 'left'
  });
}

function drawBullet(doc, value, width) {
  const text = clean(value);
  if (!text) return;
  ensureSpace(doc, 24);
  const x = doc.page.margins.left;
  const y = doc.y;
  doc.circle(x + 3, y + 5.2, 1.8).fillColor(COLORS.gold).fill();
  doc.font('Body').fontSize(8.8).fillColor(COLORS.soft).text(text, x + 12, y, {
    width: width - 12,
    lineGap: 2.4
  });
  doc.y += 2.5;
}

function drawLabelValue(doc, label, value, x, y, width) {
  doc.font('BodyBold').fontSize(6.6).fillColor(COLORS.faint)
    .text(label.toUpperCase(), x, y, { width, characterSpacing: 0.9, lineBreak: false });
  doc.font('Body').fontSize(8.7).fillColor(COLORS.ink)
    .text(clean(value), x, y + 10, { width, lineGap: 1.8 });
}

function drawSummaryBox(doc, content, locale, loc, width) {
  const x = doc.page.margins.left;
  const top = doc.y;
  const boxHeight = 142;
  ensureSpace(doc, boxHeight + 22);
  const y = doc.y;
  doc.save();
  doc.rect(x, y, width, boxHeight).fillColor(COLORS.greenSoft).fill();
  doc.restore();

  const pad = 14;
  const colGap = 16;
  const colWidth = (width - pad * 2 - colGap * 2) / 3;
  const labels = LABELS[locale];
  const col1 = x + pad;
  const col2 = col1 + colWidth + colGap;
  const col3 = col2 + colWidth + colGap;

  doc.font('BodyBold').fontSize(6.6).fillColor(COLORS.green)
    .text(labels.contact.toUpperCase(), col1, y + pad, { characterSpacing: 0.9, lineBreak: false });
  let cy = y + pad + 15;
  if (content.shared.email) {
    doc.font('Body').fontSize(8.2).fillColor(COLORS.ink).text(content.shared.email, col1, cy, { width: colWidth, lineGap: 1.4 });
    cy = doc.y + 4;
  }
  if (content.shared.linkedin) {
    const linkedinLabel = content.shared.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//i, 'linkedin.com/in/').replace(/\/$/, '');
    doc.font('Body').fontSize(8.2).fillColor(COLORS.ink).text(linkedinLabel, col1, cy, { width: colWidth, lineGap: 1.4 });
    cy = doc.y + 4;
  }
  doc.font('Body').fontSize(8.2).fillColor(COLORS.ink)
    .text(loc.hero.availability || labels.availability, col1, cy, { width: colWidth, lineGap: 1.4 });

  doc.font('BodyBold').fontSize(6.6).fillColor(COLORS.green)
    .text(labels.languages.toUpperCase(), col2, y + pad, { characterSpacing: 0.9, lineBreak: false });
  let ly = y + pad + 15;
  const languages = (loc.languages.items || []).slice(0, 4);
  languages.forEach((language) => {
    doc.font('BodyBold').fontSize(8.4).fillColor(COLORS.ink)
      .text(language.name, col2, ly, { width: colWidth, lineBreak: false });
    if (language.level) {
      doc.font('Body').fontSize(7.2).fillColor(COLORS.faint)
        .text(language.level, col2, ly + 10, { width: colWidth, lineGap: 1.2 });
      ly = doc.y + 5;
    } else {
      ly += 18;
    }
  });

  doc.font('BodyBold').fontSize(6.6).fillColor(COLORS.green)
    .text(labels.strengths.toUpperCase(), col3, y + pad, { characterSpacing: 0.9, lineBreak: false });
  let sy = y + pad + 15;
  const strengths = (loc.skills.core || []).slice(0, 6);
  strengths.forEach((strength) => {
    doc.font('Body').fontSize(8.1).fillColor(COLORS.ink)
      .text(`• ${strength.name}`, col3, sy, { width: colWidth, lineGap: 1.2 });
    sy = doc.y + 2.5;
  });

  doc.y = y + boxHeight + 8;
}

function drawExperience(doc, loc, locale, width) {
  const labels = LABELS[locale];
  drawSectionTitle(doc, labels.experience, width);
  if (!loc.experience.items.length) {
    drawParagraph(doc, labels.experienceEmpty, width, { color: COLORS.faint });
    return;
  }
  loc.experience.items.forEach((item, index) => {
    ensureSpace(doc, 70);
    if (index > 0) doc.moveDown(0.65);
    const x = doc.page.margins.left;
    doc.font('BodyBold').fontSize(10.4).fillColor(COLORS.ink)
      .text(clean(item.role), x, doc.y, { width });
    const meta = [item.company, item.location, item.period].filter(Boolean).join('  ·  ');
    if (meta) {
      doc.font('Body').fontSize(7.8).fillColor(COLORS.gold)
        .text(meta, x, doc.y + 1.5, { width, lineGap: 1.2 });
    }
    if (item.description) {
      doc.moveDown(0.25);
      drawParagraph(doc, item.description, width, { size: 8.9, lineGap: 2.8 });
    }
    if (item.achievements.length) {
      doc.moveDown(0.25);
      item.achievements.forEach((achievement) => drawBullet(doc, achievement, width));
    }
  });
}

function drawEducation(doc, loc, locale, width) {
  const labels = LABELS[locale];
  drawSectionTitle(doc, labels.education, width);
  if (!loc.education.items.length) {
    drawParagraph(doc, labels.educationEmpty, width, { color: COLORS.faint });
    return;
  }
  loc.education.items.forEach((item, index) => {
    ensureSpace(doc, 52);
    if (index > 0) doc.moveDown(0.55);
    const x = doc.page.margins.left;
    doc.font('BodyBold').fontSize(9.8).fillColor(COLORS.ink)
      .text(clean(item.qualification), x, doc.y, { width });
    const meta = [item.institution, item.location, item.period].filter(Boolean).join('  ·  ');
    if (meta) {
      doc.font('Body').fontSize(7.7).fillColor(COLORS.gold)
        .text(meta, x, doc.y + 1.2, { width, lineGap: 1.2 });
    }
    if (item.description) {
      doc.moveDown(0.2);
      drawParagraph(doc, item.description, width, { size: 8.7, lineGap: 2.6 });
    }
  });
}

function drawProjects(doc, loc, locale, width) {
  const labels = LABELS[locale];
  if (!loc.projects.items.length) return;
  drawSectionTitle(doc, labels.projects, width);
  loc.projects.items.forEach((item, index) => {
    ensureSpace(doc, 55);
    if (index > 0) doc.moveDown(0.45);
    const x = doc.page.margins.left;
    doc.font('BodyBold').fontSize(9.6).fillColor(COLORS.ink)
      .text(clean(item.title) + (item.year ? `  ·  ${clean(item.year)}` : ''), x, doc.y, { width });
    if (item.summary) {
      doc.font('Body').fontSize(8.7).fillColor(COLORS.soft)
        .text(clean(item.summary), x, doc.y + 1.5, { width, lineGap: 2.6 });
    }
    if (item.tags.length) {
      doc.font('Body').fontSize(7.4).fillColor(COLORS.faint)
        .text(item.tags.join('  ·  '), x, doc.y + 1.2, { width, lineGap: 1.2 });
    }
  });
}

function drawCommunity(doc, loc, locale, width) {
  const labels = LABELS[locale];
  if (!loc.community.items.length) return;
  drawSectionTitle(doc, labels.community, width);
  loc.community.items.forEach((item, index) => {
    ensureSpace(doc, 52);
    if (index > 0) doc.moveDown(0.45);
    const x = doc.page.margins.left;
    doc.font('BodyBold').fontSize(9.6).fillColor(COLORS.ink)
      .text(clean(item.title), x, doc.y, { width });
    const meta = [item.organisation, item.period].filter(Boolean).join('  ·  ');
    if (meta) {
      doc.font('Body').fontSize(7.6).fillColor(COLORS.gold)
        .text(meta, x, doc.y + 1.2, { width, lineGap: 1.2 });
    }
    if (item.description) {
      doc.font('Body').fontSize(8.7).fillColor(COLORS.soft)
        .text(clean(item.description), x, doc.y + 1.5, { width, lineGap: 2.6 });
    }
  });
}

function drawFooter(doc, pageNumber, totalPages, content, locale) {
  const labels = LABELS[locale];
  const width = doc.page.width - doc.page.margins.left - doc.page.margins.right;
  const x = doc.page.margins.left;
  const y = doc.page.height - doc.page.margins.bottom + 6;
  doc.moveTo(x, y - 8).lineTo(x + width, y - 8).strokeColor(COLORS.line).lineWidth(0.5).stroke();
  // Footer text sits below the normal content area; disable the bottom
  // margin briefly so pdfkit does not insert extra pages for it.
  const marginBottom = doc.page.margins.bottom;
  doc.page.margins.bottom = 0;
  doc.font('Body').fontSize(6.5).fillColor(COLORS.faint)
    .text(`${clean(content.shared.name || 'Youcef')} — ${labels.cv}`, x, y, { width: width * 0.55, lineBreak: false });
  doc.font('Body').fontSize(6.5).fillColor(COLORS.faint)
    .text(`${labels.page} ${pageNumber} ${labels.of} ${totalPages}`, x + width * 0.55, y, { width: width * 0.45, align: 'right', lineBreak: false });
  doc.page.margins.bottom = marginBottom;
}

function build(doc, content, locale, updatedAt) {
  const labels = LABELS[locale] || LABELS.en;
  const loc = content.locales[locale] || content.locales.en;
  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;
  const margin = doc.page.margins.left;
  const width = pageWidth - doc.page.margins.left - doc.page.margins.right;

  doc.registerFont('Display', FONTS.display);
  doc.registerFont('DisplayItalic', FONTS.displayItalic);
  doc.registerFont('Body', FONTS.body);
  doc.registerFont('BodyBold', FONTS.bodyBold);

  // Page 1 header band.
  doc.save();
  doc.rect(0, 0, pageWidth, 150).fillColor(COLORS.green).fill();
  doc.rect(0, 150, pageWidth, 3).fillColor(COLORS.gold).fill();
  doc.restore();

  doc.font('BodyBold').fontSize(7).fillColor(COLORS.goldLight)
    .text(labels.cv.toUpperCase(), margin, 32, { characterSpacing: 2.1, lineBreak: false });
  doc.font('Display').fontSize(39).fillColor(COLORS.white)
    .text(clean(content.shared.name || 'Youcef'), margin, 46, { width: width * 0.7, lineBreak: false });
  doc.font('DisplayItalic').fontSize(13).fillColor(COLORS.goldLight)
    .text(clean(loc.hero.eyebrow), margin, 94, { width: width * 0.72 });

  const contactBits = [];
  if (content.shared.email) contactBits.push(content.shared.email);
  if (content.shared.linkedin) contactBits.push('LinkedIn');
  if (content.shared.location) contactBits.push(clean(content.shared.location));
  else contactBits.push(labels.ireland);
  doc.font('Body').fontSize(7.4).fillColor(COLORS.goldLight)
    .text(contactBits.join('   ·   '), pageWidth - margin - 220, 118, { width: 220, align: 'right', lineBreak: false });

  doc.y = 172;

  drawSummaryBox(doc, content, locale, loc, width);

  drawSectionTitle(doc, labels.profile, width);
  drawParagraph(doc, loc.about.lead, width, { size: 9.6, color: COLORS.ink, lineGap: 3.4 });
  doc.moveDown(0.35);
  drawParagraph(doc, loc.hero.intro, width, { size: 9.1, lineGap: 3.2 });

  drawSectionTitle(doc, labels.objectives, width);
  loc.objectives.items.forEach((objective) => {
    ensureSpace(doc, 34);
    doc.font('BodyBold').fontSize(8.7).fillColor(COLORS.ink)
      .text(clean(objective.title), doc.page.margins.left, doc.y, { width, lineBreak: false });
    doc.font('Body').fontSize(8.6).fillColor(COLORS.soft)
      .text(clean(objective.description), doc.page.margins.left, doc.y + 1, { width, lineGap: 2.2 });
    doc.moveDown(0.35);
  });

  drawExperience(doc, loc, locale, width);

  doc.addPage();
  doc.y = 64;
  drawEducation(doc, loc, locale, width);
  drawProjects(doc, loc, locale, width);
  drawCommunity(doc, loc, locale, width);

  ensureSpace(doc, 50);
  doc.moveDown(1.2);
  const noteY = doc.y;
  doc.save();
  doc.rect(margin, noteY, width, 34).fillColor(COLORS.greenSoft).fill();
  doc.restore();
  doc.font('Body').fontSize(7.1).fillColor(COLORS.faint)
    .text(labels.privacy, margin + 10, noteY + 9, { width: width - 20, lineGap: 1.5 });
  doc.y = noteY + 42;

  // Footers and page count.
  const range = doc.bufferedPageRange();
  const totalPages = range.count;
  for (let i = range.start; i < range.start + range.count; i += 1) {
    doc.switchToPage(i);
    if (i > range.start) {
      doc.save();
      doc.rect(0, 0, pageWidth, 28).fillColor(COLORS.green).fill();
      doc.restore();
      doc.font('BodyBold').fontSize(7).fillColor(COLORS.goldLight)
        .text(`${clean(content.shared.name || 'Youcef')}  ·  ${labels.cv}`, margin, 10, { lineBreak: false });
    }
    drawFooter(doc, i - range.start + 1, totalPages, content, locale, updatedAt);
  }

  if (updatedAt) {
    doc.switchToPage(range.start);
    doc.font('Body').fontSize(6.2).fillColor(COLORS.goldLight)
      .text(`${labels.updated} ${new Date(updatedAt).toISOString().slice(0, 10)}`, margin, 153, { lineBreak: false });
  }
}

function generateCvPdf(content, locale = 'en', updatedAt = '') {
  const safeLocale = locale === 'fr' ? 'fr' : 'en';
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 48, bottom: 44, left: 48, right: 48 },
        bufferPages: true,
        info: {
          Title: `${content.shared.name || 'Youcef'} — Curriculum Vitae`,
          Author: content.shared.name || 'Youcef',
          Subject: 'Professional Curriculum Vitae',
          Keywords: 'professional portfolio, career, Ireland, languages',
          Creator: 'Youcef Professional Portfolio'
        }
      });
      const chunks = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);
      build(doc, content, safeLocale, updatedAt);
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = { generateCvPdf };
