/* CASBAH ALGER — Archive en mouvement
   Ribbon carousel, original implementation.
   Interaction: drag / wheel / ← → / touch. Enter or [VOIR] opens the sheet. */

(() => {
  'use strict';

  const PROJECTS = [
    {
      name: 'LA MÉDINA', tag: 'Archives urbaines', sub: 'Rues, passages et visages',
      blurb: "La médina se raconte en marchant : ruelles en escalier, passages couverts et façades où chaque pierre garde la trace d'une génération.",
      body: "Cette sélection réunit des vues de la vieille ville prises entre le XIXe siècle et aujourd'hui. On y lit la continuité d'un tissu urbain dense, organisé autour des impasses, des fontaines et des seuils. Les photographies sont issues du fonds participatif de l'archive.",
      year: '1830 — 2026', cls: 'Mémoire vivante', keys: 'rues · passages · visages',
      img: 'assets/covers/cover-01.jpg'
    },
    {
      name: 'MÉMOIRE 1830', tag: 'Temps long', sub: "Le port d'Alger au XIXe siècle",
      blurb: "Les quais, les grues et les hommes : premières photographies d'une ville qui n'en finit pas de renaître.",
      body: "Au tournant du siècle, le port d'Alger est un carrefour de marchandises et de populations. Les images anciennes montrent une ville ouverte sur la mer, où le travail des dockers voisine avec les promenades des notables. Restaurées numériquement, elles sont désormais consultables à domicile.",
      year: 'vers 1890', cls: 'Fonds ancien', keys: 'port · quais · travail',
      img: 'assets/covers/cover-02.jpg'
    },
    {
      name: 'PLACE PUBLIQUE', tag: 'Espace public', sub: 'Kiosques, fanfares et places',
      blurb: "Kiosques, fanfares et places qui rassemblent la cité : le théâtre quotidien d'une ville méditerranéenne.",
      body: "La place est un théâtre à ciel ouvert. Concerts, politiques et passants s'y croisent depuis deux siècles. Ce parcours rassemble des vues de la place du Gouvernement et d'autres lieux de rassemblement, où l'architecture coloniale côtoie les usages algériens de l'espace.",
      year: '1840 — 1962', cls: 'Espace partagé', keys: 'places · kiosques · foule',
      img: 'assets/covers/cover-03.jpg'
    },
    {
      name: 'CRÉPUSCULE', tag: "Ciels d'Alger", sub: 'Quand la ville s\u2019éteint doucement',
      blurb: "Quand la ville s'éteint doucement, la baie devient un miroir : rose, cuivre, puis bleu profond.",
      body: "Série de vues de la baie prises à l'heure bleue. Les couleurs de la Méditerranée au couchant ont attiré peintres et photographes : chaque image est un essai de capturer une lumière qui ne dure que quelques minutes.",
      year: '1940 — 2026', cls: 'Paysage', keys: 'ciel · mer · lumière',
      img: 'assets/covers/cover-04.jpg'
    },
    {
      name: "SOUK D'ALGER", tag: 'Économies', sub: 'Le commerce comme mémoire',
      blurb: "Le commerce comme mémoire vivante : épices, cuivre et tapis du matin au dernier appel.",
      body: "Les souks de la Casbah formaient un réseau de ruelles spécialisées : orfèvres, dinandiers, parfumeurs. Les photographies réunies ici documentent les étals et les gestes de métiers transmis de génération en génération, parfois depuis l'époque ottomane.",
      year: '1910 — 2024', cls: 'Savoir-faire', keys: 'souk · métiers · échange',
      img: 'assets/covers/cover-05.jpg'
    },
    {
      name: "L'ESPLANADE", tag: 'Sociétés', sub: 'Promenades sur les quais',
      blurb: "Promenades, kiosques et fanfares : la ville se donne en spectacle sur les quais de la Santé.",
      body: "Le quai de la Santé fut longtemps le salon de la ville : on venait y prendre l'air, écouter la musique et voir passer les navires. Les clichés du fonds montrent cette sociabilité, entre flânerie et représentation sociale.",
      year: '1900', cls: 'Mémoire des loisirs', keys: 'quais · promenade · société',
      img: 'assets/covers/cover-06.jpg'
    },
    {
      name: 'NUIT PORTUAIRE', tag: 'Alger, 22:10', sub: 'Phare, amers et reflets',
      blurb: "Phare, amers et reflets : la ville portuaire quand le noir change le regard.",
      body: "Photographies nocturnes du port et de la baie. Longtemps technique réservée aux professionnels, la photographie de nuit réapparaît ici avec les moyens contemporains : poses longues et téléphones. Les reflets reconstituent la silhouette d'une ville en mouvement.",
      year: '2022 — 2026', cls: 'Contemporain', keys: 'nuit · port · reflets',
      img: 'assets/covers/cover-07.jpg'
    },
    {
      name: 'LA CASBAH', tag: 'Identité', sub: 'Le cœur battant de la médina',
      blurb: "Le cœur battant de la médina, inscrit au patrimoine mondial de l'humanité depuis 1992.",
      body: "La Casbah d'Alger est un ensemble urbain historique de plus de 300 hectares, étagé sur la colline face à la mer. Le fonds réunit ses emblèmes : la citadelle, les mosquées, les palais et surtout les maisons à patio, dont les photographies permettent de suivre l'évolution.",
      year: 'UNESCO · 1992', cls: 'Patrimoine', keys: 'casbah · patrimoine · médina',
      img: 'assets/covers/cover-08.jpg'
    },
    {
      name: 'SEUILS DORÉS', tag: 'Architectures', sub: 'Portes, fers forgés et lumière',
      blurb: "Portes, fers forgés et lumière : la poésie du détail architectural dans la médina.",
      body: "Un seuil n'est pas qu'une porte : c'est une frontière entre rue et maison, public et privé. Les photographies réunies ici détaillent les menuiseries peintes, les heurtoirs et les claustras, autant de signatures d'un art de bâtir local.",
      year: '1950 — 2026', cls: 'Détail', keys: 'portes · fer forgé · patio',
      img: 'assets/covers/cover-09.jpg'
    },
    {
      name: 'ALGER 2026', tag: "Aujourd'hui", sub: 'Une archive vivante et ouverte',
      blurb: "La mémoire continue : une archive vivante, ouverte à toutes et à tous.",
      body: "Le fonds ne cesse de s'enrichir : contributions des familles, scans de collections privées, numérisations d'institutions. Cette sélection récente montre la ville d'aujourd'hui, entre héritage et transformations.",
      year: '2026', cls: 'Archive participative', keys: 'aujourd\u2019hui · contribution · ville',
      img: 'assets/covers/cover-10.jpg'
    }
  ];
  const N = PROJECTS.length;
  PROJECTS.forEach((p, i) => { p.num = String(i + 1).padStart(2, '0'); });

  /* ------------------------------------------------------------------ utils */
  const $ = (s, r = document) => r.querySelector(s);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
  const wrapIndex = (i) => ((i % N) + N) % N;
  const shortestDelta = (from, to) => {
    const f = wrapIndex(from), t = wrapIndex(to);
    return ((t - f + N + N / 2) % N) - N / 2;
  };
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = matchMedia('(hover: none), (pointer: coarse)').matches;

  document.body.classList.toggle('is-touch', isTouch);

  const state = {
    pos: prefersReduced ? 0 : -0.7,
    target: 0,
    current: 0,
    dragging: false,
    dragMoved: 0,
    lastX: 0,
    snapTimer: 0,
    pointerX: 0.5,
    pointerY: 0.5,
    hovering: false,
    zoom: 1,
    panX: 0,
    panY: 0,
    ready: false
  };

  /* --------------------------------------------------------------- elements */
  const canvas = $('#stage');
  const railList = $('#railList');
  const railEl = $('#indexRail');
  const stageUi = $('#stageUi');
  const viewBtn = $('#viewBtn');
  const clockEl = $('#clock');
  const preloader = $('#preloader');
  const preNum = $('#preNum');
  const preBar = $('#preBar');
  const preLabel = $('#preLabel');
  const mcNum = $('#mcNum');
  const mcName = $('#mcName');
  const menu = $('#menu');
  const menuClose = $('#menuClose');
  const menuReturn = $('#menuReturn');
  const navAbout = $('#navAbout');
  const navFeatured = $('#navFeatured');
  const brandLink = $('#brandLink');
  const sheet = $('#sheet');
  const sheetPanel = $('.sheet-panel', sheet);
  const sheetBackdrop = $('#sheetBackdrop');
  const sheetClose = $('#sheetClose');
  const sheetNext = $('#sheetNext');
  const fallback = $('#fallback');
  const fallbackTrack = $('#fallbackTrack');
  const cursorDot = $('#cursorDot');
  const cursorRing = $('#cursorRing');
  const cursorLabel = $('#cursorLabel');

  /* ------------------------------------------------------------------ clock */
  const clockFmt = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Africa/Algiers', hour: '2-digit', minute: '2-digit', hour12: false
  });
  const clockSec = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Africa/Algiers', second: '2-digit'
  });
  function tickClock() {
    const d = new Date();
    clockEl.textContent = clockFmt.format(d) + ':' + clockSec.format(d);
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ------------------------------------------------------------------- rail */
  const RAIL_CYCLES = 3;
  const railItems = [];
  for (let c = 0; c < RAIL_CYCLES; c++) {
    for (let i = 0; i < N; i++) {
      const p = PROJECTS[i];
      const li = document.createElement('li');
      li.className = 'rail-item';
      li.dataset.index = String(i);
      li.innerHTML =
        `<button type="button" data-index="${i}" tabindex="${c === 1 ? 0 : -1}" aria-label="Projet ${p.num} : ${p.name}">
           <img class="r-thumb" src="${p.img}" alt="" width="26" height="17" loading="lazy">
           <span class="r-num">${p.num}.</span><span class="r-name">${p.name}</span>
         </button>`;
      railList.appendChild(li);
      railItems.push(li);
    }
  }
  const railBase = N; // active cycle
  let railH = 330;
  function layoutRail() {
    railH = railEl.clientHeight || 330;
    updateRail();
  }
  function updateRail() {
    const itemH = 22;
    const p = railBase + wrapIndex(state.pos);
    railList.style.transform = `translateY(${(railH * 0.42 - (p + 0.5) * itemH).toFixed(2)}px) rotateY(52deg) rotateX(9deg) rotateZ(-1deg)`;
    const active = state.current;
    for (const li of railItems) li.classList.toggle('is-active', Number(li.dataset.index) === active);
  }
  railList.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-index]');
    if (!b) return;
    const i = Number(b.dataset.index);
    state.target += shortestDelta(Math.round(state.target), i);
  });

  /* --------------------------------------------------------------- covers */
  const coverEls = PROJECTS.map((p) => {
    const im = new Image();
    im.decoding = 'async';
    im.src = p.img;
    return im;
  });
  const loaded = new Array(N).fill(false);
  const startTime = performance.now();
  let allSettled = false;
  Promise.all(coverEls.map((im, i) => new Promise((res) => {
    const done = () => { loaded[i] = true; res(); };
    if (im.complete && im.naturalWidth) done();
    else { im.addEventListener('load', done, { once: true }); im.addEventListener('error', done, { once: true }); }
  }))).then(() => { allSettled = true; });

  function progressLoop() {
    const n = loaded.filter(Boolean).length;
    const pct = Math.round((n / N) * 100);
    preNum.textContent = String(pct).padStart(2, '0');
    preBar.style.transform = `scaleX(${n / N})`;
    const elapsed = performance.now() - startTime;
    const minTime = prefersReduced ? 350 : 1500;
    if ((allSettled && elapsed >= minTime) || elapsed > 9000) {
      finishPreload();
    } else {
      requestAnimationFrame(progressLoop);
    }
  }
  function finishPreload() {
    preNum.textContent = '100';
    preBar.style.transform = 'scaleX(1)';
    preLabel.textContent = 'ARCHIVE PRÊTE';
    setTimeout(() => {
      preloader.classList.add('is-done');
      document.body.classList.remove('is-loading');
      document.body.classList.add('is-ready');
      state.ready = true;
      setTimeout(() => { preloader.setAttribute('aria-hidden', 'true'); preloader.style.display = 'none'; }, 1300);
    }, prefersReduced ? 60 : 260);
  }
  requestAnimationFrame(progressLoop);

  /* ---------------------------------------------------------------- cursor */
  let curX = innerWidth / 2, curY = innerHeight / 2, ringX = curX, ringY = curY;
  addEventListener('pointermove', (e) => {
    curX = e.clientX; curY = e.clientY;
    state.pointerX = e.clientX / innerWidth;
    state.pointerY = e.clientY / innerHeight;
    if (cursorDot) cursorDot.style.transform = `translate(${curX}px,${curY}px) translate(-50%,-50%)`;
    const t = e.target.closest('a,button,[data-cursor-label]');
    if (t && !t.classList.contains('view-btn')) {
      cursorRing.classList.add('is-hover');
      const lbl = t.getAttribute('data-cursor-label') || '';
      cursorLabel.textContent = lbl;
    } else {
      cursorRing.classList.remove('is-hover');
      cursorLabel.textContent = '';
    }
    const overUi = !!(e.target.closest('.topbar,.index-rail,.sheet,.menu'));
    stageUi.classList.toggle('is-hover', !overUi && !sheet.classList.contains('is-open') && !menu.classList.contains('is-open'));
  }, { passive: true });
  addEventListener('pointerdown', () => cursorRing.classList.add('is-down'));
  addEventListener('pointerup', () => cursorRing.classList.remove('is-down'));
  function cursorLoop() {
    ringX = damp(ringX, curX, 14, 0.016);
    ringY = damp(ringY, curY, 14, 0.016);
    cursorRing.style.transform = `translate(${ringX}px,${ringY}px) translate(-50%,-50%)`;
    requestAnimationFrame(cursorLoop);
  }
  if (!isTouch) requestAnimationFrame(cursorLoop);

  /* --------------------------------------------------------------- overlays */
  let lastFocus = null;
  function openMenu() {
    lastFocus = document.activeElement;
    menu.inert = false;
    menu.setAttribute('aria-hidden', 'false');
    menu.classList.add('is-open');
    menuClose.focus({ preventScroll: true });
  }
  function closeMenu() {
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    menu.inert = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  navAbout.addEventListener('click', openMenu);
  menuClose.addEventListener('click', closeMenu);
  menuReturn.addEventListener('click', closeMenu);
  navFeatured.addEventListener('click', (e) => { e.preventDefault(); state.target = Math.round(state.target); closeMenu(); });

  function fillSheet(i) {
    const p = PROJECTS[wrapIndex(i)];
    $('#sheetImg').src = p.img;
    $('#sheetImg').alt = `Couverture du projet ${p.num} — ${p.name}`;
    $('#sheetKicker').textContent = `N°${p.num} — ${p.tag.toUpperCase()}`;
    $('#sheetTitle').textContent = p.name;
    $('#sheetSub').textContent = p.sub;
    $('#sheetBlurb').textContent = p.blurb;
    $('#sheetBody').textContent = p.body;
    $('#sheetYear').textContent = p.year;
    $('#sheetClass').textContent = p.cls;
    $('#sheetKeys').textContent = p.keys;
  }
  function openSheet(i = state.current) {
    fillSheet(i);
    lastFocus = document.activeElement;
    sheet.setAttribute('aria-hidden', 'false');
    sheet.classList.add('is-open');
    sheetPanel.inert = false;
    sheetClose.focus({ preventScroll: true });
  }
  function closeSheet() {
    sheet.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
    sheetPanel.inert = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  viewBtn.addEventListener('click', () => openSheet());
  sheetClose.addEventListener('click', closeSheet);
  sheetBackdrop.addEventListener('click', closeSheet);
  sheetNext.addEventListener('click', () => {
    state.target += 1;
    fillSheet(Math.round(state.target));
  });

  addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'Escape') {
      if (sheet.classList.contains('is-open')) closeSheet();
      else if (menu.classList.contains('is-open')) closeMenu();
      return;
    }
    if (sheet.classList.contains('is-open') || menu.classList.contains('is-open')) return;
    if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); state.target = Math.floor(state.target + 1e-6) + 1; scheduleSnap(); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); state.target = Math.ceil(state.target - 1e-6) - 1; scheduleSnap(); }
    else if (k === 'Home') { e.preventDefault(); state.target = 0; }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); openSheet(); }
  });

  /* ----------------------------------------------------------------- input */
  let snapTimer = 0;
  function scheduleSnap(delay = 220) {
    clearTimeout(snapTimer);
    snapTimer = setTimeout(() => { state.target = Math.round(state.target); }, delay);
  }

  addEventListener('wheel', (e) => {
    if (sheet.classList.contains('is-open') || menu.classList.contains('is-open')) return;
    if (e.target.closest('.sheet-scroll')) return;
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
    const d = (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * unit;
    state.target = clamp(state.target + clamp(d / 280, -3, 3), -1e6, 1e6);
    scheduleSnap();
  }, { passive: false });

  const stageHit = () => !sheet.classList.contains('is-open') && !menu.classList.contains('is-open');

  addEventListener('pointerdown', (e) => {
    if (!stageHit()) return;
    if (e.target.closest('.topbar,.index-rail,.stage-ui,.mobile-current')) return;
    state.dragging = true;
    state.dragMoved = 0;
    state.lastX = e.clientX;
    document.body.classList.add('is-dragging');
  });
  addEventListener('pointermove', (e) => {
    if (!state.dragging) return;
    const dx = e.clientX - state.lastX;
    state.lastX = e.clientX;
    state.dragMoved += Math.abs(dx);
    state.target -= dx / 300;
  });
  function endDrag() {
    if (!state.dragging) return;
    state.dragging = false;
    document.body.classList.remove('is-dragging');
    scheduleSnap(120);
  }
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', endDrag);

  addEventListener('click', (e) => {
    if (state.dragMoved > 8) { state.dragMoved = 0; return; }
    if (!stageHit()) return;
    if (e.target.closest('.topbar,.index-rail,.stage-ui,.mobile-current,.sheet,.menu')) return;
    openSheet();
  });

  stageUi.addEventListener('pointerleave', () => { state.hovering = false; });

  addEventListener('pointerover', (e) => {
    state.hovering = !e.target.closest('.topbar,.index-rail,.sheet,.menu');
  });
  addEventListener('pointerleave', () => { state.hovering = false; stageUi.classList.remove('is-hover'); });

  /* ================================================================ WebGL */
  const gl = canvas.getContext('webgl2', {
    antialias: true, alpha: true, premultipliedAlpha: false,
    powerPreference: 'high-performance', preserveDrawingBuffer: false
  });

  const VERT = `#version 300 es
precision highp float;
in vec2 aPos;
uniform float uRadius;
uniform float uArc;
uniform float uAspect;
uniform float uWidth;
uniform vec4  uProj;
uniform vec3  uSpread;
uniform float uMix;
uniform float uTile;      // 0 for the current tile, 1 for the neighbours
out vec2 vUv;
out vec4 vClip;

float easeIn(float x, float w) { return x / w > 30.0 ? x : w * log(1.0 + exp(x / w)); }

vec2 pathAt(float s) {
  float t = s / uRadius;
  // a gently weaving band rather than a plain circle: it tilts as it wraps
  return vec2(uRadius * sin(t) + 0.22 * (1.0 - cos(t)), -uRadius * cos(t) + 0.22 * sin(2.0 * t));
}
vec4 seen(float s, float y) {
  vec2 p = pathAt(s);
  vec4 e = vec4(p.x, y, p.y, 1.0);
  float w = -e.z;
  return vec4(e.x * uProj.x + uProj.z * w, e.y * uProj.y + uProj.w * w, 0.0, w);
}
vec4 spread(vec4 c, float mid, float wgt) {
  if (c.w <= 0.0 || wgt <= 0.0) return c;
  vec2 n = c.xy / c.w;
  float d = easeIn(abs(n.x - uProj.z) * uSpread.z - uSpread.y, 0.15);
  float k = 1.0 + uSpread.x * min(d * d, 9.0) * wgt;
  n = vec2(uProj.z + (n.x - uProj.z) * k, mid + (n.y - mid) * k);
  return vec4(n * c.w, c.zw);
}

void main() {
  float PAD = 0.02;
  vec2 at = aPos * (1.0 + 2.0 * PAD);
  vUv = at + 0.5;
  float s = uArc + at.x * uAspect * uWidth;
  vec4 mid = seen(s, 0.0);
  float m = mid.w > 0.0 ? mid.y / mid.w : 0.0;
  // the current tile stays stable; the spread grows on the neighbours
  float wgt = mix(0.25, 1.0, uTile);
  vec4 orbit = spread(seen(s, at.y), m, wgt);
  orbit /= max(seen(uArc, 0.0).w, 0.0001);
  vec4 rect = vec4(at * 2.0, 0.0, 1.0);
  gl_Position = mix(orbit, rect, uMix);
  vClip = gl_Position;
}`;

  const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uMap;
uniform vec2  uCover;
uniform float uOpacity;
uniform float uLight;
uniform float uBold;
uniform float uChroma;
uniform float uZoom;
uniform vec2  uPan;
uniform float uBlur;
in vec2 vUv;
in vec4 vClip;
out vec4 outColor;

float easeIn(float x, float w) { return x / w > 30.0 ? x : w * log(1.0 + exp(x / w)); }
float bandAt(float a, float edge) { return easeIn((abs(a) - edge) / max(1.0 - edge, 0.0001), 0.15); }

vec2 texUv(vec2 uv) {
  float z = max(uZoom, 1.0);
  return (clamp(uv, 0.0, 1.0) - 0.5) * uCover / z + 0.5 + uPan * 0.5 * uCover * (1.0 - 1.0 / z);
}
float inside(vec2 uv, vec2 s) {
  vec2 k = clamp((0.5 - abs(uv - 0.5)) / s + 0.5, 0.0, 1.0);
  return k.x * k.y;
}
vec4 sampleAt(vec2 uv, vec2 s, float bias) {
  return texture(uMap, texUv(uv), bias) * inside(uv, s);
}
vec4 imageAt(vec2 uv, vec2 s, float split, float bias) {
  if (abs(split) < 0.0008) return sampleAt(uv, s, bias);
  vec4 mr = sampleAt(uv + vec2(split, 0.0), s, bias);
  vec4 mg = sampleAt(uv, s, bias);
  vec4 mb = sampleAt(uv - vec2(split, 0.0), s, bias);
  return vec4(mr.r, mg.g, mb.b, (mr.a + mg.a + mb.a) / 3.0);
}

void main() {
  vec2 p = vClip.xy / vClip.w;
  float edge = bandAt(p.x, 0.45);
  float k = mix(uLight, 1.0, uBold * smoothstep(0.0, 0.7, edge));
  vec4 c = imageAt(vUv, max(fwidth(vUv), vec2(0.00001)), uChroma * edge, uBlur * edge);
  c *= uOpacity;
  c.a *= k;
  if (c.a < 0.001) discard;
  outColor = c;
}`;

  let prog = null, quad = null;
  const U = {};
  const A = {};
  let glReady = false;
  const textures = [];

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('Shader error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function initGL() {
    if (!gl || gl.isContextLost()) return false;
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return false;
    prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(prog));
      prog = null;
      return false;
    }
    gl.deleteShader(vs); gl.deleteShader(fs);
    gl.useProgram(prog);

    quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    const NX = 44, NY = 6;
    const verts = [];
    const idx = [];
    for (let y = 0; y <= NY; y++) {
      for (let x = 0; x <= NX; x++) {
        verts.push(x / NX - 0.5, y / NY - 0.5);
      }
    }
    for (let y = 0; y < NY; y++) {
      for (let x = 0; x < NX; x++) {
        const a = y * (NX + 1) + x, b = a + 1, c = a + NX + 1, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    quad.count = idx.length;
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    for (const name of ['uRadius', 'uArc', 'uAspect', 'uWidth', 'uProj', 'uSpread', 'uMix', 'uTile',
      'uMap', 'uCover', 'uOpacity', 'uLight', 'uBold', 'uChroma', 'uZoom', 'uPan', 'uBlur']) {
      U[name] = gl.getUniformLocation(prog, name);
    }
    A.aniso = gl.getExtension('EXT_texture_filter_anisotropic');

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    gl.uniform1i(U.uMap, 0);
    glReady = true;
    makeTextures();
    return true;
  }

  function makeTextures() {
    coverEls.forEach((im, i) => uploadTexture(i, im));
    gl.bindTexture(gl.TEXTURE_2D, null);
  }
  function uploadTexture(i, im) {
    if (!im.complete || !im.naturalWidth) {
      im.addEventListener('load', () => uploadTexture(i, im), { once: true });
      return;
    }
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    if (A.aniso) {
      const max = gl.getParameter(A.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
      gl.texParameterf(gl.TEXTURE_2D, A.aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, max));
    }
    textures[i] = tex;
    gl.bindTexture(gl.TEXTURE_2D, null);
  }

  function showFallback() {
    if (!fallback.hidden) return;
    fallback.hidden = false;
    fallbackTrack.innerHTML = PROJECTS.map((p) => `
      <a class="fb-card" href="${p.img}">
        <img src="${p.img}" alt="" loading="lazy">
        <b>${p.num}. ${p.name}</b>
        <span>${p.tag.toUpperCase()} · ${p.year}</span>
      </a>`).join('');
  }

  const glOk = !!gl && initGL();
  if (!glOk) showFallback();

  /* ---------------------------------------------------------------- render */
  const scene = {
    R: 2.95,
    fov: 40,
    spacing: 1.95,
    width: 1.45,
    spreadAmt: 0.6,
    spreadStart: 0.7,
    shiftY: 0.07
  };
  let W = 0, H = 0, DPR = 1;

  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth || innerWidth;
    H = canvas.clientHeight || innerHeight;
    canvas.width = Math.max(1, Math.round(W * DPR));
    canvas.height = Math.max(1, Math.round(H * DPR));
    if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
    layoutRail();
  }
  addEventListener('resize', resize);
  resize();

  function render() {
    if (!glReady) return;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog);

    const tanH = Math.tan((scene.fov * Math.PI / 180) / 2);
    const aspect = W / H;
    const effAspect = clamp(aspect, 0.95, 1.6);
    const speed = clamp(Math.abs(state.target - state.pos), 0, 2);
    const lag = clamp(-(state.target - state.pos) * 0.035, -0.07, 0.07);
    gl.uniform1f(U.uRadius, scene.R);
    gl.uniform1f(U.uAspect, 1.5);
    gl.uniform1f(U.uWidth, scene.width);
    gl.uniform4f(U.uProj, 1 / (tanH * effAspect), 1 / tanH, lag, scene.shiftY);
    gl.uniform3f(U.uSpread, scene.spreadAmt, scene.spreadStart, effAspect);
    gl.uniform1f(U.uMix, 0);

    const order = [];
    for (let i = 0; i < N; i++) {
      let d = i - state.pos;
      d -= Math.round(d / N) * N; // wrap to nearest
      if (Math.abs(d) > 4.6) continue;
      order.push({ i, s: d * scene.spacing, ad: Math.abs(d) });
    }
    order.sort((a, b) => b.ad - a.ad);

    const cur = state.current;
    for (const t of order) {
      if (!textures[t.i]) continue;
      const isCur = t.i === cur;
      const sAbs = Math.abs(t.s);
      const fade = 1 - smoothstep(scene.R * 1.42, scene.R * 1.55, sAbs);
      if (fade <= 0.001) continue;
      const img = coverEls[t.i];
      const imgAspect = (img.naturalWidth || 960) / (img.naturalHeight || 640);
      const tileAspect = (1.5 * scene.width);
      const cover = imgAspect > tileAspect ? [tileAspect / imgAspect, 1] : [1, imgAspect / tileAspect];

      gl.uniform1f(U.uArc, t.s);
      gl.uniform1f(U.uTile, smoothstep(0.45, 1.1, t.ad));
      gl.uniform2f(U.uCover, cover[0], cover[1]);
      gl.uniform1f(U.uOpacity, (isCur ? 1 : 0.92) * fade);
      gl.uniform1f(U.uLight, isCur ? 1 : 0.52);
      gl.uniform1f(U.uBold, 1);
      gl.uniform1f(U.uChroma, 0.018 + speed * 0.008);
      gl.uniform1f(U.uZoom, isCur ? state.zoom : 1);
      gl.uniform2f(U.uPan, isCur ? state.panX : 0, isCur ? state.panY : 0);
      gl.uniform1f(U.uBlur, 2.1);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textures[t.i] || null);
      gl.drawElements(gl.TRIANGLES, quad.count, gl.UNSIGNED_SHORT, 0);
    }
  }
  function smoothstep(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }

  /* ------------------------------------------------------------------ loop */
  let last = performance.now();
  let lastCurrent = -1;
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    const snapPending = Math.abs(state.target - Math.round(state.target)) > 1e-4;
    state.pos = damp(state.pos, state.target, state.dragging ? 16 : 7.2, dt);
    if (!snapPending && Math.abs(state.pos - state.target) < 0.0008) state.pos = state.target;

    const idx = wrapIndex(Math.round(state.pos));
    if (idx !== lastCurrent) {
      lastCurrent = idx;
      state.current = idx;
      mcNum.textContent = PROJECTS[idx].num + '.';
      mcName.textContent = PROJECTS[idx].name;
    }

    state.zoom = damp(state.zoom, state.hovering ? 1.055 : 1, 5, dt);
    state.panX = damp(state.panX, state.hovering ? (state.pointerX - 0.5) * 2 : 0, 4, dt);
    state.panY = damp(state.panY, state.hovering ? -(state.pointerY - 0.5) * 2 : 0, 4, dt);

    render();
    updateRail();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* -------------------------------------------------------------- intro fx */
  addEventListener('load', () => { layoutRail(); });
  document.fonts && document.fonts.ready.then(() => layoutRail());
})();
