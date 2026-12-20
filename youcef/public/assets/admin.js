(() => {
  'use strict';

  const state = {
    csrf: null,
    content: null,
    updatedAt: null,
    messages: [],
    activeMessageId: null,
    locale: 'en',
    dirty: false,
    username: '',
    expiresAt: '',
    view: 'overview',
    saving: false
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const els = {
    loginView: $('#login-view'),
    loginForm: $('#login-form'),
    loginError: $('#login-error'),
    dashboard: $('#dashboard-view'),
    views: $$('.admin-view'),
    navItems: $$('.admin-nav__item'),
    viewTitle: $('#view-title'),
    viewEyebrow: $('#view-eyebrow'),
    saveBtn: $('#save-btn'),
    savedPill: $('#saved-pill'),
    status: $('#admin-status'),
    sections: $('#content-sections'),
    localeTabs: $$('[data-locale-tab]'),
    previewPage: $('#preview-page'),
    previewEyebrow: $('#preview-eyebrow'),
    previewTitle: $('#preview-title'),
    previewText: $('#preview-text'),
    previewLang: $('#preview-lang'),
    previewUpdated: $('#preview-updated'),
    messagesList: $('#messages-list'),
    messagesEmpty: $('#messages-empty'),
    messageDetail: $('#message-detail'),
    messagePlaceholder: $('#message-placeholder'),
    navUnread: $('#nav-unread'),
    recentMessages: $('#recent-messages'),
    statMessages: $('#stat-messages'),
    statUnread: $('#stat-unread'),
    statUpdated: $('#stat-updated'),
    adminUsername: $('#admin-username'),
    adminAvatar: $('#admin-avatar'),
    settingsUsername: $('#settings-username'),
    settingsExpiry: $('#settings-expiry'),
    passwordForm: $('#password-form'),
    passwordStatus: $('#password-status'),
    strength: $('#password-strength'),
    privacyDialog: $('#privacy-dialog'),
    privacyWarnings: $('#privacy-warnings'),
    toast: $('#toast')
  };

  const VIEW_META = {
    overview: { title: 'Overview', eyebrow: 'Dashboard' },
    content: { title: 'Content', eyebrow: 'Portfolio editor' },
    messages: { title: 'Messages', eyebrow: 'Contact inbox' },
    settings: { title: 'Settings', eyebrow: 'Account & privacy' }
  };

  const LANG_LABEL = { en: 'EN', fr: 'FR', ar: 'ع' };
  const LANG_NAME = { en: 'English', fr: 'Français', ar: 'العربية' };
  const LOCALE_NAME = { en: 'English', fr: 'French', ar: 'Arabic' };

  /* ---------------------------------------------------------------------
     Small utilities
     --------------------------------------------------------------------- */
  const escapeHtml = (value) => String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const getPath = (obj, path) => path.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);

  const setPath = (obj, path, value) => {
    const keys = path.split('.');
    let cursor = obj;
    keys.forEach((key, index) => {
      if (index === keys.length - 1) {
        cursor[key] = value;
        return;
      }
      if (cursor[key] == null || typeof cursor[key] !== 'object') {
        cursor[key] = /^\d+$/.test(keys[index + 1]) ? [] : {};
      }
      cursor = cursor[key];
    });
  };

  const formatDate = (iso, withTime = false) => {
    if (!iso) return '—';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '—';
    const options = withTime
      ? { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
      : { day: 'numeric', month: 'short', year: 'numeric' };
    return new Intl.DateTimeFormat('en-IE', options).format(date);
  };

  const relativeTime = (iso) => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    const diff = Date.now() - date.getTime();
    const minutes = Math.round(diff / 60000);
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.round(minutes / 60);
    if (hours < 24) return `${hours} h ago`;
    const days = Math.round(hours / 24);
    if (days < 30) return `${days} d ago`;
    return formatDate(iso);
  };

  let toastTimer = null;
  const toast = (message, isError = false) => {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.toggle('is-error', isError);
    els.toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.hidden = true;
    }, 4200);
  };

  const showStatus = (message, isError = false) => {
    if (!els.status) return;
    els.status.textContent = message;
    els.status.classList.toggle('is-error', isError);
    els.status.hidden = false;
    window.clearTimeout(showStatus.timer);
    showStatus.timer = window.setTimeout(() => {
      els.status.hidden = true;
    }, 5000);
  };

  const markDirty = (dirty = true) => {
    state.dirty = dirty;
    if (els.savedPill) els.savedPill.hidden = dirty || !state.content;
  };

  const setBusy = (button, busy, label) => {
    if (!button) return;
    button.disabled = busy;
    button.setAttribute('aria-busy', busy ? 'true' : 'false');
    const labelEl = button.querySelector('[data-save-label], [data-login-label]');
    if (labelEl && label) labelEl.textContent = label;
  };

  /* ---------------------------------------------------------------------
     API
     --------------------------------------------------------------------- */
  const api = async (path, { method = 'GET', body, headers = {}, raw = false } = {}) => {
    const options = { method, headers: { Accept: 'application/json', ...headers }, credentials: 'same-origin' };
    if (body !== undefined) {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }
    if (state.csrf && method !== 'GET') options.headers['X-CSRF-Token'] = state.csrf;
    const response = await fetch(path, options);
    if (raw) return response;
    let data = {};
    try {
      data = await response.json();
    } catch {
      data = {};
    }
    if (!response.ok) {
      const error = new Error(data.error || data.message || `Request failed (${response.status}).`);
      error.status = response.status;
      error.data = data;
      if (response.status === 401 && path !== '/api/admin/login') {
        showLogin();
      }
      throw error;
    }
    return data;
  };

  /* ---------------------------------------------------------------------
     Views
     --------------------------------------------------------------------- */
  const setView = (view) => {
    state.view = view;
    els.views.forEach((section) => {
      section.classList.toggle('is-active', section.id === `view-${view}`);
    });
    els.navItems.forEach((item) => {
      const active = item.dataset.view === view;
      item.classList.toggle('is-active', active);
      if (active) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });
    const meta = VIEW_META[view] || VIEW_META.overview;
    if (els.viewTitle) els.viewTitle.textContent = meta.title;
    if (els.viewEyebrow) els.viewEyebrow.textContent = meta.eyebrow;
    if (els.saveBtn) els.saveBtn.hidden = view !== 'content';
    if (view === 'messages') loadMessages();
    if (view === 'content' && state.content && !els.sections.hasChildNodes()) renderEditor();
  };

  /* ---------------------------------------------------------------------
     Auth
     --------------------------------------------------------------------- */
  const showLogin = () => {
    if (els.loginView) els.loginView.hidden = false;
    if (els.dashboard) els.dashboard.hidden = true;
    state.csrf = null;
    state.content = null;
    markDirty(false);
    const input = $('#login-username');
    if (input) window.setTimeout(() => input.focus(), 60);
  };

  const showDashboard = (session) => {
    state.csrf = session.csrf;
    state.username = session.username;
    state.expiresAt = session.expiresAt;
    if (els.loginView) els.loginView.hidden = true;
    if (els.dashboard) els.dashboard.hidden = false;
    if (els.adminUsername) els.adminUsername.textContent = session.username;
    if (els.settingsUsername) els.settingsUsername.textContent = session.username;
    if (els.adminAvatar) els.adminAvatar.textContent = (session.username[0] || 'Y').toUpperCase();
    if (els.settingsExpiry) els.settingsExpiry.textContent = formatDate(session.expiresAt, true);
  };

  if (els.loginForm) {
    els.loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const submit = els.loginForm.querySelector('button[type="submit"]');
      if (els.loginError) els.loginError.hidden = true;
      setBusy(submit, true, 'Signing in…');
      try {
        const username = $('#login-username').value.trim();
        const password = $('#login-password').value;
        const session = await api('/api/admin/login', { method: 'POST', body: { username, password } });
        els.loginForm.reset();
        showDashboard(session);
        await loadContent();
        setView('overview');
      } catch (error) {
        if (els.loginError) {
          els.loginError.textContent = error.message;
          els.loginError.hidden = false;
        }
      } finally {
        setBusy(submit, false, 'Sign in');
      }
    });
  }

  const logout = async () => {
    try {
      await api('/api/admin/logout', { method: 'POST' });
    } catch {
      /* session may already be gone */
    }
    showLogin();
    toast('You have been signed out.');
  };

  const logoutBtn = $('#logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);
  const signoutBtn = $('#signout-btn');
  if (signoutBtn) signoutBtn.addEventListener('click', logout);

  /* ---------------------------------------------------------------------
     Content loading
     --------------------------------------------------------------------- */
  const loadContent = async () => {
    const data = await api('/api/admin/content');
    state.content = data.content;
    state.updatedAt = data.updatedAt;
    markDirty(false);
    renderStats(data.stats || {});
    if (els.previewUpdated) els.previewUpdated.textContent = `Last updated: ${formatDate(state.updatedAt)}`;
    if (els.sections) els.sections.innerHTML = '';
    renderEditor();
    updatePreview();
  };

  const renderStats = (stats) => {
    if (els.statMessages) els.statMessages.textContent = String(stats.messages ?? 0);
    if (els.statUnread) els.statUnread.textContent = String(stats.unread ?? 0);
    if (els.statUpdated) els.statUpdated.textContent = formatDate(state.updatedAt);
    updateUnread(stats.unread ?? 0);
  };

  const updateUnread = (count) => {
    if (!els.navUnread) return;
    els.navUnread.hidden = !count;
    els.navUnread.textContent = String(count);
  };

  /* ---------------------------------------------------------------------
     Editor schema
     --------------------------------------------------------------------- */
  const listField = (key, label, itemFields, { itemTitle, max = 30, note = '' } = {}) => ({
    key, label, type: 'list', itemFields, itemTitle, max, note
  });

  const SCHEMA = [
    {
      id: 'home',
      title: 'Home & introduction',
      fields: [
        { key: 'hero.eyebrow', label: 'Eyebrow line', type: 'text', placeholder: 'Algerian professional · Based in Ireland' },
        { key: 'hero.headline', label: 'Headline', type: 'text' },
        { key: 'hero.accent', label: 'Accent word', type: 'text', note: 'Displayed in italic gold under the headline.' },
        { key: 'hero.intro', label: 'Short introduction', type: 'textarea' },
        { key: 'hero.availability', label: 'Availability line', type: 'text' },
        { key: 'hero.primaryCta', label: 'Primary button label', type: 'text' },
        { key: 'hero.secondaryCta', label: 'Secondary button label', type: 'text' },
        { key: 'meta.title', label: 'Page title (SEO)', type: 'text', note: 'Shown in search results and browser tabs.' },
        { key: 'meta.description', label: 'Meta description (SEO)', type: 'textarea', note: 'Aim for 140–160 characters.' }
      ]
    },
    {
      id: 'about',
      title: 'About me',
      fields: [
        { key: 'about.lead', label: 'Lead sentence', type: 'textarea' },
        { key: 'about.paragraphs', label: 'Biography paragraphs', type: 'lines', listMode: 'paragraphs', rows: 4, note: 'One paragraph per block, separated by a blank line.' },
        { key: 'about.quote', label: 'Personal quote', type: 'textarea' },
        listField('about.values', 'Values', [
          { key: 'title', label: 'Title', type: 'text' },
          { key: 'description', label: 'Description', type: 'textarea' }
        ], { itemTitle: (item) => item.title || 'Value', max: 12 })
      ]
    },
    {
      id: 'experience',
      title: 'Professional experience',
      fields: [
        { key: 'experience.intro', label: 'Introduction', type: 'textarea' },
        { key: 'experience.emptyTitle', label: 'Empty-state title', type: 'text' },
        { key: 'experience.emptyText', label: 'Empty-state text', type: 'textarea' },
        listField('experience.items', 'Roles', [
          { key: 'role', label: 'Job title', type: 'text' },
          { key: 'company', label: 'Employer', type: 'text' },
          { key: 'location', label: 'Location', type: 'text' },
          { key: 'period', label: 'Period', type: 'text', placeholder: '2022 — 2024' },
          { key: 'description', label: 'Responsibilities', type: 'textarea' },
          { key: 'achievements', label: 'Achievements', type: 'lines', listMode: 'lines', rows: 3, note: 'One achievement per line.' }
        ], { itemTitle: (item) => item.role || 'Role', max: 30, note: 'Only add verified, approved roles.' })
      ]
    },
    {
      id: 'education',
      title: 'Education & certifications',
      fields: [
        { key: 'education.intro', label: 'Introduction', type: 'textarea' },
        { key: 'education.emptyTitle', label: 'Empty-state title', type: 'text' },
        { key: 'education.emptyText', label: 'Empty-state text', type: 'textarea' },
        listField('education.items', 'Qualifications', [
          { key: 'qualification', label: 'Qualification', type: 'text' },
          { key: 'institution', label: 'Institution', type: 'text' },
          { key: 'location', label: 'Location', type: 'text' },
          { key: 'period', label: 'Year / period', type: 'text' },
          { key: 'description', label: 'Description', type: 'textarea' }
        ], { itemTitle: (item) => item.qualification || 'Qualification', max: 30 })
      ]
    },
    {
      id: 'skills',
      title: 'Skills & languages',
      fields: [
        { key: 'skills.intro', label: 'Introduction', type: 'textarea' },
        listField('skills.core', 'Core strengths', [
          { key: 'name', label: 'Skill', type: 'text' },
          { key: 'note', label: 'Note', type: 'textarea' }
        ], { itemTitle: (item) => item.name || 'Skill', max: 16 }),
        listField('skills.technical', 'Technical skills', [
          { key: 'name', label: 'Skill / tool', type: 'text' },
          { key: 'level', label: 'Level', type: 'text', placeholder: 'Intermediate' }
        ], { itemTitle: (item) => item.name || 'Technical skill', max: 30 }),
        { key: 'skills.technicalEmpty', label: 'Technical empty-state text', type: 'text' },
        { key: 'languages.intro', label: 'Languages introduction', type: 'textarea' },
        listField('languages.items', 'Languages', [
          { key: 'name', label: 'Language', type: 'text' },
          { key: 'level', label: 'Level', type: 'text' },
          { key: 'note', label: 'Note', type: 'textarea' }
        ], { itemTitle: (item) => item.name || 'Language', max: 12 })
      ]
    },
    {
      id: 'projects',
      title: 'Projects & achievements',
      fields: [
        { key: 'projects.intro', label: 'Introduction', type: 'textarea' },
        { key: 'projects.emptyTitle', label: 'Empty-state title', type: 'text' },
        { key: 'projects.emptyText', label: 'Empty-state text', type: 'textarea' },
        listField('projects.items', 'Projects', [
          { key: 'title', label: 'Title', type: 'text' },
          { key: 'year', label: 'Year', type: 'text' },
          { key: 'summary', label: 'Summary', type: 'textarea' },
          { key: 'link', label: 'Link (https://…)', type: 'text', placeholder: 'https://' },
          { key: 'tags', label: 'Tags', type: 'lines', listMode: 'lines', rows: 2, note: 'One tag per line.' }
        ], { itemTitle: (item) => item.title || 'Project', max: 24 })
      ]
    },
    {
      id: 'community',
      title: 'Community & volunteering',
      fields: [
        { key: 'community.statement', label: 'Statement', type: 'textarea' },
        { key: 'community.intro', label: 'Introduction', type: 'textarea' },
        { key: 'community.emptyTitle', label: 'Empty-state title', type: 'text' },
        { key: 'community.emptyText', label: 'Empty-state text', type: 'textarea' },
        listField('community.items', 'Activities', [
          { key: 'title', label: 'Activity', type: 'text' },
          { key: 'organisation', label: 'Organisation', type: 'text' },
          { key: 'period', label: 'Period', type: 'text' },
          { key: 'description', label: 'Description', type: 'textarea' }
        ], { itemTitle: (item) => item.title || 'Activity', max: 20 })
      ]
    },
    {
      id: 'objectives',
      title: 'Career objectives',
      fields: [
        { key: 'objectives.intro', label: 'Introduction', type: 'textarea' },
        listField('objectives.items', 'Objectives', [
          { key: 'title', label: 'Title', type: 'text' },
          { key: 'description', label: 'Description', type: 'textarea' }
        ], { itemTitle: (item) => item.title || 'Objective', max: 12 })
      ]
    },
    {
      id: 'contact',
      title: 'CV & contact',
      fields: [
        { key: 'cv.note', label: 'CV note', type: 'textarea', note: 'Shown in the CV section and used in the PDF.' },
        { key: 'contact.intro', label: 'Contact introduction', type: 'textarea' }
      ]
    }
  ];

  const IDENTITY_FIELDS = [
    { key: 'name', label: 'Professional name', type: 'text' },
    { key: 'email', label: 'Professional email', type: 'email', placeholder: 'name@example.com' },
    { key: 'linkedin', label: 'LinkedIn URL', type: 'text', placeholder: 'https://www.linkedin.com/in/…' },
    { key: 'location', label: 'Public location', type: 'text', note: 'A country or city only. Never a home address.' },
    { key: 'privacyEmail', label: 'Privacy contact email', type: 'email', note: 'Optional. Included in the privacy notice.' }
  ];

  const escapeValue = (value) => (value == null ? '' : String(value));

  const fieldHtml = (field, basePath, value, scope) => {
    const id = `f-${basePath.replace(/[^a-z0-9]/gi, '-')}`;
    const dataAttr = scope === 'shared' ? `data-shared="${field.key}"` : `data-path="${basePath}"`;
    const common = `${dataAttr} data-field-type="${field.type}" id="${id}"`;
    if (field.type === 'textarea') {
      return `<div class="admin-field">
        <label for="${id}">${escapeHtml(field.label)}</label>
        <textarea ${common} rows="3" placeholder="${escapeHtml(field.placeholder || '')}">${escapeHtml(escapeValue(value))}</textarea>
        ${field.note ? `<p class="field-note">${escapeHtml(field.note)}</p>` : ''}
      </div>`;
    }
    if (field.type === 'lines') {
      const joined = field.listMode === 'paragraphs'
        ? (Array.isArray(value) ? value.join('\n\n') : '')
        : (Array.isArray(value) ? value.join('\n') : '');
      return `<div class="admin-field">
        <label for="${id}">${escapeHtml(field.label)}</label>
        <textarea ${common} data-list-mode="${field.listMode || 'lines'}" rows="${field.rows || 3}" placeholder="${escapeHtml(field.placeholder || '')}">${escapeHtml(joined)}</textarea>
        ${field.note ? `<p class="field-note">${escapeHtml(field.note)}</p>` : ''}
      </div>`;
    }
    return `<div class="admin-field">
      <label for="${id}">${escapeHtml(field.label)}</label>
      <input ${common} type="${field.type === 'email' ? 'email' : 'text'}" value="${escapeHtml(escapeValue(value))}" placeholder="${escapeHtml(field.placeholder || '')}" autocomplete="off">
      ${field.note ? `<p class="field-note">${escapeHtml(field.note)}</p>` : ''}
    </div>`;
  };

  const itemFieldsHtml = (field, basePath, item, itemIndex) => field.itemFields.map((itemField) => {
    const value = item ? item[itemField.key] : '';
    return fieldHtml(itemField, `${basePath}.${itemIndex}.${itemField.key}`, value, 'locale');
  }).join('');

  const listHtml = (field, basePath, items) => {
    const list = Array.isArray(items) ? items : [];
    const itemTitle = typeof field.itemTitle === 'function' ? field.itemTitle : () => 'Item';
    return `<div class="repeatable" data-list="${basePath}" data-max="${field.max || 30}">
      <div class="repeatable__head">
        <span>${escapeHtml(field.label)}</span>
        <span>${list.length} / ${field.max || 30}</span>
      </div>
      ${field.note ? `<p class="field-note" style="margin-bottom:8px">${escapeHtml(field.note)}</p>` : ''}
      <div class="repeatable__items">
        ${list.length ? list.map((item, index) => `<div class="repeatable__item" data-item-index="${index}">
          <div class="repeatable__item-head">
            <span class="repeatable__item-title">${escapeHtml(itemTitle(item) || `Item ${index + 1}`)}</span>
            <button type="button" class="remove-btn" data-remove-item="${basePath}.${index}">Remove</button>
          </div>
          <div class="editor-grid">${itemFieldsHtml(field, basePath, item, index)}</div>
        </div>`).join('') : `<p class="repeatable__empty">Nothing added yet.</p>`}
      </div>
      <button type="button" class="admin-btn admin-btn--ghost admin-btn--sm repeatable__add" data-add-item="${basePath}"${list.length >= (field.max || 30) ? ' disabled' : ''}>+ Add ${escapeHtml(field.label.replace(/s$/, ''))}</button>
    </div>`;
  };

  const editorCard = (id, title, count, bodyHtml, open = false) => `<article class="editor-card${open ? ' is-open' : ''}" data-card="${id}">
    <header class="editor-card__head" data-toggle-card="${id}">
      <span class="editor-card__title">${escapeHtml(title)}${count != null ? ` <span class="editor-card__count">${count}</span>` : ''}</span>
      <span class="editor-card__chevron" aria-hidden="true"></span>
    </header>
    <div class="editor-card__body">${bodyHtml}</div>
  </article>`;

  const identityHtml = () => {
    const shared = state.content.shared;
    const photo = shared.photo || '';
    return `<div class="identity-row">
      <div class="identity-portrait" id="identity-portrait">
        ${photo ? `<img src="${escapeHtml(photo)}" alt="Portrait preview">` : `<span class="identity-portrait__fallback" aria-hidden="true">Y</span>`}
      </div>
      <div class="identity-fields">
        <div class="editor-grid">
          ${IDENTITY_FIELDS.map((field) => fieldHtml(field, field.key, shared[field.key], 'shared')).join('')}
        </div>
        <div class="upload-row">
          <label class="admin-btn admin-btn--ghost admin-btn--sm" for="portrait-upload" tabindex="0">Upload portrait
            <input id="portrait-upload" type="file" accept="image/jpeg,image/png,image/webp" hidden>
          </label>
          ${photo ? `<button type="button" class="admin-btn admin-btn--danger admin-btn--sm" id="remove-portrait">Remove</button>` : ''}
          <span class="upload-status" id="upload-status">JPEG, PNG or WebP · max 3 MB</span>
        </div>
      </div>
    </div>`;
  };

  const renderEditor = () => {
    if (!els.sections || !state.content) return;
    const openCards = new Set($$('.editor-card.is-open', els.sections).map((card) => card.dataset.card));
    const locale = state.locale;
    const loc = state.content.locales[locale];
    const html = [
      editorCard('identity', 'Identity & portrait', null, identityHtml(), true),
      ...SCHEMA.map((group, index) => {
        const body = group.fields.map((field) => {
          if (field.type === 'list') {
            return listHtml(field, field.key, getPath(loc, field.key));
          }
          return fieldHtml(field, field.key, getPath(loc, field.key), 'locale');
        }).join('');
        return editorCard(group.id, `${group.title} · ${LOCALE_NAME[locale]}`, null, `<div class="editor-grid editor-grid--single">${body}</div>`, index === 0);
      })
    ].join('');
    els.sections.innerHTML = html;
    if (openCards.size) {
      $$('.editor-card', els.sections).forEach((card) => {
        if (openCards.has(card.dataset.card)) card.classList.add('is-open');
      });
    }
  };

  /* ---------------------------------------------------------------------
     Editor interactions
     --------------------------------------------------------------------- */
  const parseLinesValue = (value, mode) => {
    if (mode === 'paragraphs') {
      return value.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
    }
    return value.split('\n').map((line) => line.trim()).filter(Boolean);
  };

  const onEditorInput = (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return;
    if (target.dataset.path) {
      const loc = state.content.locales[state.locale];
      let value = target.value;
      if (target.dataset.fieldType === 'lines') {
        value = parseLinesValue(value, target.dataset.listMode);
      }
      setPath(loc, target.dataset.path, value);
      markDirty(true);
      updatePreview();
    }
    if (target.dataset.shared) {
      state.content.shared[target.dataset.shared] = target.value;
      markDirty(true);
    }
  };

  const newItem = (field) => {
    const item = {};
    field.itemFields.forEach((itemField) => {
      item[itemField.key] = itemField.type === 'lines' ? [] : '';
    });
    return item;
  };

  const onEditorClick = (event) => {
    const toggle = event.target.closest('[data-toggle-card]');
    if (toggle) {
      const card = toggle.closest('.editor-card');
      if (card) card.classList.toggle('is-open');
      return;
    }
    const remove = event.target.closest('[data-remove-item]');
    if (remove) {
      const path = remove.dataset.removeItem;
      const parentPath = path.split('.').slice(0, -1).join('.');
      const index = Number(path.split('.').slice(-1)[0]);
      const list = getPath(state.content.locales[state.locale], parentPath);
      if (Array.isArray(list)) {
        list.splice(index, 1);
        markDirty(true);
        renderEditor();
        updatePreview();
      }
      return;
    }
    if (event.target.closest('#remove-portrait')) {
      state.content.shared.photo = '';
      markDirty(true);
      renderEditor();
      return;
    }
    const add = event.target.closest('[data-add-item]');
    if (add) {
      const path = add.dataset.addItem;
      const field = SCHEMA.flatMap((group) => group.fields).find((item) => item.type === 'list' && item.key === path);
      if (!field) return;
      const list = getPath(state.content.locales[state.locale], path);
      if (!Array.isArray(list)) return;
      if (list.length >= (field.max || 30)) return;
      list.push(newItem(field));
      markDirty(true);
      renderEditor();
    }
  };

  if (els.sections) {
    els.sections.addEventListener('input', onEditorInput);
    els.sections.addEventListener('click', onEditorClick);
    els.sections.addEventListener('change', (event) => {
      if (event.target && event.target.id === 'portrait-upload') uploadPortrait(event.target);
    });
  }

  /* ---------------------------------------------------------------------
     Portrait upload
     --------------------------------------------------------------------- */
  const readFileAsDataUrl = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('The image could not be read.'));
    reader.readAsDataURL(file);
  });

  const uploadPortrait = async (input) => {
    const file = input.files && input.files[0];
    if (!file) return;
    const status = $('#upload-status');
    const setUploadStatus = (message, kind = '') => {
      if (!status) return;
      status.textContent = message;
      status.className = `upload-status${kind ? ` is-${kind}` : ''}`;
    };
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      setUploadStatus('Please choose a JPEG, PNG or WebP image.', 'error');
      input.value = '';
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setUploadStatus('The image must be 3 MB or smaller.', 'error');
      input.value = '';
      return;
    }
    setUploadStatus('Uploading…');
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const result = await api('/api/admin/upload', { method: 'POST', body: { dataUrl } });
      state.content.shared.photo = result.url;
      markDirty(true);
      renderEditor();
      setUploadStatus('Portrait uploaded. Publish changes to make it live.', 'success');
    } catch (error) {
      setUploadStatus(error.message, 'error');
    } finally {
      input.value = '';
    }
  };

  /* ---------------------------------------------------------------------
     Preview
     --------------------------------------------------------------------- */
  const updatePreview = () => {
    if (!state.content || !els.previewPage) return;
    const loc = state.content.locales[state.locale];
    if (!loc) return;
    els.previewPage.setAttribute('dir', state.locale === 'ar' ? 'rtl' : 'ltr');
    if (els.previewLang) els.previewLang.textContent = LANG_LABEL[state.locale] || 'EN';
    if (els.previewEyebrow) els.previewEyebrow.textContent = loc.hero.eyebrow || '';
    if (els.previewTitle) els.previewTitle.textContent = `${loc.hero.headline || ''} ${loc.hero.accent || ''}`.trim();
    if (els.previewText) els.previewText.textContent = loc.hero.intro || '';
    const location = $('#preview-location');
    if (location) location.textContent = state.content.shared.location || 'Ireland';
  };

  /* ---------------------------------------------------------------------
     Saving
     --------------------------------------------------------------------- */
  const publish = async (privacyConfirmed = false) => {
    if (!state.content || state.saving) return;
    state.saving = true;
    setBusy(els.saveBtn, true, 'Publishing…');
    try {
      const result = await api('/api/admin/content', {
        method: 'PUT',
        body: { content: state.content, privacyConfirmed }
      });
      state.content = result.content;
      state.updatedAt = result.updatedAt;
      markDirty(false);
      if (els.statUpdated) els.statUpdated.textContent = formatDate(state.updatedAt);
      if (els.previewUpdated) els.previewUpdated.textContent = `Last updated: ${formatDate(state.updatedAt)}`;
      showStatus('Published. Your portfolio is up to date.');
      toast('Changes published successfully.');
      renderEditor();
      updatePreview();
    } catch (error) {
      if (error.status === 422 && error.data && error.data.error === 'privacy') {
        openPrivacyDialog(error.data.warnings || []);
      } else {
        showStatus(error.message, true);
        toast(error.message, true);
      }
    } finally {
      state.saving = false;
      setBusy(els.saveBtn, false, 'Publish changes');
    }
  };

  const openPrivacyDialog = (warnings) => {
    if (!els.privacyDialog) return;
    if (els.privacyWarnings) {
      els.privacyWarnings.innerHTML = warnings.map((warning) => (
        `<li><strong>Possible ${escapeHtml(warning.label)}</strong><br><code>${escapeHtml(warning.path)}</code></li>`
      )).join('');
    }
    els.privacyDialog.returnValue = '';
    if (typeof els.privacyDialog.showModal === 'function') {
      els.privacyDialog.showModal();
    } else if (window.confirm('Sensitive information may be present. Publish anyway?')) {
      publish(true);
    }
  };

  if (els.privacyDialog) {
    els.privacyDialog.addEventListener('close', () => {
      if (els.privacyDialog.returnValue === 'confirm') publish(true);
    });
  }

  if (els.saveBtn) {
    els.saveBtn.addEventListener('click', () => {
      if (!state.dirty) {
        toast('There are no unpublished changes.');
        return;
      }
      publish(false);
    });
  }

  /* ---------------------------------------------------------------------
     Locale tabs
     --------------------------------------------------------------------- */
  els.localeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      state.locale = tab.dataset.localeTab;
      els.localeTabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      renderEditor();
      updatePreview();
    });
  });

  /* ---------------------------------------------------------------------
     Messages
     --------------------------------------------------------------------- */
  const loadMessages = async () => {
    if (!els.messagesList) return;
    try {
      const data = await api('/api/admin/messages');
      state.messages = data.messages || [];
      renderMessages();
    } catch (error) {
      toast(error.message, true);
    }
  };

  const renderMessages = () => {
    const unread = state.messages.filter((message) => !message.isRead).length;
    updateUnread(unread);
    if (els.statUnread) els.statUnread.textContent = String(unread);

    if (!state.messages.length) {
      els.messagesList.innerHTML = `<div class="messages-empty">
        <span class="messages-empty__mark" aria-hidden="true">✉</span>
        <h2>No messages yet</h2>
        <p>Enquiries sent through the portfolio contact form will appear here.</p>
      </div>`;
      if (els.messageDetail) els.messageDetail.hidden = true;
      if (els.messagePlaceholder) els.messagePlaceholder.hidden = false;
      renderRecent();
      return;
    }

    els.messagesList.innerHTML = state.messages.map((message) => `<button type="button" class="message-item${message.isRead ? '' : ' is-unread'}${message.id === state.activeMessageId ? ' is-active' : ''}" data-message-id="${message.id}">
      <span class="message-item__top">
        <span class="message-item__name">${escapeHtml(message.name)}</span>
        <time datetime="${escapeHtml(message.createdAt)}">${escapeHtml(relativeTime(message.createdAt))}</time>
      </span>
      <span class="message-item__subject">${escapeHtml(message.subject || 'No subject')}</span>
      <span class="message-item__preview">${escapeHtml(message.message.slice(0, 110))}</span>
    </button>`).join('');
    renderRecent();
    if (state.activeMessageId) {
      const active = state.messages.find((message) => message.id === state.activeMessageId);
      if (active) openMessage(active, false);
    }
  };

  const renderRecent = () => {
    if (!els.recentMessages) return;
    if (!state.messages.length) {
      els.recentMessages.innerHTML = '<p class="admin-muted">No messages yet. Contact form enquiries will appear here.</p>';
      return;
    }
    els.recentMessages.innerHTML = state.messages.slice(0, 4).map((message) => `<div class="recent-message">
      <div>
        <div class="recent-message__name">${escapeHtml(message.name)}${message.isRead ? '' : ' <span class="admin-tag">New</span>'}</div>
        <div class="recent-message__subject">${escapeHtml(message.subject || message.message.slice(0, 80))}</div>
      </div>
      <time datetime="${escapeHtml(message.createdAt)}">${escapeHtml(relativeTime(message.createdAt))}</time>
    </div>`).join('');
  };

  const openMessage = async (message, markRead = true) => {
    state.activeMessageId = message.id;
    if (els.messageDetail) els.messageDetail.hidden = false;
    if (els.messagePlaceholder) els.messagePlaceholder.hidden = true;
    const subject = $('#message-subject');
    const from = $('#message-from');
    const date = $('#message-date');
    const body = $('#message-body');
    const reply = $('#message-reply');
    if (subject) subject.textContent = message.subject || 'No subject';
    if (from) from.textContent = `${message.name} · ${message.email}`;
    if (date) {
      date.textContent = formatDate(message.createdAt, true);
      date.setAttribute('datetime', message.createdAt);
    }
    if (body) body.textContent = message.message;
    if (reply) {
      reply.href = `mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(`Re: ${message.subject || 'Your message'}`)}`;
    }
    const readBtn = $('#message-read');
    if (readBtn) readBtn.textContent = message.isRead ? 'Mark as unread' : 'Mark as read';

    $$('.message-item').forEach((item) => {
      item.classList.toggle('is-active', Number(item.dataset.messageId) === message.id);
    });

    if (markRead && !message.isRead) {
      try {
        await api(`/api/admin/messages/${message.id}`, { method: 'PATCH', body: { isRead: true } });
        message.isRead = true;
        renderMessages();
      } catch (error) {
        toast(error.message, true);
      }
    }
  };

  if (els.messagesList) {
    els.messagesList.addEventListener('click', (event) => {
      const item = event.target.closest('[data-message-id]');
      if (!item) return;
      const message = state.messages.find((entry) => entry.id === Number(item.dataset.messageId));
      if (message) openMessage(message);
    });
  }

  const readBtn = $('#message-read');
  if (readBtn) {
    readBtn.addEventListener('click', async () => {
      const message = state.messages.find((entry) => entry.id === state.activeMessageId);
      if (!message) return;
      try {
        await api(`/api/admin/messages/${message.id}`, { method: 'PATCH', body: { isRead: !message.isRead } });
        message.isRead = !message.isRead;
        renderMessages();
        openMessage(message, false);
      } catch (error) {
        toast(error.message, true);
      }
    });
  }

  const deleteBtn = $('#message-delete');
  if (deleteBtn) {
    deleteBtn.addEventListener('click', async () => {
      const message = state.messages.find((entry) => entry.id === state.activeMessageId);
      if (!message) return;
      if (!window.confirm('Delete this message permanently?')) return;
      try {
        await api(`/api/admin/messages/${message.id}`, { method: 'DELETE' });
        state.messages = state.messages.filter((entry) => entry.id !== message.id);
        state.activeMessageId = null;
        if (els.messageDetail) els.messageDetail.hidden = true;
        if (els.messagePlaceholder) els.messagePlaceholder.hidden = false;
        renderMessages();
        toast('Message deleted.');
      } catch (error) {
        toast(error.message, true);
      }
    });
  }

  /* ---------------------------------------------------------------------
     Settings / password
     --------------------------------------------------------------------- */
  const passwordInput = $('#new-password');
  if (passwordInput && els.strength) {
    passwordInput.addEventListener('input', () => {
      const value = passwordInput.value;
      let score = 0;
      if (value.length >= 12) score += 1;
      if (value.length >= 18) score += 1;
      if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
      if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score += 1;
      els.strength.dataset.score = String(Math.min(score, 4));
    });
  }

  if (els.passwordForm) {
    els.passwordForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const currentPassword = $('#current-password').value;
      const newPassword = $('#new-password').value;
      const confirmPassword = $('#confirm-password').value;
      const showPasswordStatus = (message, success = false) => {
        if (!els.passwordStatus) return;
        els.passwordStatus.textContent = message;
        els.passwordStatus.classList.toggle('admin-alert--success', success);
        els.passwordStatus.hidden = false;
      };
      if (newPassword !== confirmPassword) {
        showPasswordStatus('The new passwords do not match.');
        return;
      }
      if (newPassword.length < 12) {
        showPasswordStatus('The new password must be at least 12 characters.');
        return;
      }
      const submit = els.passwordForm.querySelector('button[type="submit"]');
      setBusy(submit, true);
      try {
        const result = await api('/api/admin/password', {
          method: 'POST',
          body: { currentPassword, newPassword }
        });
        els.passwordForm.reset();
        if (els.strength) els.strength.dataset.score = '0';
        showPasswordStatus(result.message || 'Password changed.', true);
        window.setTimeout(showLogin, 1400);
      } catch (error) {
        showPasswordStatus(error.message);
      } finally {
        setBusy(submit, false);
      }
    });
  }

  /* ---------------------------------------------------------------------
     Misc UI bindings
     --------------------------------------------------------------------- */
  $$('[data-password-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const input = document.getElementById(button.dataset.passwordToggle);
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      button.textContent = show ? 'Hide' : 'Show';
      button.setAttribute('aria-pressed', show ? 'true' : 'false');
      button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  });

  els.navItems.forEach((item) => {
    item.addEventListener('click', () => setView(item.dataset.view));
  });

  $$('[data-go]').forEach((button) => {
    button.addEventListener('click', () => setView(button.dataset.go));
  });

  window.addEventListener('beforeunload', (event) => {
    if (!state.dirty) return;
    event.preventDefault();
    event.returnValue = '';
  });

  /* ---------------------------------------------------------------------
     Boot
     --------------------------------------------------------------------- */
  const boot = async () => {
    try {
      const session = await api('/api/admin/session');
      showDashboard(session);
      await loadContent();
      setView('overview');
    } catch {
      showLogin();
    }
  };

  boot();
})();
