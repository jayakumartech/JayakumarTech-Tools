(() => {
  'use strict';

  const LAST_ROUTE_KEY = 'jk-last-route';
  const STAY_HOME_KEY = 'jk-stay-home';
  const RESUMED_KEY = 'jk-pwa-resumed';
  const BUILD_KEY = 'jk-app-build';
  const JUST_UPDATED_KEY = 'jk-just-updated';

  function isTamil() {
    return (document.documentElement.lang || '').toLowerCase().startsWith('ta') ||
      (localStorage.getItem('jt-lang') || '') === 'ta';
  }

  function showPwaToast(message, duration = 4500) {
    try {
      const old = document.getElementById('jk-pwa-toast');
      if (old) old.remove();
      const el = document.createElement('div');
      el.id = 'jk-pwa-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.style.cssText = [
        'position:fixed',
        'left:16px',
        'right:16px',
        'bottom:max(84px,calc(76px + env(safe-area-inset-bottom)))',
        'max-width:420px',
        'margin:0 auto',
        'z-index:2147483060',
        'display:flex',
        'align-items:center',
        'justify-content:center',
        'gap:8px',
        'padding:12px 16px',
        'border-radius:14px',
        'background:rgba(6,78,59,.96)',
        'color:#ecfdf5',
        'border:1px solid rgba(52,211,153,.55)',
        'box-shadow:0 14px 36px rgba(0,0,0,.45)',
        'backdrop-filter:blur(12px)',
        'font-family:system-ui,-apple-system,sans-serif',
        'font-size:14px',
        'font-weight:700',
        'text-align:center'
      ].join(';');
      el.textContent = message;
      document.body.appendChild(el);
      setTimeout(() => {
        el.style.transition = 'opacity 0.25s ease';
        el.style.opacity = '0';
        setTimeout(() => el.remove(), 260);
      }, duration);
    } catch {}
  }

  // Clean temporary ?_u= param left by Update Now & show guaranteed success toast
  try {
    const cur = new URL(location.href);
    if (cur.searchParams.has('_u')) {
      cur.searchParams.delete('_u');
      history.replaceState(null, '', cur.pathname + cur.search + cur.hash);
    }
    const updatedVer = sessionStorage.getItem(JUST_UPDATED_KEY);
    if (updatedVer) {
      sessionStorage.removeItem(JUST_UPDATED_KEY);
      const runToast = () => {
        const ta = isTamil();
        showPwaToast(ta ? `✅ JK Tools v${updatedVer} புதுப்பிக்கப்பட்டது!` : `✅ Updated to JK Tools v${updatedVer}!`, 4500);
      };
      if (document.body) setTimeout(runToast, 350);
      else window.addEventListener('DOMContentLoaded', () => setTimeout(runToast, 350), { once: true });
    }
  } catch {}

  let pendingWorker = null;
  let bannerShown = false;

  async function sendSystemNotification(title, body) {
    try {
      if (window.JKAndroid && typeof window.JKAndroid.notify === 'function') {
        window.JKAndroid.notify(String(title), String(body));
        return;
      }
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && reg.showNotification) {
          await reg.showNotification(title, {
            body,
            icon: './assets/icon-192.png',
            badge: './assets/icon-192.png',
            tag: 'jk-tools-update',
            renotify: true
          });
          return;
        }
      }
      new Notification(title, { body, icon: './assets/icon-192.png' });
    } catch {}
  }

  function showUpdateBanner(opts = {}) {
    if (bannerShown) return;
    bannerShown = true;
    const ta = isTamil();
    const version = opts.version ? ` v${opts.version}` : '';
    const notes = opts.notes ? String(opts.notes) : (ta ? 'புதிய மாற்றங்கள் தயாராக உள்ளன.' : 'A newer version is ready to load.');

    sendSystemNotification(
      ta ? `JK Tools அப்டேட்${version}` : `JK Tools Update${version}`,
      notes
    );

    const bar = document.createElement('div');
    bar.id = 'jk-update-banner';
    bar.setAttribute('role', 'status');
    bar.setAttribute('aria-live', 'polite');
    bar.style.cssText = [
      'position:fixed',
      'left:12px',
      'right:12px',
      'bottom:max(78px,calc(70px + env(safe-area-inset-bottom)))',
      'max-width:460px',
      'margin:0 auto',
      'z-index:2147483050',
      'display:flex',
      'align-items:center',
      'gap:10px',
      'padding:12px 14px',
      'border-radius:14px',
      'background:rgba(15,23,42,.97)',
      'color:#f8fafc',
      'border:1px solid rgba(56,189,248,.5)',
      'box-shadow:0 14px 36px rgba(0,0,0,.48)',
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
      btn.style.opacity = '0.75';
      btn.textContent = ta ? 'புதுப்பிக்கிறது…' : 'Updating…';
      try {
        if (opts.build) localStorage.setItem(BUILD_KEY, String(opts.build));
        if (opts.version) sessionStorage.setItem(JUST_UPDATED_KEY, String(opts.version));
        else sessionStorage.setItem(JUST_UPDATED_KEY, 'latest');
      } catch {}
      const forceReload = () => {
        try {
          if (window.JKAndroid && typeof window.JKAndroid.reloadFresh === 'function') {
            window.JKAndroid.reloadFresh();
            return;
          }
          const u = new URL(location.href);
          u.searchParams.set('_u', String(Date.now()));
          location.replace(u.toString());
        } catch {
          location.reload();
        }
      };
      const timer = setTimeout(forceReload, 800);
      try {
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map(r => r.unregister()));
        }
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

  window.JKUpdateCheck = async function checkForAppUpdate(silent = true) {
    try {
      const res = await fetch('./version.json?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) {
        if (!silent) showPwaToast(isTamil() ? 'அப்டேட் சரிபார்க்க முடியவில்லை.' : 'Could not check for updates.', 3000);
        return false;
      }
      const data = await res.json();
      const verEl = document.getElementById('jk-app-version');
      if (verEl && data.version) verEl.textContent = 'v' + data.version;
      const remoteBuild = Number(data.build) || 0;
      const savedBuild = Number(localStorage.getItem(BUILD_KEY) || '0');
      if (!savedBuild) {
        localStorage.setItem(BUILD_KEY, String(remoteBuild));
        if (!silent) showPwaToast(isTamil() ? `நீங்கள் புதிய பதிப்பில் உள்ளீர்கள் (v${data.version})` : `You are on the latest version (v${data.version})`, 3000);
        return false;
      }
      if (remoteBuild > savedBuild) {
        showUpdateBanner({ version: data.version, build: remoteBuild, notes: data.notes });
        return true;
      }
      if (!silent) showPwaToast(isTamil() ? `✅ நீங்கள் புதிய பதிப்பில் உள்ளீர்கள் (v${data.version})` : `✅ You are on the latest version (v${data.version})`, 3000);
      return false;
    } catch {
      if (!silent) showPwaToast(isTamil() ? 'இணைய இணைப்பைச் சரிபார்க்கவும்.' : 'Check your internet connection.', 3000);
      return false;
    }
  };

  // Wire manual "Check Update" button in footer
  const manualBtn = document.getElementById('jk-check-update-btn');
  if (manualBtn) {
    manualBtn.addEventListener('click', async () => {
      const ta = isTamil();
      manualBtn.disabled = true;
      const old = manualBtn.textContent;
      manualBtn.textContent = ta ? 'சரிபார்க்கிறது…' : 'Checking…';
      await window.JKUpdateCheck(false);
      manualBtn.disabled = false;
      manualBtn.textContent = old;
    });
  }

  // Always check for updates on load and when returning to foreground (not dependent on SW!)
  window.addEventListener('load', () => {
    setTimeout(() => window.JKUpdateCheck(true), 1200);
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) window.JKUpdateCheck(true);
  });

  // Gently request notification permission once on web/PWA (Android APK handles it natively too)
  if ('Notification' in window && Notification.permission === 'default') {
    const askedKey = 'jk-notif-asked';
    if (!localStorage.getItem(askedKey)) {
      window.addEventListener('load', () => {
        setTimeout(() => {
          try {
            localStorage.setItem(askedKey, '1');
            Notification.requestPermission().catch(() => {});
          } catch {}
        }, 4500);
      }, { once: true });
    }
  }

  // 1. Register network-first Service Worker & sync with version.json on update
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then(reg => {
        if (reg.waiting && navigator.serviceWorker.controller) {
          pendingWorker = reg.waiting;
          window.JKUpdateCheck(true);
        }
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              pendingWorker = nw;
              window.JKUpdateCheck(true);
            }
          });
        });
        reg.update().catch(() => {});
      }).catch(() => {});
    });
  }

  // 2. Resume last tool when reopening installed PWA (keep Home in history for swipe-back!)
  try {
    const params = new URLSearchParams(location.search);
    const isStandalone =
      params.get('source') === 'pwa' ||
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;

    const resumeEnabled = localStorage.getItem('jk-pref-resume') !== '0';
    const stayHome = sessionStorage.getItem(STAY_HOME_KEY) === '1';
    if (stayHome) {
      sessionStorage.removeItem(STAY_HOME_KEY);
    } else if (resumeEnabled && isStandalone && !sessionStorage.getItem(RESUMED_KEY) && !location.hash) {
      const last = localStorage.getItem(LAST_ROUTE_KEY) || '';
      if (last && /\/tools\/[a-z0-9-]+\/(index\.html)?(\?.*)?$/i.test(last) && last !== location.pathname) {
        sessionStorage.setItem(RESUMED_KEY, '1');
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
