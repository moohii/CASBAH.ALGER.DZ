/* ============================================================
   Shared UI: fullscreen menu + lights + live radio.
   Radio: Radio Algérienne « إذاعة القرآن الكريم » (Coran stream).
   Autoplay is attempted on page entry; browsers that block it
   start the stream on the first tap / key press. A saved «off»
   choice (localStorage) is always respected.
   ============================================================ */
(() => {
  // ---- fullscreen menu ----
  const overlay = document.getElementById('menuOverlay');
  const openBtn = document.getElementById('menuBtn');
  const closeBtn = document.getElementById('menuClose');
  if (overlay && openBtn) {
    openBtn.addEventListener('click', () => overlay.classList.add('open'));
    closeBtn && closeBtn.addEventListener('click', () => overlay.classList.remove('open'));
    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('open'); });
    addEventListener('keydown', e => { if (e.key === 'Escape') overlay.classList.remove('open'); });
  }

  // ---- lights on / off ----
  const lightsBtn = document.getElementById('lightsBtn');
  if (lightsBtn) {
    const apply = light => {
      document.documentElement.classList.toggle('lightmode', light);
      const fr = document.documentElement.lang === 'fr';
      lightsBtn.textContent = light ? (fr ? 'Lumière : jour' : 'الإضاءة: نهار')
                                   : (fr ? 'Lumière : nuit' : 'الإضاءة: ليل');
      lightsBtn.classList.toggle('on', light);
    };
    lightsBtn.addEventListener('click', () =>
      apply(!document.documentElement.classList.contains('lightmode')));
    document.querySelectorAll('.lang button, #btnAr, #btnFr').forEach(b =>
      b.addEventListener('click', () => setTimeout(() =>
        apply(document.documentElement.classList.contains('lightmode')), 0)));
  }

  // ---- live radio: إذاعة القرآن الكريم ----
  const RADIO_SRC = 'https://webradio1.tda.dz:8001/Coran_64K.mp3';
  const RADIO_LOGO = 'assets/radio-coran.png';
  const soundBtn = document.getElementById('soundBtn');
  const soundTop = document.getElementById('soundTop');
  const isFr = () => document.documentElement.lang === 'fr';

  const radio = new Audio();
  radio.preload = 'none';
  radio.volume = 0.6;
  radio.src = RADIO_SRC;

  let wantOn = true, playing = false, blocked = false, failed = false, resumeAfterHide = false;
  try { wantOn = localStorage.getItem('casbah-radio') !== 'off'; } catch (e) {}
  const save = () => { try { localStorage.setItem('casbah-radio', wantOn ? 'on' : 'off'); } catch (e) {} };

  // radio card inside the menu overlay
  const radioCard = document.createElement('div');
  radioCard.className = 'radio-card';
  radioCard.innerHTML =
    '<img class="radio-logo" src="' + RADIO_LOGO + '" alt="" width="40" height="40">' +
    '<div class="radio-info"><b></b><small></small></div>' +
    '<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
  const toggles = document.querySelector('.mtoggles');
  if (toggles && toggles.parentNode) toggles.parentNode.insertBefore(radioCard, toggles.nextSibling);

  if (soundTop) {
    soundTop.innerHTML = '<img class="rlogo" src="' + RADIO_LOGO + '" alt="" width="17" height="17">' +
      '<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>';
  }

  const setUI = () => {
    const fr = isFr();
    radioCard.classList.toggle('on', playing);
    radioCard.classList.toggle('off', !playing);
    radioCard.querySelector('b').textContent = fr ? 'Coran Radio' : 'إذاعة القرآن الكريم';
    radioCard.querySelector('small').textContent = failed
      ? (fr ? 'Stream unavailable' : 'تعذّر الاتصال بالبث')
      : playing
        ? (fr ? 'Live from Algiers · playing' : 'بث مباشر من الجزائر · تعمل')
        : (fr ? 'Live from Algiers · paused' : 'بث مباشر من الجزائر · متوقفة');
    radioCard.querySelector('.eq').classList.toggle('paused', !playing);
    if (soundBtn) {
      soundBtn.textContent = fr
        ? (playing ? 'Radio : en lecture' : 'Radio : pause')
        : (playing ? 'الإذاعة: تعمل' : 'الإذاعة: متوقفة');
      soundBtn.classList.toggle('on', playing);
    }
    if (soundTop) {
      soundTop.classList.toggle('on', playing);
      soundTop.setAttribute('aria-pressed', String(playing));
      soundTop.setAttribute('aria-label', fr ? 'Coran radio' : 'إذاعة القرآن الكريم');
      soundTop.title = soundTop.getAttribute('aria-label');
      const eq = soundTop.querySelector('.eq');
      if (eq) eq.classList.toggle('paused', !playing);
    }
  };

  const playRadio = () => {
    wantOn = true;
    blocked = false;
    const p = radio.play();
    if (p && p.then) p.then(() => { playing = true; failed = false; save(); setUI(); })
                      .catch(() => { playing = false; blocked = true; setUI(); });
  };
  const pauseRadio = () => {
    wantOn = false;
    radio.pause();
    playing = false;
    save();
    setUI();
  };
  const toggle = () => { if (playing || blocked) pauseRadio(); else playRadio(); };

  radio.addEventListener('playing', () => { playing = true; blocked = false; failed = false; setUI(); });
  radio.addEventListener('pause', () => { playing = false; setUI(); });
  radio.addEventListener('error', () => { playing = false; failed = true; setUI(); });

  if (soundBtn) soundBtn.addEventListener('click', toggle);
  if (soundTop) soundTop.addEventListener('click', toggle);
  document.querySelectorAll('.lang button, #btnAr, #btnFr').forEach(b =>
    b.addEventListener('click', () => setTimeout(setUI, 0)));

  // entry autoplay (best effort) + first-gesture unlock when blocked by policy
  const unlock = e => {
    if (e && e.target && e.target.closest && e.target.closest('#soundTop,#soundBtn')) return;
    if (wantOn && !playing) playRadio();
    document.removeEventListener('pointerdown', unlock, true);
    document.removeEventListener('keydown', unlock, true);
  };
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);
  if (wantOn) playRadio();

  // pause while the tab is hidden, resume on return
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (!radio.paused) { resumeAfterHide = true; radio.pause(); }
    } else if (resumeAfterHide && wantOn) {
      resumeAfterHide = false;
      playRadio();
    }
  });

  setUI();
})();

/* ------------------------------------------------------------
   Phase 5 helper: upgrade an <img src="images/x.jpg"> to a
   <picture> with responsive WebP sources. Idempotent: calling it
   again for a reused element updates the source instead of
   nesting another <picture>.
   ------------------------------------------------------------ */
window.casbahPic = (img, sizes) => {
  const src = img.getAttribute('src') || '';
  const m = src.match(/^images\/([^/]+)\.jpg$/);
  if (!m) return img;
  const base = m[1];
  const srcset = 'images/opt/320/' + base + '.webp 320w, images/opt/640/' + base + '.webp 640w';
  let pic = img.parentNode && img.parentNode.tagName === 'PICTURE' ? img.parentNode : null;
  if (!pic) {
    if (!img.parentNode) return img; // not in the DOM yet
    pic = document.createElement('picture');
    img.parentNode.insertBefore(pic, img);
    const source = document.createElement('source');
    source.type = 'image/webp';
    pic.appendChild(source);
    pic.appendChild(img);
  }
  const source = pic.querySelector('source');
  if (source) {
    source.srcset = srcset;
    source.sizes = sizes || '100vw';
  }
  return pic;
};

/* ------------------------------------------------------------
   PWA: register the service worker.
   Only on https (or localhost, which browsers treat as secure).
   ------------------------------------------------------------ */
if ('serviceWorker' in navigator &&
    (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
