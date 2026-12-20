(() => {
  'use strict';

  const doc = document;
  const root = doc.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Theme init: default to dark; honour localStorage choice.
  (function initTheme() {
    let saved = null;
    try { saved = window.localStorage.getItem('theme'); } catch (e) {}
    if (saved === 'light') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', 'dark');
    }
  })();

  /* -----------------------------------------------------------------------
     Header state + scroll progress
  ----------------------------------------------------------------------- */
  const header = doc.querySelector('.site-header');
  const backToTop = doc.querySelector('.back-to-top');
  const scrollProgress = doc.getElementById('scrollProgress');

  const updateScrollProgress = () => {
    if (!scrollProgress) return;
    const max = root.scrollHeight - window.innerHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    scrollProgress.style.width = pct + '%';
  };

  const onScroll = () => {
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 18);
    if (backToTop) backToTop.classList.toggle('is-visible', y > 700);
    updateScrollProgress();
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* -----------------------------------------------------------------------
     Language dropdown
  ----------------------------------------------------------------------- */
  const langTrigger = doc.querySelector('.lang-menu__trigger');
  const langPanel = doc.getElementById('langMenuPanel');
  if (langTrigger && langPanel) {
    const closeLang = () => {
      langTrigger.setAttribute('aria-expanded', 'false');
      langPanel.hidden = true;
    };
    langTrigger.addEventListener('click', () => {
      const willExpand = langTrigger.getAttribute('aria-expanded') !== 'true';
      langTrigger.setAttribute('aria-expanded', String(willExpand));
      langPanel.hidden = !willExpand;
    });
    langPanel.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeLang);
    });
    doc.addEventListener('click', (event) => {
      if (!langPanel.hidden && !langPanel.contains(event.target) && !langTrigger.contains(event.target)) {
        closeLang();
      }
    });
    doc.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !langPanel.hidden) {
        closeLang();
        langTrigger.focus();
      }
    });
  }

  /* -----------------------------------------------------------------------
     Theme toggle (light/dark)
  ----------------------------------------------------------------------- */
  const themeToggle = doc.querySelector('.theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = root.getAttribute('data-theme') === 'dark';
      const nextDark = !isDark;
      if (nextDark) {
        root.setAttribute('data-theme', 'dark');
      } else {
        root.removeAttribute('data-theme');
      }
      try { window.localStorage.setItem('theme', nextDark ? 'dark' : 'light'); } catch (e) {}
    });
  }

  /* -----------------------------------------------------------------------
     Mobile menu (full-screen overlay)
  ----------------------------------------------------------------------- */
  const menuToggle = doc.querySelector('.menu-toggle');
  const mobileMenu = doc.querySelector('.mobile-menu');
  const menuClose = doc.querySelector('[data-menu-close]');
  const body = doc.body;
  let lastFocused = null;

  const setMenu = (open) => {
    if (!menuToggle || !mobileMenu) return;
    body.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    mobileMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (open) {
      lastFocused = doc.activeElement;
      window.setTimeout(() => {
        const firstLink = mobileMenu.querySelector('a');
        if (firstLink) firstLink.focus();
      }, 60);
    } else if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });
    if (menuClose) menuClose.addEventListener('click', () => setMenu(false));
    doc.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && body.classList.contains('menu-open')) {
        setMenu(false);
      }
    });
  }

  /* -----------------------------------------------------------------------
     Active navigation section
  ----------------------------------------------------------------------- */
  const navLinks = Array.from(doc.querySelectorAll('[data-nav-link]'));
  const sections = navLinks
    .map((link) => {
      const hash = link.getAttribute('href');
      if (!hash || !hash.startsWith('#')) return null;
      const section = doc.querySelector(hash);
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const match = sections.find((item) => item.section === entry.target);
          if (!match) return;
          navLinks.forEach((link) => link.removeAttribute('aria-current'));
          match.link.setAttribute('aria-current', 'true');
        });
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach((item) => navObserver.observe(item.section));
  }

  /* -----------------------------------------------------------------------
     Reveal on scroll
  ----------------------------------------------------------------------- */
  const revealItems = Array.from(doc.querySelectorAll('[data-reveal]'));
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* -----------------------------------------------------------------------
     Expandable cards (education card-details)
  ----------------------------------------------------------------------- */
  const cardToggleButtons = Array.from(doc.querySelectorAll('.card-toggle'));
  cardToggleButtons.forEach((btn) => {
    const targetId = btn.getAttribute('aria-controls');
    if (!targetId) return;
    const details = doc.getElementById(targetId);
    if (!details) return;
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      if (expanded) {
        details.hidden = true;
      } else {
        details.hidden = false;
      }
    });
  });

  /* -----------------------------------------------------------------------
     Floating contact menu
  ----------------------------------------------------------------------- */
  const floatTrigger = doc.querySelector('.float-contact__trigger');
  const floatMenu = doc.getElementById('floatContactMenu');
  if (floatTrigger && floatMenu) {
    floatTrigger.addEventListener('click', () => {
      const willExpand = floatTrigger.getAttribute('aria-expanded') !== 'true';
      floatTrigger.setAttribute('aria-expanded', String(willExpand));
      floatMenu.hidden = !willExpand;
    });
    floatMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        floatTrigger.setAttribute('aria-expanded', 'false');
        floatMenu.hidden = true;
      });
    });
  }

  /* -----------------------------------------------------------------------
     Toast + CV download feedback
  -----------------------------------------------------------------------
 */
  let toastTimer = null;
  const toastEl = doc.getElementById('toast');
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3200);
  }

  // CV download links: show a toast (the download itself proceeds via the anchor)
  doc.querySelectorAll('a[download][href*=".pdf"]').forEach((link) => {
    link.addEventListener('click', () => {
      showToast((root.lang === 'ar') ? 'تم بدء تنزيل السيرة الذاتية.' : (root.lang === 'fr') ? 'Votre téléchargement de CV a commencé.' : 'Your CV download has started.');
    });
  });

  /* -----------------------------------------------------------------------
     Contact form
  ----------------------------------------------------------------------- */
  const form = doc.querySelector('.contact-form');
  if (form) {
    const status = form.querySelector('.form-status');
    const submit = form.querySelector('button[type="submit"]');
    const submitLabel = submit ? submit.querySelector('[data-submit-label]') : null;
    const originalLabel = submitLabel ? submitLabel.textContent : '';

    const showStatus = (message, type) => {
      if (!status) return;
      status.hidden = false;
      status.textContent = message;
      status.className = `form-status form-status--${type}`;
      status.setAttribute('role', type === 'error' ? 'alert' : 'status');
    };

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const consent = form.querySelector('input[name="consent"]');
      if (consent && !consent.checked) {
        showStatus(form.dataset.consentError || 'Please confirm your consent.', 'error');
        consent.focus();
        return;
      }
      const payload = Object.fromEntries(new FormData(form).entries());
      if (submit) {
        submit.disabled = true;
        submit.setAttribute('aria-busy', 'true');
      }
      if (submitLabel) submitLabel.textContent = form.dataset.sending || 'Sending…';
      if (status) status.hidden = true;

      try {
        const response = await fetch(form.action || '/contact', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify(payload)
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.error || form.dataset.error || 'Something went wrong.');
        }
        showStatus(form.dataset.success || data.message || 'Thank you. Your message has been received.', 'success');
        form.reset();
      } catch (error) {
        showStatus(error.message || form.dataset.error || 'Something went wrong. Please try again.', 'error');
      } finally {
        if (submit) {
          submit.disabled = false;
          submit.removeAttribute('aria-busy');
        }
        if (submitLabel) submitLabel.textContent = originalLabel;
      }
    });
  }

  /* -----------------------------------------------------------------------
     Subtle portrait parallax (pointer devices only)
  ----------------------------------------------------------------------- */
  const heroVisual = doc.querySelector('.hero__visual');
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  if (heroVisual && finePointer && !reduceMotion) {
    const cards = heroVisual.querySelectorAll('.portrait-card');
    heroVisual.addEventListener('pointermove', (event) => {
      const rect = heroVisual.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      cards.forEach((card, index) => {
        const depth = index === 0 ? 10 : -8;
        card.style.transform = `translate3d(${x * depth}px, ${y * depth}px, 0)`;
      });
    });
    heroVisual.addEventListener('pointerleave', () => {
      cards.forEach((card) => {
        card.style.transform = '';
      });
    });
  }
})();
