(() => {
  const LAT = 36.7538, LON = 3.0588; // Casbah, Algiers
  const hud = document.getElementById('hud');
  if (!hud) return;
  const $ = id => document.getElementById(id);
  const isFr = () => document.documentElement.lang === 'fr';
  const NAMES = [['فجر', 'Fajr'], ['ظهر', 'Dhuhr'], ['عصر', 'Asr'], ['مغرب', 'Maghrib'], ['عشاء', 'Isha']];
  const KEYS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  let wx = null;        // { t, c } once loaded
  let pt = null;        // { Fajr: 'HH:mm', ... } once loaded
  let wxFailed = false; // explicit "unavailable" state
  let ptFailed = false;

  const ICONS = [[95, '⛈'], [80, '🌦'], [71, '❄'], [61, '🌧'], [51, '🌦'], [45, '🌫'], [3, '☁'], [1, '⛅'], [0, '☀']];
  const iconFor = c => (ICONS.find(([k]) => c >= k) || [0, '☀'])[1];
  const unavailableText = () => (isFr() ? 'Indisponible' : '—');

  const cache = (k, v) => { try { localStorage.setItem(k, JSON.stringify({ t: Date.now(), v })); } catch (e) {} };
  const fromCache = (k, maxAge) => {
    try {
      const c = JSON.parse(localStorage.getItem(k) || 'null');
      if (c && Date.now() - c.t < maxAge) return c.v;
    } catch (e) {}
    return null;
  };

  const renderWx = () => {
    if (!wx && !wxFailed) return;
    if (wxFailed || !wx || wx.t === null || wx.c === null) {
      $('wIcon').textContent = '⚠';
      $('wTemp').textContent = '--°';
      return;
    }
    $('wIcon').textContent = iconFor(wx.c);
    $('wTemp').textContent = Math.round(wx.t) + '°';
  };
  const nowHHMM = () => new Date().toLocaleTimeString('en-GB', { timeZone: 'Africa/Algiers', hour: '2-digit', minute: '2-digit' });
  const renderP = () => {
    if (!pt) {
      if (!ptFailed) return; // not attempted yet
      const box = $('pTimes');
      if (box) {
        box.innerHTML = '';
        const el = document.createElement('span');
        el.className = 'hud-time';
        el.innerHTML = '<span></span><b>' + unavailableText() + '</b>';
        box.appendChild(el);
      }
      const nb = $('pNext');
      if (nb) {
        nb.innerHTML = '<span></span><b></b>';
        nb.firstChild.textContent = unavailableText();
        nb.querySelector('b').textContent = unavailableText();
      }
      return;
    }
    const now = nowHHMM();
    let nextIdx = KEYS.findIndex(k => (pt[k] || '') > now);
    if (nextIdx < 0) nextIdx = 0;
    const box = $('pTimes');
    box.innerHTML = '';
    KEYS.forEach((k, i) => {
      const el = document.createElement('span');
      el.className = 'hud-time' + (i === nextIdx ? ' now' : '');
      el.innerHTML = '<span></span><b></b>';
      el.firstChild.textContent = NAMES[i][isFr() ? 1 : 0];
      el.querySelector('b').textContent = pt[k];
      box.appendChild(el);
    });
    const nb = $('pNext');
    nb.innerHTML = '<span></span><b></b>';
    nb.firstChild.textContent = NAMES[nextIdx][isFr() ? 1 : 0] + ' ';
    nb.querySelector('b').textContent = pt[KEYS[nextIdx]];
  };
  const render = () => { renderWx(); renderP(); };

  // fetch with a sensible timeout (AbortController) so a slow API can't hang the HUD
  const fetchJson = (url, ms = 8000) => {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), ms);
    return fetch(url, { signal: ctl.signal }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .finally(() => clearTimeout(timer));
  };

  async function loadWeather() {
    wx = fromCache('casbah-wx', 30 * 60 * 1000);
    renderWx();
    if (wx) return;
    try {
      const j = await fetchJson(`https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,weather_code&timezone=Africa%2FAlgiers`);
      wx = { t: j.current.temperature_2m, c: j.current.weather_code };
      cache('casbah-wx', wx);
      renderWx();
    } catch (e) {
      wxFailed = true; // clear unavailable state
      renderWx();
    }
  }
  async function loadPrayer() {
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Algiers' });
    const c = fromCache('casbah-pt', 12 * 60 * 60 * 1000);
    if (c && c.day === today) { pt = c.t; renderP(); return; }
    try {
      const j = await fetchJson(`https://api.aladhan.com/v1/timings?latitude=${LAT}&longitude=${LON}&method=19`);
      const t = j.data.timings;
      pt = {};
      KEYS.forEach(k => { pt[k] = (t[k] || '').slice(0, 5); });
      cache('casbah-pt', { day: today, t: pt });
      renderP();
    } catch (e) {
      ptFailed = true; // clear unavailable state
      renderP();
    }
  }

  $('hudToggle')?.addEventListener('click', () => {
    hud.classList.toggle('open');
    $('hudToggle').setAttribute('aria-expanded', String(hud.classList.contains('open')));
  });
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setTimeout(render, 0)));

  loadWeather();
  loadPrayer();
  setInterval(renderP, 60 * 1000);
})();
