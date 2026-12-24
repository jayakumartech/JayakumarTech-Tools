(() => {
  'use strict';

  const LAST_ROUTE_KEY = 'jk-last-route';
  const STAY_HOME_KEY = 'jk-stay-home';
  const RESUMED_KEY = 'jk-pwa-resumed';

  // 1. Register network-first Service Worker (auto-updates from GitHub Pages)
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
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
        location.replace(last);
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
