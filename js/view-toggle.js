(() => {
  'use strict';
  const grid = document.getElementById('grid');
  const count = document.querySelector('.tool-count');
  if (!grid || !count) return;
  const group = document.createElement('div');
  group.className = 'view-switch';
  group.setAttribute('role','group');
  group.setAttribute('aria-label','Tool layout');
  group.innerHTML = '<button type="button" data-view-choice="grid" aria-pressed="true" title="Grid view">▦ <span>Grid</span></button><button type="button" data-view-choice="list" aria-pressed="false" title="List view">☷ <span>List</span></button>';
  count.after(group);
  const grids = [grid, document.getElementById('last-used'), document.getElementById('favorites-grid')].filter(Boolean);
  let mode = 'grid';
  try { mode = localStorage.getItem('jk-tools-view') === 'list' ? 'list' : 'grid'; } catch {}
  function apply(next) {
    mode = next === 'list' ? 'list' : 'grid';
    grids.forEach(node => node.classList.toggle('is-list', mode === 'list'));
    group.querySelectorAll('button').forEach(button => {
      const active = button.dataset.viewChoice === mode;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    try { localStorage.setItem('jk-tools-view', mode); } catch {}
  }
  group.addEventListener('click', event => {
    const button = event.target.closest('[data-view-choice]');
    if (button) apply(button.dataset.viewChoice);
  });
  apply(mode);
})();