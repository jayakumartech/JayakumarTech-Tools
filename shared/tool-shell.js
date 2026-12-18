(() => {
  'use strict';
  if (document.querySelector('.jt-global-header')) return;
  const oldHeader = document.querySelector('body > header, body header');
  const buttons = oldHeader ? [...oldHeader.querySelectorAll('button')] : [];
  const title = (document.title || 'Tool').split(/[|—–]/)[0].trim();
  const header = document.createElement('header');
  header.className = 'jt-global-header';
  header.innerHTML = '<a class="jt-home" href="../../index.html" aria-label="Back to JK Tools home"><span class="jt-mark">JK</span><span class="jt-brand-copy"><strong>JK Tools</strong><small>JAYAKUMARTECH TOOLS</small></span></a><span class="jt-page-name"></span><nav class="jt-header-actions" aria-label="Tool actions"></nav>';
  header.querySelector('.jt-page-name').textContent = title;
  const actions = header.querySelector('.jt-header-actions');
  buttons.forEach(button => { button.classList.add('jt-header-action'); actions.appendChild(button); });
  if (oldHeader) oldHeader.replaceWith(header);
  else document.body.prepend(header);

  if (!document.querySelector('link[href="../../shared/tool-shell.css"]')) {
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = '../../shared/tool-shell.css';
    document.head.appendChild(css);
  }
  const progress = document.createElement('div');
  progress.className = 'jt-nav-progress'; progress.setAttribute('aria-hidden','true');
  const spinner = document.createElement('div');
  spinner.className = 'jt-nav-spinner'; spinner.setAttribute('role','status'); spinner.setAttribute('aria-label','Loading');
  document.body.append(progress, spinner);
  document.body.classList.add('jt-page-ready');

  const themeButton = actions.querySelector('#theme, #themeBtn, [data-theme-toggle]') || actions.querySelector('button[id*="theme" i]');
  const themeKey = 'jt-theme';
  const themes = ['dark','light','grey'];
  function safeRead() { try { const t=localStorage.getItem(themeKey) || localStorage.getItem('jk-tools-theme'); return themes.includes(t) ? t : 'dark'; } catch { return 'dark'; } }
  function applyTheme(theme) {
    const t = themes.includes(theme) ? theme : 'dark';
    document.documentElement.dataset.theme = t;
    document.body.classList.remove('jt-dark','jt-light','jt-grey','dark','light');
    document.body.classList.add('jt-'+t);
    if (t === 'light') document.body.classList.add('light');
    if (t === 'dark') document.body.classList.add('dark');
    if (themeButton) {
      themeButton.textContent = t === 'light' ? '☀' : t === 'grey' ? '◐' : '☾';
      themeButton.setAttribute('aria-label','Theme: '+t+'. Change theme');
      themeButton.setAttribute('aria-pressed',String(t !== 'dark'));
    }
    try { localStorage.setItem(themeKey,t); localStorage.setItem('jk-tools-theme',t); } catch {}
  }
  applyTheme(safeRead());
  if (themeButton) themeButton.addEventListener('click', event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const current = safeRead();
    applyTheme(themes[(themes.indexOf(current)+1)%themes.length]);
  }, true);
  window.addEventListener('storage', event => { if (event.key === themeKey || event.key === 'jk-tools-theme') applyTheme(event.newValue); });

  let pendingTimer;
  function warmLink(anchor) {
    if (!anchor || anchor.origin !== location.origin || !/index\.html(?:$|[?#])/.test(anchor.pathname)) return;
    if (document.querySelector('link[rel="prefetch"][href="'+anchor.href+'"]')) return;
    const link = document.createElement('link'); link.rel = 'prefetch'; link.href = anchor.href; link.as = 'document'; document.head.appendChild(link);
  }
  document.addEventListener('pointerover', event => warmLink(event.target.closest('a[href]')), {passive:true});
  document.addEventListener('focusin', event => warmLink(event.target.closest('a[href]')));
  document.addEventListener('touchstart', event => warmLink(event.target.closest('a[href]')), {passive:true});
  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[href]');
    if (!anchor || anchor.target === '_blank' || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (anchor.origin !== location.origin || anchor.pathname === location.pathname) return;
    document.body.classList.add('jt-nav-pending');
    clearTimeout(pendingTimer);
    pendingTimer = setTimeout(() => document.body.classList.add('jt-nav-show-spinner'), 140);
  });
  window.addEventListener('pagehide', () => clearTimeout(pendingTimer));
  window.addEventListener('pageshow', () => { document.body.classList.remove('jt-nav-pending','jt-nav-show-spinner'); });
})();