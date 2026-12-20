'use strict';

const { defaultContent } = require('./default-content');

const LOCALES = ['en', 'fr', 'ar'];

function text(value, max = 4000) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\u0000/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{4,}/g, '\n\n\n')
    .trim()
    .slice(0, max);
}

function singleLine(value, max = 300) {
  return text(value, max).replace(/\s+/g, ' ').trim();
}

function list(value, max = 40) {
  return Array.isArray(value) ? value.slice(0, max) : [];
}

function cleanValue(value, max) {
  return typeof value === 'string' ? singleLine(value, max) : '';
}

function cleanLink(value) {
  const raw = singleLine(value, 500);
  if (!raw) return '';
  if (/^https:\/\/[^\s]+$/i.test(raw)) return raw;
  if (/^mailto:[^\s]+$/i.test(raw)) return raw;
  return '';
}

function cleanEmail(value) {
  const raw = singleLine(value, 254).toLowerCase();
  if (!raw) return '';
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw) ? raw : '';
}

function normalizeLocale(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const meta = source.meta && typeof source.meta === 'object' ? source.meta : {};
  const hero = source.hero && typeof source.hero === 'object' ? source.hero : {};
  const about = source.about && typeof source.about === 'object' ? source.about : {};
  const experience = source.experience && typeof source.experience === 'object' ? source.experience : {};
  const education = source.education && typeof source.education === 'object' ? source.education : {};
  const skills = source.skills && typeof source.skills === 'object' ? source.skills : {};
  const languages = source.languages && typeof source.languages === 'object' ? source.languages : {};
  const projects = source.projects && typeof source.projects === 'object' ? source.projects : {};
  const community = source.community && typeof source.community === 'object' ? source.community : {};
  const objectives = source.objectives && typeof source.objectives === 'object' ? source.objectives : {};
  const cv = source.cv && typeof source.cv === 'object' ? source.cv : {};
  const contact = source.contact && typeof source.contact === 'object' ? source.contact : {};

  return {
    meta: {
      title: singleLine(meta.title, 160),
      description: text(meta.description, 320)
    },
    hero: {
      eyebrow: singleLine(hero.eyebrow, 120),
      headline: singleLine(hero.headline, 160),
      accent: singleLine(hero.accent, 80),
      intro: text(hero.intro, 900),
      availability: singleLine(hero.availability, 180),
      primaryCta: singleLine(hero.primaryCta, 60),
      secondaryCta: singleLine(hero.secondaryCta, 60)
    },
    about: {
      lead: text(about.lead, 500),
      paragraphs: list(about.paragraphs, 8).map((p) => text(p, 2000)).filter(Boolean),
      quote: text(about.quote, 500),
      values: list(about.values, 12).map((item) => ({
        title: singleLine(item && item.title, 80),
        description: text(item && item.description, 500)
      })).filter((item) => item.title || item.description)
    },
    experience: {
      intro: text(experience.intro, 700),
      emptyTitle: singleLine(experience.emptyTitle, 140),
      emptyText: text(experience.emptyText, 700),
      items: list(experience.items, 30).map((item) => ({
        role: singleLine(item && item.role, 140),
        company: singleLine(item && item.company, 140),
        location: singleLine(item && item.location, 100),
        period: singleLine(item && item.period, 80),
        description: text(item && item.description, 1800),
        achievements: list(item && item.achievements, 12).map((a) => text(a, 500)).filter(Boolean)
      })).filter((item) => item.role || item.company || item.description)
    },
    education: {
      intro: text(education.intro, 700),
      emptyTitle: singleLine(education.emptyTitle, 140),
      emptyText: text(education.emptyText, 700),
      items: list(education.items, 30).map((item) => ({
        qualification: singleLine(item && item.qualification, 160),
        institution: singleLine(item && item.institution, 160),
        location: singleLine(item && item.location, 100),
        period: singleLine(item && item.period, 80),
        description: text(item && item.description, 1200)
      })).filter((item) => item.qualification || item.institution || item.description)
    },
    skills: {
      intro: text(skills.intro, 700),
      core: list(skills.core, 16).map((item) => ({
        name: singleLine(item && item.name, 100),
        note: text(item && item.note, 400)
      })).filter((item) => item.name || item.note),
      technical: list(skills.technical, 30).map((item) => ({
        name: singleLine(item && item.name, 100),
        level: singleLine(item && item.level, 80)
      })).filter((item) => item.name),
      technicalEmpty: text(skills.technicalEmpty, 300)
    },
    languages: {
      intro: text(languages.intro, 500),
      items: list(languages.items, 12).map((item) => ({
        name: singleLine(item && item.name, 80),
        level: singleLine(item && item.level, 100),
        note: text(item && item.note, 400)
      })).filter((item) => item.name)
    },
    projects: {
      intro: text(projects.intro, 700),
      emptyTitle: singleLine(projects.emptyTitle, 140),
      emptyText: text(projects.emptyText, 700),
      items: list(projects.items, 24).map((item) => ({
        title: singleLine(item && item.title, 160),
        year: singleLine(item && item.year, 40),
        summary: text(item && item.summary, 1600),
        link: cleanLink(item && item.link),
        tags: list(item && item.tags, 12).map((tag) => singleLine(tag, 40)).filter(Boolean)
      })).filter((item) => item.title || item.summary)
    },
    community: {
      statement: text(community.statement, 1200),
      intro: text(community.intro, 700),
      emptyTitle: singleLine(community.emptyTitle, 140),
      emptyText: text(community.emptyText, 700),
      items: list(community.items, 20).map((item) => ({
        title: singleLine(item && item.title, 160),
        organisation: singleLine(item && item.organisation, 160),
        period: singleLine(item && item.period, 80),
        description: text(item && item.description, 1400)
      })).filter((item) => item.title || item.organisation || item.description)
    },
    objectives: {
      intro: text(objectives.intro, 700),
      items: list(objectives.items, 12).map((item) => ({
        title: singleLine(item && item.title, 140),
        description: text(item && item.description, 800)
      })).filter((item) => item.title || item.description)
    },
    cv: {
      note: text(cv.note, 700)
    },
    contact: {
      intro: text(contact.intro, 700)
    }
  };
}

function mergeDefaults(saved) {
  // Fill only structurally missing fields so that deliberately empty fields
  // saved by the owner are not repopulated with seed content.
  const source = saved && typeof saved === 'object' ? saved : {};
  const shared = source.shared && typeof source.shared === 'object' ? source.shared : {};
  const locales = source.locales && typeof source.locales === 'object' ? source.locales : {};
  const output = {
    version: 1,
    shared: {
      name: singleLine(shared.name, 120),
      email: cleanEmail(shared.email),
      linkedin: cleanLink(shared.linkedin),
      photo: cleanValue(shared.photo, 300),
      location: singleLine(shared.location, 100),
      privacyEmail: cleanEmail(shared.privacyEmail)
    },
    locales: {}
  };

  for (const code of LOCALES) {
    if (locales[code] && typeof locales[code] === 'object') {
      output.locales[code] = normalizeLocale(locales[code]);
    } else {
      output.locales[code] = normalizeLocale(defaultContent.locales[code]);
    }
  }
  return output;
}

function normalizeContent(raw) {
  const content = mergeDefaults(raw);
  // Guarantee a baseline identity if the admin deliberately clears the name.
  if (!content.shared.name) content.shared.name = 'Youcef';
  if (!content.shared.location) content.shared.location = 'Ireland';
  for (const code of LOCALES) {
    if (!content.locales[code].meta.title) {
      content.locales[code].meta.title = defaultContent.locales[code].meta.title;
    }
  }
  return content;
}

const PRIVACY_PATTERNS = [
  {
    id: 'pps',
    label: 'PPS number',
    re: /\b\d{7}[A-Z]{1,2}\b/i
  },
  {
    id: 'iban',
    label: 'IBAN or bank account',
    re: /\b(?:IE\d{2}[A-Z0-9]{12,30}|[A-Z]{2}\d{2}[A-Z0-9]{10,30})\b/i
  },
  {
    id: 'passport',
    label: 'passport details',
    re: /\b(?:passport|جواز\s+السفر|passeport)\b[^\n]{0,40}\b[A-Z0-9]{6,12}\b/i
  },
  {
    id: 'birth',
    label: 'date of birth',
    re: /\b(?:date\s+of\s+birth|d\.?o\.?b\.?|born\s+on|تاريخ\s+الميلاد|date\s+de\s+naissance)\b/i
  },
  {
    id: 'address',
    label: 'home or residential address',
    re: /\b(?:home\s+address|residential\s+address|العنوان\s+السكني|adresse\s+personnelle|adresse\s+du\s+domicile)\b/i
  },
  {
    id: 'immigration',
    label: 'immigration reference',
    re: /\b(?:IRP|GNIB|immigration\s+(?:number|reference)|visa\s+number|residence\s+permit|رقم\s+الإقامة|titre\s+de\s+séjour)\b/i
  },
  {
    id: 'banking',
    label: 'banking details',
    re: /\b(?:IBAN|BIC|SWIFT|account\s+number|bank\s+details|rib\b|coordonnées\s+bancaires|حساب\s+بنكي)\b/i
  },
  {
    id: 'card',
    label: 'payment card number',
    re: /\b(?:\d[ -]?){13,19}\b/
  }
];

function collectStrings(value, path, output) {
  if (typeof value === 'string') {
    output.push({ path, value });
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectStrings(item, `${path}.${index}`, output));
    return;
  }
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      collectStrings(child, path ? `${path}.${key}` : key, output);
    }
  }
}

function findPrivacyRisks(content) {
  const strings = [];
  for (const [code, locale] of Object.entries(content.locales || {})) {
    collectStrings(locale, `locales.${code}`, strings);
  }
  const risks = [];
  for (const item of strings) {
    for (const pattern of PRIVACY_PATTERNS) {
      if (pattern.re.test(item.value)) {
        risks.push({ path: item.path, type: pattern.id, label: pattern.label });
      }
    }
  }
  // De-duplicate by path + type.
  const seen = new Set();
  return risks.filter((risk) => {
    const key = `${risk.path}:${risk.type}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 30);
}

module.exports = {
  LOCALES,
  normalizeContent,
  normalizeLocale,
  findPrivacyRisks,
  cleanEmail,
  cleanLink,
  singleLine,
  text
};
