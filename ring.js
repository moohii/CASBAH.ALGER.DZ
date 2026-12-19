/* ============================================================
   eugenetkv-style endless horizontal ring (previous design, tuned)
   - 16 slots on desktop, 8 on phones/tablets -> no thin-strip clutter
   - animation loop sleeps when settled / off-screen / tab hidden
   - drag / swipe + wheel + arrow buttons, click card opens Facebook
   ============================================================ */
(() => {
  const DATA = (typeof RING_DATA !== 'undefined' ? RING_DATA : window.RING_DATA) || [];
  const stage = document.getElementById('ringStage');
  const ring = document.getElementById('ring');
  if (!stage || !ring || !DATA.length) return;

  const N = DATA.length;
  const S = Math.min(innerWidth < 900 ? 8 : 16, N);
  const step = 360 / S;
  const idxEl = document.getElementById('ringIndex');
  const listBtn = document.getElementById('ringList');
  const reducedMq = matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = reducedMq.matches;
  if (reducedMq.addEventListener) reducedMq.addEventListener('change', e => { reduced = e.matches; start(); });

  let R = 500, pos = 0, targetPos = 0;
  let lastFront = -1;
  const slots = [];
  const norm = d => ((d % 360) + 360) % 360;
  const mod = (n, m) => ((n % m) + m) % m;

  const render = (el, it) => {
    const box = el.querySelector('.rimg');
    el.classList.toggle('noimg', !it.i);
    if (it.i) {
      const img = box.querySelector('img');
      if (!img || img.getAttribute('src') !== it.i) {
        box.textContent = '';
        const fresh = document.createElement('img');
        fresh.alt = '';
        fresh.loading = 'lazy';
        fresh.decoding = 'async';
        fresh.src = it.i;
        box.appendChild(fresh);
        if (window.casbahPic) casbahPic(fresh, 'clamp(210px,56vw,460px)');
      }
    } else {
      box.textContent = '';
      box.dataset.text = it.t || '';
    }
    el.querySelector('.rtitle').textContent = it.t || '';
    el.querySelector('.rmeta').textContent = it.d || '';
    el.href = it.u || 'https://www.facebook.com/CASBAH.ALGER.DZ';
    el.setAttribute('aria-label', (it.t || '').slice(0, 100));
  };

  for (let i = 0; i < S; i++) {
    const a = document.createElement('a');
    a.className = 'ring-slide';
    a.target = '_blank';
    a.rel = 'noopener';
    a.dataset.idx = String(i);
    a.dataset.zone = 'front';
    a.dataset.v = String(i);
    a.innerHTML = '<span class="rimg"><img alt="" loading="lazy" decoding="async"></span>' +
      '<span class="rbody"><b class="rtitle"></b><small class="rmeta"></small></span>';
    a.querySelector('img').addEventListener('error', () => {
      a.classList.add('noimg');
      a.querySelector('.rimg').dataset.text = a.querySelector('.rtitle').textContent || '';
    });
    ring.appendChild(a);
    slots.push(a);
    render(a, DATA[i]);
  }

  const layout = () => {
    const w = slots[0].getBoundingClientRect().width || 320;
    const apo = (w / 2) / Math.tan(Math.PI / S);
    // apo alone makes adjacent cards touch edge-to-edge; extra radius opens
    // a ~20px gap between cards at any slot count (gap ~= extra * sin(step))
    R = Math.round(apo + 20 / Math.sin(step * Math.PI / 180));
    ring.style.transform = 'translateZ(-' + R + 'px)';
  };

  const draw = () => {
    for (let i = 0; i < S; i++) {
      const el = slots[i];
      const raw = (i - pos) * step;
      const a = norm(raw);
      const back = a > 90 && a < 270;
      const zone = back ? 'back' : 'front';
      // Deterministic recycling: virtual index of slot i at position pos.
      // It changes by +/-S exactly when the slot crosses the back seam
      // (hidden at 180deg), so content can never drift out of sync with
      // the counter or the front card — any speed, any direction.
      const v = i + S * Math.floor((pos - i) / S + 0.5);
      if (String(v) !== el.dataset.v) {
        el.dataset.v = String(v);
        const idx = mod(v, N);
        el.dataset.idx = String(idx);
        render(el, DATA[idx]);
      }
      el.dataset.zone = zone;
      el.style.transform = 'translate(-50%,-50%) rotateY(' + raw.toFixed(2) + 'deg) translateZ(' + R + 'px)';
      el.style.opacity = back ? '0' : Math.max(0, Math.cos(a * Math.PI / 180)).toFixed(2);
      el.style.pointerEvents = back ? 'none' : 'auto';
      el.style.visibility = back ? 'hidden' : 'visible';
    }
    const front = mod(Math.round(pos), N);
    if (front !== lastFront) {
      lastFront = front;
      if (idxEl) idxEl.textContent = String(front + 1).padStart(3, '0') + ' / ' + String(N).padStart(3, '0');
    }
  };

  /* ---------- animation loop (sleeps when settled / hidden / off-screen) ---------- */
  let running = false, visible = true, lastT = 0, dragging = false;
  const tick = t => {
    running = false;
    if (document.hidden || !visible) { lastT = 0; return; }
    const dt = lastT ? Math.min(48, t - lastT) : 16.67;
    lastT = t;
    if (reduced) {
      pos = targetPos;
    } else {
      const k = 1 - Math.pow(0.92, dt / 16.67);
      pos += (targetPos - pos) * k;
      if (Math.abs(targetPos - pos) < 0.0008) pos = targetPos;
    }
    draw();
    if (!dragging && Math.abs(targetPos - pos) < 0.0008) { pos = targetPos; lastT = 0; return; }
    running = true;
    requestAnimationFrame(tick);
  };
  const start = () => {
    if (document.hidden || !visible) return;
    if (reduced) { pos = targetPos; lastT = 0; draw(); return; }
    if (running) return;
    running = true; lastT = 0;
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => {
      visible = es[0].isIntersecting;
      if (visible) start();
    }, { threshold: 0.02 }).observe(stage);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });

  /* ---------- drag / swipe ---------- */
  let lastX = 0, moved = 0, vel = 0, lastMoveT = 0;
  stage.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragging = true; moved = 0; vel = 0;
    lastX = e.clientX; lastMoveT = performance.now();
    stage.classList.add('dragging');
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    start();
  });
  stage.addEventListener('pointermove', e => {
    if (!dragging) return;
    const nowT = performance.now();
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    moved += Math.abs(dx);
    const dpos = -dx * 0.007;
    targetPos += dpos;
    const dtm = Math.max(8, nowT - lastMoveT);
    lastMoveT = nowT;
    vel = 0.55 * vel + 0.45 * (dpos / dtm * 16);
    start();
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove('dragging');
    if (!reduced) {
      const fl = Math.max(-2.5, Math.min(2.5, vel * 4));
      targetPos = Math.round(targetPos + fl);
    } else targetPos = Math.round(targetPos);
    start();
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('lostpointercapture', endDrag);
  stage.addEventListener('click', e => {
    if (moved > 8) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  /* ---------- wheel ---------- */
  let wheelTimer = 0;
  stage.addEventListener('wheel', e => {
    e.preventDefault();
    const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    targetPos += Math.max(-1, Math.min(1, d / 110));
    start();
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => { targetPos = Math.round(targetPos); start(); }, 140);
  }, { passive: false });

  /* ---------- buttons ---------- */
  const go = d => { targetPos = Math.round(targetPos) + d; start(); };
  document.getElementById('ringNext')?.addEventListener('click', () => go(1));
  document.getElementById('ringPrev')?.addEventListener('click', () => go(-1));

  /* ---------- full list toggle (rows + cards, paginated) ---------- */
  listBtn && listBtn.addEventListener('click', () => {
    document.body.classList.toggle('list-open');
    const on = document.body.classList.contains('list-open');
    const fr = document.documentElement.lang === 'fr';
    listBtn.textContent = on ? (fr ? 'Masquer la liste' : 'إخفاء القائمة') : (fr ? 'Liste complète' : 'القائمة الكاملة');
  });

  /* ---------- boot ---------- */
  layout();
  draw();
  let rzTimer = 0;
  addEventListener('resize', () => {
    clearTimeout(rzTimer);
    rzTimer = setTimeout(() => { layout(); draw(); }, 120);
  }, { passive: true });
  addEventListener('load', () => { layout(); draw(); });
})();
