(() => {
  'use strict';

  const THEME_KEY = 'jt-theme';
  const LEGACY_THEME_KEY = 'jk-tools-theme';
  const THEMES = ['dark', 'light', 'grey'];
  const THEME_ICONS = {
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.8A8.5 8.5 0 0 1 9.2 3.5a8.7 8.7 0 1 0 11.3 11.3Z"/></svg>',
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>',
    grey: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17Z" fill="currentColor" stroke="none"/></svg>'
  };

  function safeReadTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY) || localStorage.getItem(LEGACY_THEME_KEY);
      return THEMES.includes(saved) ? saved : 'dark';
    } catch {
      return 'dark';
    }
  }

  function ensureFavicon() {
    if (document.querySelector('link[rel*="icon"]')) return;
    const link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/svg+xml';
    link.href = 'assets/icon.svg';
    document.head.appendChild(link);
  }

  let toastStack = null;
  function getToastStack() {
    if (toastStack && toastStack.isConnected) return toastStack;
    toastStack = document.createElement('div');
    toastStack.className = 'jt-toast-stack';
    toastStack.setAttribute('aria-live', 'polite');
    toastStack.setAttribute('aria-atomic', 'false');
    document.body.appendChild(toastStack);
    return toastStack;
  }

  function toast(message, type = 'info', duration = 3000) {
    const stack = getToastStack();
    const el = document.createElement('div');
    el.className = 'jt-toast' + (type ? ' is-' + type : '');
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    const dot = document.createElement('span');
    dot.className = 'jt-toast-dot';
    dot.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    text.textContent = String(message || '');
    el.append(dot, text);
    stack.appendChild(el);
    setTimeout(() => {
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 200);
    }, duration);
  }

  async function copy(text, successMsg = 'Copied to clipboard') {
    try {
      await navigator.clipboard.writeText(String(text));
      toast(successMsg, 'success');
      return true;
    } catch {
      toast('Clipboard unavailable in this browser.', 'error');
      return false;
    }
  }

  let busyEl = null;
  function ensureBusy() {
    if (busyEl && busyEl.isConnected) return busyEl;
    busyEl = document.createElement('div');
    busyEl.className = 'jt-busy-overlay';
    busyEl.setAttribute('role', 'dialog');
    busyEl.setAttribute('aria-live', 'polite');
    busyEl.setAttribute('aria-busy', 'true');
    busyEl.innerHTML =
      '<div class="jt-busy-card">' +
        '<div class="jt-busy-ring" aria-hidden="true"></div>' +
        '<div class="jt-busy-label">Processing…</div>' +
        '<div class="jt-busy-track"><div class="jt-busy-bar"></div></div>' +
        '<div class="jt-busy-meta"></div>' +
      '</div>';
    document.body.appendChild(busyEl);
    return busyEl;
  }

  const busy = {
    show(label = 'Processing…', percent = null, meta = '') {
      const el = ensureBusy();
      el.querySelector('.jt-busy-label').textContent = String(label || 'Processing…');
      const bar = el.querySelector('.jt-busy-bar');
      const metaEl = el.querySelector('.jt-busy-meta');
      if (typeof percent === 'number' && Number.isFinite(percent)) {
        const p = Math.max(0, Math.min(100, Math.round(percent)));
        el.classList.remove('is-indeterminate');
        bar.style.width = p + '%';
        metaEl.textContent = meta || (p + '%');
      } else {
        el.classList.add('is-indeterminate');
        bar.style.width = '42%';
        metaEl.textContent = meta || '';
      }
      el.classList.add('is-open');
    },
    progress(current, total, label = 'Processing…') {
      const t = Math.max(1, Number(total) || 1);
      const c = Math.max(0, Math.min(t, Number(current) || 0));
      const pct = Math.round((c / t) * 100);
      busy.show(label, pct, `${c} / ${t} (${pct}%)`);
    },
    hide() {
      if (!busyEl) return;
      busyEl.classList.remove('is-open');
    }
  };

  window.JK = Object.assign(window.JK || {}, {
    toast,
    copy,
    busy,
    getTheme: safeReadTheme
  });

  if (document.querySelector('.jt-global-header')) return;
  ensureFavicon();

  const oldHeader = document.querySelector('body > header, body header');
  const buttons = oldHeader ? [...oldHeader.querySelectorAll('button')] : [];
  const title = (document.title || 'Tool').split(/[|—–]/)[0].trim();

  const header = document.createElement('header');
  header.className = 'jt-global-header';
  header.innerHTML =
    '<a class="jt-home" href="../../index.html" aria-label="Back to JK Tools home">' +
      '<span class="jt-mark"><img src="../../assets/logo-mark.svg" alt="" width="24" height="24"></span>' +
      '<span class="jt-brand-copy"><strong>JK Tools</strong><small>ALL TOOLS</small></span>' +
    '</a>' +
    '<span class="jt-page-name"></span>' +
    '<nav class="jt-header-actions" aria-label="Tool actions"></nav>';

  header.querySelector('.jt-page-name').textContent = title;
  const actions = header.querySelector('.jt-header-actions');
  buttons.forEach(button => {
    button.classList.add('jt-header-action');
    actions.appendChild(button);
  });

  if (oldHeader) oldHeader.replaceWith(header);
  else document.body.prepend(header);

  if (!document.querySelector('link[href="../../shared/tool-shell.css"]')) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = '../../shared/tool-shell.css';
    document.head.appendChild(css);
  }

  const progress = document.createElement('div');
  progress.className = 'jt-nav-progress';
  progress.setAttribute('aria-hidden', 'true');
  const spinner = document.createElement('div');
  spinner.className = 'jt-nav-spinner';
  spinner.setAttribute('role', 'status');
  spinner.setAttribute('aria-label', 'Loading');
  document.body.append(progress, spinner);
  document.body.classList.add('jt-page-ready');

  const themeButton =
    actions.querySelector('#theme, #themeBtn, [data-theme-toggle]') ||
    actions.querySelector('button[id*="theme" i]');

  function applyTheme(theme) {
    const t = THEMES.includes(theme) ? theme : 'dark';
    document.documentElement.dataset.theme = t;
    document.body.classList.remove('jt-dark', 'jt-light', 'jt-grey', 'dark', 'light');
    document.body.classList.add('jt-' + t);
    if (t === 'light') document.body.classList.add('light');
    if (t === 'dark') document.body.classList.add('dark');
    if (themeButton) {
      themeButton.setAttribute('data-jt-theme-btn', '');
      themeButton.innerHTML = THEME_ICONS[t];
      themeButton.setAttribute('aria-label', 'Theme: ' + t + '. Click to switch.');
      themeButton.setAttribute('title', 'Theme: ' + t.charAt(0).toUpperCase() + t.slice(1));
      themeButton.setAttribute('aria-pressed', String(t !== 'dark'));
    }
    try {
      localStorage.setItem(THEME_KEY, t);
      localStorage.setItem(LEGACY_THEME_KEY, t);
    } catch {}
  }

  window.JK.setTheme = applyTheme;
  applyTheme(safeReadTheme());

  if (themeButton) {
    themeButton.addEventListener('click', event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      const current = safeReadTheme();
      applyTheme(THEMES[(THEMES.indexOf(current) + 1) % THEMES.length]);
    }, true);
  }

  window.addEventListener('storage', event => {
    if (event.key === THEME_KEY || event.key === LEGACY_THEME_KEY) {
      applyTheme(event.newValue);
    }
  });

  let pendingTimer;
  function warmLink(anchor) {
    if (!anchor || anchor.origin !== location.origin || !/index\.html(?:$|[?#])/.test(anchor.pathname)) return;
    if (document.querySelector('link[rel="prefetch"][href="' + anchor.href + '"]')) return;
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = anchor.href;
    link.as = 'document';
    document.head.appendChild(link);
  }

  document.addEventListener('pointerover', event => warmLink(event.target.closest('a[href]')), { passive: true });
  document.addEventListener('focusin', event => warmLink(event.target.closest('a[href]')));
  document.addEventListener('touchstart', event => warmLink(event.target.closest('a[href]')), { passive: true });
  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[href]');
    if (!anchor || anchor.target === '_blank' || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (anchor.origin !== location.origin || anchor.pathname === location.pathname) return;
    document.body.classList.add('jt-nav-pending');
    clearTimeout(pendingTimer);
    pendingTimer = setTimeout(() => document.body.classList.add('jt-nav-show-spinner'), 140);
  });

  window.addEventListener('pagehide', () => clearTimeout(pendingTimer));
  window.addEventListener('pageshow', () => {
    document.body.classList.remove('jt-nav-pending', 'jt-nav-show-spinner');
  });

  // PWA: remember last visited tool so reopening the installed app resumes right here
  try {
    if (/\/tools\/[a-z0-9-]+\//i.test(location.pathname)) {
      localStorage.setItem('jk-last-route', location.pathname + location.search);
    }
    header.querySelector('.jt-home')?.addEventListener('click', () => {
      try { sessionStorage.setItem('jk-stay-home', '1'); } catch {}
    });
  } catch {}

  // Adaptive device & app mode detection across all 50 tools
  function detectMode() {
    const isStandalone =
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true ||
      new URLSearchParams(location.search).get('source') === 'pwa' ||
      /Capacitor|wv\)/i.test(navigator.userAgent || '');
    document.documentElement.dataset.appMode = isStandalone ? 'app' : 'web';
    const w = window.innerWidth || 1024;
    document.documentElement.dataset.device = w <= 700 ? 'mobile' : w < 1024 ? 'tablet' : 'desktop';
  }
  detectMode();
  window.addEventListener('resize', detectMode, { passive: true });
  window.addEventListener('orientationchange', detectMode, { passive: true });

  // Inject one-handed mobile bottom navigation bar inside every tool
  if (!document.querySelector('.jt-tool-bottom-nav')) {
    const bnav = document.createElement('nav');
    bnav.className = 'jt-tool-bottom-nav';
    bnav.setAttribute('aria-label', 'Mobile tool navigation');
    const langBtn = document.getElementById('lang') || actions.querySelector('#lang');
    bnav.innerHTML =
      '<a href="../../index.html" data-t="home"><span aria-hidden="true">⌂</span><small>Home</small></a>' +
      '<button type="button" data-t="back"><span aria-hidden="true">←</span><small>Back</small></button>' +
      '<button type="button" data-t="top"><span aria-hidden="true">↑</span><small>Top</small></button>' +
      '<button type="button" data-t="theme"><span aria-hidden="true">◐</span><small>Theme</small></button>' +
      (langBtn ? '<button type="button" data-t="lang"><span aria-hidden="true">அ</span><small>Lang</small></button>' : '');
    bnav.querySelector('[data-t="home"]')?.addEventListener('click', () => {
      try { sessionStorage.setItem('jk-stay-home', '1'); } catch {}
    });
    bnav.querySelector('[data-t="back"]')?.addEventListener('click', () => {
      if (history.length > 1) history.back();
      else {
        try { sessionStorage.setItem('jk-stay-home', '1'); } catch {}
        location.href = '../../index.html';
      }
    });
    bnav.querySelector('[data-t="top"]')?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    bnav.querySelector('[data-t="theme"]')?.addEventListener('click', () => {
      const current = safeReadTheme();
      applyTheme(THEMES[(THEMES.indexOf(current) + 1) % THEMES.length]);
    });
    bnav.querySelector('[data-t="lang"]')?.addEventListener('click', () => langBtn?.click());
    document.body.appendChild(bnav);
  }

  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('../../sw.js').catch(() => {});
    });
  }
})();