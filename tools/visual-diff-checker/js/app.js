(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s||'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  function compare(){
    const ws = $('ignoreWs').checked;
    const norm = s => ws ? s.trim() : s;
    const a = $('tA').value.split(/\n/), b = $('tB').value.split(/\n/);
    const max = Math.max(a.length, b.length);
    let add = 0, del = 0, same = 0, html = '';
    for (let i = 0; i < max; i++) {
      const la = a[i], lb = b[i];
      if (la !== undefined && lb !== undefined && norm(la) === norm(lb)) {
        same++; html += `<div class="d-row d-same">  ${esc(lb)}</div>`;
      } else {
        if (la !== undefined) { del++; html += `<div class="d-row d-del">- ${esc(la)}</div>`; }
        if (lb !== undefined) { add++; html += `<div class="d-row d-add">+ ${esc(lb)}</div>`; }
      }
    }
    $('stats').innerHTML = `<span style="color:#86efac">+${add} added</span> · <span style="color:#fca5a5">-${del} removed</span> · <span style="opacity:.7">${same} unchanged</span>`;
    $('diffOut').innerHTML = html || '<div class="d-row d-same">Empty inputs</div>';
  }
  ['tA','tB','ignoreWs'].forEach(id => $(id).addEventListener('input', compare));
  compare();
})();
