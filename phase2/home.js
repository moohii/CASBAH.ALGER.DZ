(() => {
  // ---------- lightbox ----------
  const items = [...document.querySelectorAll('.gal-item')];
  const box = document.getElementById('lightbox');
  if (!items.length || !box) return;
  const img = box.querySelector('img');
  const cap = box.querySelector('.lb-caption-text');
  const cnt = box.querySelector('.lb-count');
  const isFr = () => document.documentElement.lang === 'fr';
  let i = 0, lastFocus = null;
  const show = idx => {
    i = (idx + items.length) % items.length;
    const it = items[i];
    img.src = it.dataset.full;            // full-resolution original on demand
    img.alt = it.dataset.capAr || '';
    cap.textContent = isFr() ? (it.dataset.capFr || it.dataset.capAr || '') : (it.dataset.capAr || '');
    cnt.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(items.length).padStart(2, '0');
  };
  const open = idx => {
    lastFocus = document.activeElement;
    show(idx);
    box.classList.add('open');
    box.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lb-open');
    box.querySelector('.lb-close').focus();
  };
  const close = () => {
    box.classList.remove('open');
    box.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lb-open');
    if (lastFocus) lastFocus.focus();
  };
  items.forEach((it, idx) => it.addEventListener('click', () => open(idx)));
  box.querySelector('.lb-close').addEventListener('click', close);
  box.querySelector('.lb-prev').addEventListener('click', () => show(i - 1));
  box.querySelector('.lb-next').addEventListener('click', () => show(i + 1));
  box.addEventListener('click', e => { if (e.target === box) close(); });
  addEventListener('keydown', e => {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(i - 1);   // RTL: right = previous
    if (e.key === 'ArrowLeft') show(i + 1);
  });
  // keep focus inside the dialog
  box.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const f = [...box.querySelectorAll('button')];
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  // swipe
  let x0 = null;
  box.addEventListener('pointerdown', e => { x0 = e.clientX; });
  box.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 40) show(dx > 0 ? i - 1 : i + 1);
  });
})();
