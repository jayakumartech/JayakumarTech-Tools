(() => {
  'use strict';

  const openBtn = document.getElementById('settings-btn');
  const backdrop = document.getElementById('settings-backdrop');
  const closeBtn = document.getElementById('settings-close');
  if (!openBtn || !backdrop) return;

  const isTa = () => (localStorage.getItem('jt-lang') || '') === 'ta' ||
    (document.documentElement.lang || '').toLowerCase().startsWith('ta');

  const notify = msg => {
    const old = document.getElementById('jk-pwa-toast');
    if (old) old.remove();
    const el = document.createElement('div');
    el.id = 'jk-pwa-toast';
    el.setAttribute('role', 'status');
    el.style.cssText = 'position:fixed;left:16px;right:16px;bottom:max(84px,calc(76px + env(safe-area-inset-bottom)));max-width:420px;margin:0 auto;z-index:2147483060;padding:12px 16px;border-radius:14px;background:rgba(15,23,42,.96);color:#f8fafc;border:1px solid rgba(255,107,53,.55);box-shadow:0 14px 36px rgba(0,0,0,.45);font:700 13.5px/1.3 system-ui,sans-serif;text-align:center';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .25s'; setTimeout(() => el.remove(), 260); }, 3000);
  };

  function syncUI() {
    const theme = localStorage.getItem('jt-theme') || 'dark';
    const lang = localStorage.getItem('jt-lang') || 'en';
    const view = localStorage.getItem('jk-tools-view') || 'grid';
    const resume = localStorage.getItem('jk-pref-resume') !== '0';

    backdrop.querySelectorAll('[data-set-theme]').forEach(b => b.classList.toggle('is-active', b.dataset.setTheme === theme));
    backdrop.querySelectorAll('[data-set-lang]').forEach(b => b.classList.toggle('is-active', b.dataset.setLang === lang));
    backdrop.querySelectorAll('[data-set-view]').forEach(b => b.classList.toggle('is-active', b.dataset.setView === view));

    const resumeCb = document.getElementById('set-resume-toggle');
    if (resumeCb) resumeCb.checked = resume;

    const verEl = document.getElementById('set-version-text');
    const footVer = document.getElementById('jk-app-version');
    if (verEl && footVer) verEl.textContent = footVer.textContent;

    const notifBtn = document.getElementById('set-notif-btn');
    if (notifBtn) {
      if (!('Notification' in window)) notifBtn.textContent = isTa() ? 'ஆதரவு இல்லை' : 'Unavailable';
      else if (Notification.permission === 'granted') notifBtn.textContent = isTa() ? '✅ இயக்கப்பட்டது' : '✅ Enabled';
      else if (Notification.permission === 'denied') notifBtn.textContent = isTa() ? 'தடுக்கப்பட்டது' : 'Blocked';
      else notifBtn.textContent = isTa() ? 'இயக்கு' : 'Enable';
    }
  }

  function openSettings() {
    syncUI();
    backdrop.hidden = false;
  }
  function closeSettings() {
    backdrop.hidden = true;
  }

  openBtn.addEventListener('click', openSettings);
  closeBtn?.addEventListener('click', closeSettings);
  backdrop.addEventListener('click', e => { if (e.target === backdrop) closeSettings(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !backdrop.hidden) closeSettings(); });

  // Theme selection
  backdrop.querySelectorAll('[data-set-theme]').forEach(b => b.addEventListener('click', () => {
    const t = b.dataset.setTheme;
    document.documentElement.dataset.theme = t;
    localStorage.setItem('jt-theme', t);
    localStorage.setItem('jk-tools-theme', t);
    const label = document.querySelector('.theme-label');
    if (label) label.textContent = t[0].toUpperCase() + t.slice(1);
    syncUI();
    notify(isTa() ? `தீம் மாற்றப்பட்டது: ${t}` : `Theme switched to ${t}`);
  }));

  // Language selection
  backdrop.querySelectorAll('[data-set-lang]').forEach(b => b.addEventListener('click', () => {
    const target = b.dataset.setLang;
    const cur = localStorage.getItem('jt-lang') || 'en';
    if (cur !== target) document.getElementById('lang')?.click();
    setTimeout(syncUI, 50);
  }));

  // View Mode selection
  backdrop.querySelectorAll('[data-set-view]').forEach(b => b.addEventListener('click', () => {
    const v = b.dataset.setView;
    const btn = document.querySelector(`[data-view-choice="${v}"]`);
    if (btn) btn.click();
    syncUI();
    notify(isTa() ? `வடிவமைப்பு: ${v === 'grid' ? 'கட்டம்' : 'பட்டியல்'}` : `Layout set to ${v}`);
  }));

  // Resume Last Tool preference
  document.getElementById('set-resume-toggle')?.addEventListener('change', e => {
    localStorage.setItem('jk-pref-resume', e.target.checked ? '1' : '0');
    notify(e.target.checked
      ? (isTa() ? 'கடைசி டூல் மீண்டும் திறத்தல்: ON' : 'Resume last tool: ON')
      : (isTa() ? 'கடைசி டூல் மீண்டும் திறத்தல்: OFF' : 'Resume last tool: OFF'));
  });

  // Notification permission
  document.getElementById('set-notif-btn')?.addEventListener('click', async () => {
    if (!('Notification' in window)) return;
    try {
      await Notification.requestPermission();
      syncUI();
    } catch {}
  });

  // Check for Updates inside Settings
  document.getElementById('set-check-update')?.addEventListener('click', async e => {
    const btn = e.currentTarget;
    const labelEl = btn.querySelector('span') || btn;
    btn.disabled = true;
    const prev = labelEl.textContent;
    labelEl.textContent = isTa() ? 'சரிபார்க்கிறது…' : 'Checking…';
    if (typeof window.JKUpdateCheck === 'function') await window.JKUpdateCheck(false);
    btn.disabled = false;
    labelEl.textContent = prev;
    syncUI();
  });

  // Clear Cache & Reload inside Settings
  document.getElementById('set-clear-cache')?.addEventListener('click', async () => {
    notify(isTa() ? 'Cache அழிக்கப்படுகிறது…' : 'Clearing cache & reloading…');
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map(r => r.unregister()));
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map(k => caches.delete(k)));
      }
      if (window.JKAndroid && typeof window.JKAndroid.reloadFresh === 'function') {
        window.JKAndroid.reloadFresh();
        return;
      }
    } catch {}
    const u = new URL(location.href);
    u.searchParams.set('_u', String(Date.now()));
    location.replace(u.toString());
  });

  // Clear Recent History & Favorites
  document.getElementById('set-clear-recent')?.addEventListener('click', () => {
    localStorage.removeItem('jk-tools-last-used');
    localStorage.removeItem('jk-tools-last-used-list');
    localStorage.removeItem('jk-last-route');
    notify(isTa() ? 'சமீபத்திய வரலாறு நீக்கப்பட்டது' : 'Recent history cleared');
    setTimeout(() => location.reload(), 600);
  });
  document.getElementById('set-clear-favs')?.addEventListener('click', () => {
    localStorage.removeItem('jk-tools-favorites');
    notify(isTa() ? 'பிடித்தவை பட்டியல் நீக்கப்பட்டது' : 'Favorites cleared');
    setTimeout(() => location.reload(), 600);
  });
})();
