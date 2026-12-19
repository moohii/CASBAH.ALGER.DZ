/* =====================================================================
   CASBAH ALGER · PHASE 3
   Client-side archive search & discovery engine.
   Data: phase3/archive-data.js (generated from the real archive).
   No dependencies.
   ===================================================================== */
(() => {
  'use strict';
  const DATA = window.ARCHIVE_DATA;
  if (!Array.isArray(DATA) || !DATA.length) return;

  /* image dimensions (used for width/height on dynamically built images) */
  let IMG_META = null;
  try {
    fetch('phase5/image-manifest.json').then(r => (r && r.ok ? r.json() : null)).then(m => { IMG_META = m; }).catch(() => {});
  } catch (e) {}

  /* record schema: [id, url, ar, fr, year, dateLabel, isoDate, theme, image, hasVideo] */
  const ID = 0, URL = 1, AR = 2, FR = 3, YEAR = 4, DATE = 5, ISO = 6, THEME = 7, IMG = 8, VID = 9;

  const THEME_L = {
    quran: ['قصص وعبر', 'Récits & leçons'],
    history: ['تاريخ القصبة', 'Histoire de la Casbah'],
    memory: ['ذكريات الأماكن', 'Lieux & souvenirs'],
    thoughts: ['خواطر وأفكار', 'Réflexions'],
    ai: ['ذكاء اصطناعي', 'Intelligence artificielle']
  };
  const isFr = () => document.documentElement.lang === 'fr';
  const L = (ar, fr) => (isFr() ? fr : ar);

  /* image paths are stored without the images/ folder; resolve them */
  const imgSrc = p => (p && !p.startsWith('images/')) ? 'images/' + p : (p || '');

  /* ---------------- Arabic-aware normalization ----------------
     Only normalized copies are used for matching; stored text is never modified. */
  const MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/;
  const normalize = s => {
    let out = '';
    const src = String(s || '');
    for (let i = 0; i < src.length; i++) {
      const c = src[i];
      if (MARKS.test(c)) continue;
      let n = c;
      if ('أإآٱ'.includes(c)) n = 'ا';
      else if (c === 'ى') n = 'ي';
      else if (c === 'ؤ') n = 'و';
      else if (c === 'ئ') n = 'ي';
      else if (c === 'ة') n = 'ه';
      else if (/[٠-٩]/.test(c)) n = String(c.charCodeAt(0) - 0x660);
      else if (/[۰-۹]/.test(c)) n = String(c.charCodeAt(0) - 0x6F0);
      else n = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      out += n;
    }
    return out.replace(/\s+/g, ' ').trim();
  };

  /* ---------------- records index ---------------- */
  const recs = DATA.map((r, i) => ({
    i,
    r,
    nAr: normalize(r[AR]),
    nFr: normalize(r[FR]),
    nId: normalize(r[ID]),
    nAll: normalize(r[AR] + ' ' + r[FR] + ' ' + r[ID] + ' ' + r[DATE])
  }));

  /* ---------------- state ---------------- */
  const state = { q: '', tokens: [], year: 'all', theme: 'all', from: '', to: '', sort: 'new', scope: 'all', pid: '', mImg: false, mVid: false };
  const PAGE = 20;
  let shown = PAGE, filtered = [], lastFocus = null;

  /* ---------------- elements ---------------- */
  const $ = id => document.getElementById(id);
  const qEl = $('q'), qClear = $('qClear'), yearBox = $('yearChips'), themeEl = $('theme'),
    fromEl = $('from'), toEl = $('to'), sortEl = $('sort'), scopeEl = $('scope'), pidEl = $('pid'),
    mImgEl = $('mImg'), mVidEl = $('mVid'), activeEl = $('activeFilters'), countEl = $('count'),
    resultsEl = $('results'), moreEl = $('more');
  const modal = $('postModal'), pmBox = modal && modal.querySelector('.pm-box'), pmMedia = $('pmMedia'),
    pmImg = $('pmImg'), pmYear = $('pmYear'), pmDate = $('pmDate'), pmTheme = $('pmTheme'), pmId = $('pmId'),
    pmText = $('pmText'), pmTrans = $('pmTrans'), pmSource = $('pmSource'), pmCopy = $('pmCopy'),
    pmShare = $('pmShare'), pmYearPage = $('pmYearPage'), pmToast = $('pmToast'), pmClose = $('pmClose');
  let openRec = null;

  /* ---------------- query parsing (words + "quoted phrases") ---------------- */
  const parseQuery = q => {
    const out = [];
    const re = /"([^"]+)"|(\S+)/g;
    let m;
    while ((m = re.exec(q))) {
      const val = normalize(m[1] || m[2]);
      if (val) out.push({ phrase: !!m[1], val });
    }
    return out;
  };

  /* ---------------- matching ---------------- */
  const hay = rec => (state.scope === 'orig' ? rec.nAr : state.scope === 'trans' ? rec.nFr : rec.nAll);
  const matches = rec => {
    const r = rec.r;
    if (state.year !== 'all' && String(r[YEAR]) !== state.year) return false;
    if (state.theme !== 'all' && r[THEME] !== state.theme) return false;
    if (state.mImg && !r[IMG]) return false;
    if (state.mVid && !r[VID]) return false;
    if (state.pid) {
      const p = normalize(state.pid.replace(/^#/, ''));
      if (p && !rec.nId.includes(p)) return false;
    }
    if (state.from || state.to) {
      const dt = r[ISO];
      if (dt) {
        if (state.from && dt < state.from) return false;
        if (state.to && dt > state.to) return false;
      } else {
        const y = String(r[YEAR]);
        const fy = state.from ? state.from.slice(0, 4) : '0000';
        const ty = state.to ? state.to.slice(0, 4) : '9999';
        if (y < fy || y > ty) return false;
      }
    }
    if (state.tokens.length) {
      const h = hay(rec);
      for (let k = 0; k < state.tokens.length; k++) if (!h.includes(state.tokens[k].val)) return false;
    }
    return true;
  };

  /* ---------------- filtering + sorting ---------------- */
  const compute = () => {
    filtered = recs.filter(matches);
    const dir = state.sort === 'new' ? -1 : 1;
    filtered.sort((a, b) => {
      const ka = a.r[ISO] || a.r[YEAR] + '-01-01';
      const kb = b.r[ISO] || b.r[YEAR] + '-01-01';
      if (ka !== kb) return ka < kb ? -dir : dir;
      return a.i - b.i;
    });
    shown = PAGE;
  };

  /* ---------------- highlighting (maps normalized matches back onto the original text) ---------------- */
  const normMap = s => {
    let out = '';
    const map = [];
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (MARKS.test(c)) continue;
      let n = c;
      if ('أإآٱ'.includes(c)) n = 'ا';
      else if (c === 'ى') n = 'ي';
      else if (c === 'ؤ') n = 'و';
      else if (c === 'ئ') n = 'ي';
      else if (c === 'ة') n = 'ه';
      else if (/[٠-٩]/.test(c)) n = String(c.charCodeAt(0) - 0x660);
      else if (/[۰-۹]/.test(c)) n = String(c.charCodeAt(0) - 0x6F0);
      else n = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      for (let k = 0; k < n.length; k++) { out += n[k]; map.push(i); }
    }
    return { out, map };
  };
  const highlight = (text, tokens) => {
    const frag = document.createDocumentFragment();
    if (!tokens.length || !text) { frag.appendChild(document.createTextNode(text || '')); return frag; }
    const { out, map } = normMap(text);
    const ranges = [];
    tokens.forEach(t => {
      let from = 0, at;
      while ((at = out.indexOf(t.val, from)) !== -1) {
        const s = map[at], e = map[at + t.val.length - 1];
        ranges.push([s, e + 1]);
        from = at + t.val.length;
      }
    });
    if (!ranges.length) { frag.appendChild(document.createTextNode(text)); return frag; }
    ranges.sort((a, b) => a[0] - b[0]);
    const merged = [ranges[0]];
    for (let k = 1; k < ranges.length; k++) {
      const last = merged[merged.length - 1];
      if (ranges[k][0] <= last[1]) last[1] = Math.max(last[1], ranges[k][1]);
      else merged.push(ranges[k]);
    }
    let pos = 0;
    merged.forEach(([s, e]) => {
      if (s > pos) frag.appendChild(document.createTextNode(text.slice(pos, s)));
      const mk = document.createElement('mark');
      mk.textContent = text.slice(s, e);
      frag.appendChild(mk);
      pos = e;
    });
    if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
    return frag;
  };

  /* ---------------- rendering ---------------- */
  const themeLabel = t => L(...(THEME_L[t] || [t || '', t || '']));

  const makeItem = rec => {
    const r = rec.r;
    const fr = isFr();
    const art = document.createElement('article');
    art.className = 'arc-item';

    const main = fr ? r[FR] : r[AR];
    const sub = fr ? r[AR] : r[FR];

    // thumbnail → opens the detail
    let thumb;
    if (r[IMG]) {
      thumb = document.createElement('button');
      thumb.type = 'button';
      thumb.className = 'arc-thumb';
      thumb.setAttribute('aria-label', L('فتح تفاصيل المنشور', 'Ouvrir le détail'));
      const im = document.createElement('img');
      im.src = imgSrc(r[IMG]);
      im.alt = main.slice(0, 90);
      im.loading = 'lazy';
      im.decoding = 'async';
      const meta = IMG_META ? IMG_META[r[IMG]] : null;
      if (meta) { im.width = meta.w; im.height = meta.h; }
      thumb.appendChild(im);
      if (window.casbahPic) casbahPic(im, '(max-width:599px) 104px, 150px');
      thumb.addEventListener('click', () => openPost(rec));
    } else {
      thumb = document.createElement('span');
      thumb.className = 'arc-thumb only';
      thumb.textContent = L('نص فقط', 'Texte seul');
    }
    art.appendChild(thumb);

    const body = document.createElement('div');
    body.className = 'arc-body';

    const meta = document.createElement('p');
    meta.className = 'arc-meta';
    const y = document.createElement('b'); y.textContent = r[YEAR];
    meta.appendChild(y);
    if (r[DATE]) meta.appendChild(document.createTextNode(' · ' + r[DATE]));
    if (r[THEME]) {
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = themeLabel(r[THEME]);
      meta.appendChild(tag);
    }
    if (r[VID]) {
      const v = document.createElement('span');
      v.textContent = L('فيديو', 'vidéo');
      meta.appendChild(v);
    }
    body.appendChild(meta);

    const h = document.createElement('h3');
    h.appendChild(highlight(main, state.tokens));
    body.appendChild(h);

    if (sub && normalize(sub) !== normalize(main)) {
      const p = document.createElement('p');
      p.className = 'arc-trans';
      p.dir = fr ? 'rtl' : 'ltr';
      p.appendChild(highlight(sub, state.tokens));
      body.appendChild(p);
    }

    const links = document.createElement('div');
    links.className = 'arc-links';
    const det = document.createElement('button');
    det.type = 'button';
    det.textContent = L('التفاصيل', 'Détails');
    det.addEventListener('click', () => openPost(rec));
    const src = document.createElement('a');
    src.href = r[URL];
    src.target = '_blank';
    src.rel = 'noopener';
    src.textContent = L('المصدر على فيسبوك ↗', 'Source Facebook ↗');
    links.append(det, src);
    body.appendChild(links);

    art.appendChild(body);
    return art;
  };

  const appendPage = () => {
    const slice = filtered.slice(shown - PAGE, shown);
    const frag = document.createDocumentFragment();
    slice.forEach(rec => frag.appendChild(makeItem(rec)));
    resultsEl.appendChild(frag);
    moreEl.hidden = shown >= filtered.length;
  };

  const renderResults = () => {
    compute();
    resultsEl.textContent = '';
    if (!filtered.length) {
      const p = document.createElement('p');
      p.className = 'arc-empty';
      const b = document.createElement('b');
      b.textContent = L('لا نتائج مطابقة', 'Aucun résultat');
      p.appendChild(b);
      p.appendChild(document.createTextNode(L('جرّب كلمة أخرى، سنة مختلفة، أو امسح الفلاتر.', 'Essayez un autre mot, une autre année, ou effacez les filtres.')));
      resultsEl.appendChild(p);
      moreEl.hidden = true;
    } else {
      appendPage();
    }
    renderCount();
    renderActive();
    syncURL();
  };

  const renderCount = () => {
    const n = filtered.length;
    const upto = Math.min(shown, n);
    countEl.textContent = '';
    const b = document.createElement('b');
    b.textContent = n;
    countEl.appendChild(b);
    countEl.appendChild(document.createTextNode(
      L(n === 1 ? ' منشور مطابق' : ' منشورًا مطابقًا', n === 1 ? ' publication trouvée' : ' publications trouvées') +
      (n ? L(' · عرض 1–' + upto, ' · ' + upto + ' affichées') : '')
    ));
  };

  /* ---------------- active filters ---------------- */
  const renderActive = () => {
    activeEl.textContent = '';
    const chips = [];
    if (state.q) chips.push([L('بحث: ', 'Recherche : ') + state.q, () => { qEl.value = ''; state.q = ''; state.tokens = []; }]);
    if (state.year !== 'all') chips.push([state.year, () => setYear('all')]);
    if (state.theme !== 'all') chips.push([themeLabel(state.theme), () => { themeEl.value = 'all'; state.theme = 'all'; }]);
    if (state.from) chips.push([L('من ', 'Du ') + state.from, () => { fromEl.value = ''; state.from = ''; }]);
    if (state.to) chips.push([L('إلى ', 'Au ') + state.to, () => { toEl.value = ''; state.to = ''; }]);
    if (state.mImg) chips.push([L('فيها صورة', 'Avec image'), () => { mImgEl.checked = false; state.mImg = false; }]);
    if (state.mVid) chips.push([L('فيها فيديو', 'Avec vidéo'), () => { mVidEl.checked = false; state.mVid = false; }]);
    if (state.scope !== 'all') chips.push([L(state.scope === 'orig' ? 'النص الأصلي فقط' : 'الترجمة فقط', state.scope === 'orig' ? 'Texte original' : 'Traduction'), () => { scopeEl.value = 'all'; state.scope = 'all'; }]);
    if (state.pid) chips.push([L('معرّف: ', 'ID : ') + state.pid, () => { pidEl.value = ''; state.pid = ''; }]);
    chips.forEach(([label, undo]) => {
      const c = document.createElement('span');
      c.className = 'af-chip';
      c.appendChild(document.createTextNode(label));
      const x = document.createElement('button');
      x.type = 'button';
      x.setAttribute('aria-label', L('إزالة الفلتر', 'Retirer le filtre'));
      x.textContent = '✕';
      x.addEventListener('click', () => { undo(); renderResults(); });
      c.appendChild(x);
      activeEl.appendChild(c);
    });
    if (chips.length) {
      const clear = document.createElement('button');
      clear.type = 'button';
      clear.className = 'af-clear';
      clear.textContent = L('مسح الكل', 'Tout effacer');
      clear.addEventListener('click', clearAll);
      activeEl.appendChild(clear);
    }
  };

  const setYear = y => {
    state.year = y;
    yearBox.querySelectorAll('.arc-chip').forEach(c => c.classList.toggle('active', c.dataset.year === y));
  };

  const clearAll = () => {
    qEl.value = ''; state.q = ''; state.tokens = [];
    setYear('all');
    themeEl.value = 'all'; state.theme = 'all';
    fromEl.value = ''; state.from = '';
    toEl.value = ''; state.to = '';
    scopeEl.value = 'all'; state.scope = 'all';
    pidEl.value = ''; state.pid = '';
    mImgEl.checked = false; state.mImg = false;
    mVidEl.checked = false; state.mVid = false;
    sortEl.value = 'new'; state.sort = 'new';
    renderResults();
  };

  /* ---------------- URL sync (shareable searches) ---------------- */
  const syncURL = () => {
    const p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.year !== 'all') p.set('year', state.year);
    if (state.theme !== 'all') p.set('theme', state.theme);
    if (state.from) p.set('from', state.from);
    if (state.to) p.set('to', state.to);
    if (state.sort !== 'new') p.set('sort', state.sort);
    if (state.scope !== 'all') p.set('scope', state.scope);
    if (state.pid) p.set('pid', state.pid);
    if (state.mImg) p.set('img', '1');
    if (state.mVid) p.set('vid', '1');
    const qs = p.toString();
    try { history.replaceState(null, '', qs ? '?' + qs : location.pathname); } catch (e) {}
  };

  const readURL = () => {
    const p = new URLSearchParams(location.search);
    if (p.get('q')) { qEl.value = p.get('q'); state.q = p.get('q'); state.tokens = parseQuery(state.q); }
    if (p.get('year')) setYear(p.get('year'));
    if (p.get('theme')) { themeEl.value = p.get('theme'); state.theme = themeEl.value; }
    if (p.get('from')) { fromEl.value = p.get('from'); state.from = p.get('from'); }
    if (p.get('to')) { toEl.value = p.get('to'); state.to = p.get('to'); }
    if (p.get('sort')) { sortEl.value = p.get('sort'); state.sort = sortEl.value; }
    if (p.get('scope')) { scopeEl.value = p.get('scope'); state.scope = scopeEl.value; }
    if (p.get('pid')) { pidEl.value = p.get('pid'); state.pid = p.get('pid'); }
    if (p.get('img')) { mImgEl.checked = true; state.mImg = true; }
    if (p.get('vid')) { mVidEl.checked = true; state.mVid = true; }
  };

  /* ---------------- post detail ---------------- */
  const deepLink = rec => location.origin + location.pathname + '#p=' + encodeURIComponent(rec.r[ID]);

  const toast = msg => {
    pmToast.textContent = msg;
    clearTimeout(toast.t);
    toast.t = setTimeout(() => { pmToast.textContent = ''; }, 2600);
  };

  const copyText = async txt => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(txt);
        return true;
      }
    } catch (e) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  };

  const fillPost = rec => {
    const r = rec.r;
    openRec = rec;
    if (r[IMG]) {
      pmMedia.classList.remove('only');
      pmImg.style.display = '';
      pmImg.src = imgSrc(r[IMG]);
      pmImg.alt = (isFr() ? r[FR] : r[AR]).slice(0, 120);
      const meta = IMG_META ? IMG_META[r[IMG]] : null;
      if (meta) { pmImg.width = meta.w; pmImg.height = meta.h; }
      if (window.casbahPic) casbahPic(pmImg, '(max-width:799px) 100vw, 460px');
    } else {
      pmMedia.classList.add('only');
      pmMedia.dataset.text = L('نص فقط — بلا صورة', 'Texte seul — sans image');
      pmImg.removeAttribute('src');
      pmImg.style.display = 'none';
    }
    pmYear.textContent = r[YEAR];
    pmDate.textContent = r[DATE] || L('بلا تاريخ', 'Sans date');
    pmTheme.textContent = themeLabel(r[THEME]);
    pmId.textContent = '#' + r[ID];
    pmText.textContent = r[AR];
    pmTrans.textContent = r[FR];
    pmSource.href = r[URL];
    pmYearPage.href = r[YEAR] + '.html';
    pmToast.textContent = '';
  };

  const openPost = rec => {
    if (!modal) return;
    lastFocus = document.activeElement;
    fillPost(rec);
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('arc-lock');
    try { history.replaceState(null, '', '#p=' + encodeURIComponent(rec.r[ID])); } catch (e) {}
    pmClose.focus();
  };

  const closePost = () => {
    if (!modal || !modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('arc-lock');
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };

  if (modal) {
    pmClose.addEventListener('click', closePost);
    modal.addEventListener('click', e => { if (e.target === modal) closePost(); });
    pmCopy.addEventListener('click', async () => {
      if (!openRec) return;
      const ok = await copyText(deepLink(openRec));
      toast(ok ? L('تم نسخ الرابط ✓', 'Lien copié ✓') : L('تعذّر النسخ', 'Copie impossible'));
    });
    pmShare.addEventListener('click', async () => {
      if (!openRec) return;
      const url = deepLink(openRec);
      const title = (openRec.r[AR] || 'CASBAH').slice(0, 80);
      if (navigator.share) {
        try { await navigator.share({ title, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
      }
      const ok = await copyText(url);
      toast(ok ? L('تم نسخ الرابط للمشاركة ✓', 'Lien copié pour partager ✓') : L('تعذّرت المشاركة', 'Partage impossible'));
    });
    addEventListener('keydown', e => {
      if (!modal.classList.contains('open')) return;
      if (e.key === 'Escape') { e.preventDefault(); closePost(); }
    });
    modal.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const f = [...pmBox.querySelectorAll('a[href],button:not([disabled]),input,select')].filter(el => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    // deep link on load
    const mHash = location.hash.match(/^#p=(.+)$/);
    if (mHash) {
      const want = decodeURIComponent(mHash[1]);
      const rec = recs.find(x => x.r[ID] === want) || recs.find(x => x.nId === normalize(want));
      if (rec) setTimeout(() => openPost(rec), 60);
    }
  }

  /* ---------------- inputs ---------------- */
  let debounce = 0;
  qEl.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      state.q = qEl.value.trim();
      state.tokens = parseQuery(state.q);
      renderResults();
    }, 120);
  });
  qClear.addEventListener('click', () => {
    qEl.value = '';
    state.q = ''; state.tokens = [];
    qEl.focus();
    renderResults();
  });
  yearBox.querySelectorAll('.arc-chip').forEach(c => c.addEventListener('click', () => { setYear(c.dataset.year); renderResults(); }));
  [themeEl, fromEl, toEl, sortEl, scopeEl, pidEl, mImgEl, mVidEl].forEach(el => {
    el.addEventListener(el.type === 'text' || el.type === 'search' ? 'input' : 'change', () => {
      state.theme = themeEl.value;
      state.from = fromEl.value;
      state.to = toEl.value;
      state.sort = sortEl.value;
      state.scope = scopeEl.value;
      state.pid = pidEl.value.trim();
      state.mImg = mImgEl.checked;
      state.mVid = mVidEl.checked;
      renderResults();
    });
  });
  moreEl.addEventListener('click', () => {
    shown += PAGE;
    appendPage();
    renderCount();
  });

  // "/" focuses the search field
  addEventListener('keydown', e => {
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName) && !modal.classList.contains('open')) {
      e.preventDefault();
      qEl.focus();
    }
  });

  // re-render text on language switch
  document.querySelectorAll('.lang button, #btnAr, #btnFr').forEach(b => b.addEventListener('click', () => setTimeout(() => {
    renderResults();
    if (openRec && modal.classList.contains('open')) {
      pmMedia.dataset.text = L('نص فقط — بلا صورة', 'Texte seul — sans image');
      fillPost(openRec);
    }
  }, 0)));

  /* ---------------- boot ---------------- */
  if (mVidEl && !recs.some(x => x.r[VID])) mVidEl.disabled = true;
  readURL();
  renderResults();
})();
