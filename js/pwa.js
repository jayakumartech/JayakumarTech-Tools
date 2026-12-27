(() => {
  'use strict';

  const LAST_ROUTE_KEY = 'jk-last-route';
  const STAY_HOME_KEY = 'jk-stay-home';
  const RESUMED_KEY = 'jk-pwa-resumed';
  const BUILD_KEY = 'jk-app-build';

  // Clean temporary cache-busting ?_u= param left by Update Now
  try {
    const cur = new URL(location.href);
    if (cur.searchParams.has('_u')) {
      cur.searchParams.delete('_u');
      history.replaceState(null, '', cur.pathname + cur.search + cur.hash);
    }
  } catch {}

  let pendingWorker = null;
  let bannerShown = false;

  function isTamil() {
    return (document.documentElement.lang || '').toLowerCase().startsWith('ta') ||
      (localStorage.getItem('jt-lang') || '') === 'ta';
  }

  function showUpdateBanner(opts = {}) {
    if (bannerShown) return;
    bannerShown = true;
    const ta = isTamil();
    const version = opts.version ? ` v${opts.version}` : '';
    const notes = opts.notes ? String(opts.notes) : (ta ? 'புதிய மாற்றங்கள் தயாராக உள்ளன.' : 'A newer version is ready to load.');

    const bar = document.createElement('div');
    bar.id = 'jk-update-banner';
    bar.setAttribute('role', 'status');
    bar.setAttribute('aria-live', 'polite');
    bar.style.cssText = [
      'position:fixed',
      'left:12px',
      'right:12px',
      'bottom:max(14px,env(safe-area-inset-bottom))',
      'max-width:460px',
      'margin:0 auto',
      'z-index:99999',
      'display:flex',
      'align-items:center',
      'gap:10px',
      'padding:12px 14px',
      'border-radius:14px',
      'background:rgba(15,23,42,.96)',
      'color:#f8fafc',
      'border:1px solid rgba(56,189,248,.45)',
      'box-shadow:0 14px 36px rgba(0,0,0,.45)',
      'backdrop-filter:blur(12px)',
      'font-family:system-ui,-apple-system,sans-serif',
      'font-size:13.5px'
    ].join(';');

    const copy = document.createElement('div');
    copy.style.cssText = 'flex:1;min-width:0;line-height:1.35';
    const title = document.createElement('strong');
    title.style.cssText = 'display:block;font-size:14px;color:#38bdf8';
    title.textContent = ta ? `புதிய அப்டேட் உள்ளது${version}` : `Update available${version}`;
    const sub = document.createElement('span');
    sub.style.cssText = 'display:block;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
    sub.textContent = notes;
    copy.append(title, sub);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = ta ? 'அப்டேட்' : 'Update Now';
    btn.style.cssText = 'flex:none;border:0;border-radius:10px;padding:8px 12px;background:#38bdf8;color:#020617;font-weight:800;font-size:13px;cursor:pointer';
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      btn.style.opacity = '0.7';
      btn.textContent = ta ? 'புதுப்பிக்கிறது…' : 'Updating…';
      if (opts.build) {
        try { localStorage.setItem(BUILD_KEY, String(opts.build)); } catch {}
      }
      const forceReload = () => {
        try {
          const u = new URL(location.href);
          u.searchParams.set('_u', String(Date.now()));
          location.replace(u.toString());
        } catch {
          location.reload();
        }
      };
      // Safety fallback: ALWAYS reload even if SW controllerchange never fires on Android WebView
      const timer = setTimeout(forceReload, 600);
      try {
        if (pendingWorker) pendingWorker.postMessage({ type: 'SKIP_WAITING' });
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map(k => caches.delete(k)));
        }
      } catch {}
      clearTimeout(timer);
      forceReload();
    });

    const close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', 'Dismiss update');
    close.textContent = '×';
    close.style.cssText = 'flex:none;border:0;background:transparent;color:#94a3b8;font-size:20px;line-height:1;padding:2px 4px;cursor:pointer';
    close.addEventListener('click', () => { bar.remove(); bannerShown = false; });

    bar.append(copy, btn, close);
    document.body.appendChild(bar);
  }

  // Expose manual check hook for future settings buttons
  window.JKUpdateCheck = async function checkForAppUpdate(silent = true) {
    try {
      const res = await fetch('./version.json?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) return false;
      const data = await res.json();
      const remoteBuild = Number(data.build) || 0;
      const savedBuild = Number(localStorage.getItem(BUILD_KEY) || '0');
      if (!savedBuild) {
        localStorage.setItem(BUILD_KEY, String(remoteBuild));
        return false;
      }
      if (remoteBuild > savedBuild) {
        showUpdateBanner({ version: data.version, build: remoteBuild, notes: data.notes });
        return true;
      }
      if (!silent) window.JK?.toast?.(isTamil() ? 'நீங்கள் புதிய பதிப்பில் உள்ளீர்கள்!' : 'You are on the latest version!');
      return false;
    } catch {
      return false;
    }
  };

  // 1. Register network-first Service Worker & detect live updates
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then(reg => {
        if (reg.waiting && navigator.serviceWorker.controller) {
          pendingWorker = reg.waiting;
          showUpdateBanner();
        }
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              pendingWorker = nw;
              showUpdateBanner();
            }
          });
        });
        // Check for a fresh SW update every time app loads
        reg.update().catch(() => {});
      }).catch(() => {});

      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        location.reload();
      });

      // Check version.json shortly after load (works inside Android APK WebView too)
      setTimeout(() => window.JKUpdateCheck(true), 2500);
    });
  }

  // 2. Resume where you left off when reopening the installed PWA / standalone app
  try {
    const params = new URLSearchParams(location.search);
    const isStandalone =
      params.get('source') === 'pwa' ||
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;

    const stayHome = sessionStorage.getItem(STAY_HOME_KEY) === '1';
    if (stayHome) {
      sessionStorage.removeItem(STAY_HOME_KEY);
    } else if (isStandalone && !sessionStorage.getItem(RESUMED_KEY)) {
      const last = localStorage.getItem(LAST_ROUTE_KEY) || '';
      if (last && /\/tools\/[a-z0-9-]+\/(index\.html)?(\?.*)?$/i.test(last) && last !== location.pathname) {
        sessionStorage.setItem(RESUMED_KEY, '1');
        // Keep Home dashboard in history so Android swipe-back returns to Home instead of closing the app
        location.href = last;
        return;
      }
    }
  } catch {}

  // 3. Wire 1-tap Chrome "Install App" button when available
  let deferredPrompt = null;
  const installBtn = document.getElementById('install-pwa-btn');

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredPrompt = event;
    if (installBtn) installBtn.hidden = false;
  });

  if (installBtn) {
    installBtn.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      try {
        const choice = await deferredPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          installBtn.hidden = true;
        }
      } catch {}
      deferredPrompt = null;
    });
  }

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    if (installBtn) installBtn.hidden = true;
  });
})();
