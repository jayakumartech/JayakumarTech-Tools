(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const cats = {
    popular: ['★','☆','✓','✔','✗','♥','♡','♦','♣','♠','♪','♫','☀','☁','⚡','❄','🔥','✨','🎉','💯','📞','📍','📧','⏰'],
    arrows: ['→','←','↑','↓','↔','↕','↗','↘','↙','↖','⇒','⇐','⇑','⇓','⇔','➜','➤','▸','◂','▲','▼','▶','◀'],
    currency: ['₹','$','€','£','¥','%','‰','±','×','÷','≈','≠','≤','≥','∞','√','π','∑','∆','Ω','°','²','³','½','¼','¾'],
    tamil: ['ௐ','卐','ஸ்ரீ','௳','௴','௵','௶','௷','௸','௹','௺','🪔','🙏','🌺','🪷','🔱','🔔','📿','🎊','🕉']
  };
  const shift = (txt, A, a) => [...txt].map(c => {
    const k = c.charCodeAt(0);
    if (k >= 65 && k <= 90) return String.fromCodePoint(A + (k - 65));
    if (k >= 97 && k <= 122) return String.fromCodePoint(a + (k - 97));
    return c;
  }).join('');
  const esc = s => String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function renderFancy(){
    const t = $('fancyIn').value || 'JK Tools';
    const styles = [
      ['Bold', shift(t, 0x1D400, 0x1D41A)],
      ['Italic', shift(t, 0x1D434, 0x1D44E)],
      ['Bold Italic', shift(t, 0x1D468, 0x1D482)],
      ['Script', shift(t, 0x1D49C, 0x1D4B6)],
      ['Monospace', shift(t, 0x1D670, 0x1D68A)]
    ];
    $('fancyOut').innerHTML = styles.map(([name, val]) =>
      `<div class="fancy-row"><div><small style="opacity:.65">${name}</small><div style="font-size:1.05rem">${esc(val)}</div></div><button class="jk-btn jk-btn-secondary" type="button" data-copy="${esc(val)}">Copy</button></div>`
    ).join('');
    $('fancyOut').querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => {
      window.JK?.copy ? window.JK.copy(b.dataset.copy) : navigator.clipboard?.writeText(b.dataset.copy);
    }));
  }
  function renderSyms(cat){
    $('symGrid').innerHTML = (cats[cat] || cats.popular).map(s => `<button type="button" class="sym-btn" title="Copy ${s}">${s}</button>`).join('');
    $('symGrid').querySelectorAll('.sym-btn').forEach(b => b.addEventListener('click', () => {
      window.JK?.copy ? window.JK.copy(b.textContent) : navigator.clipboard?.writeText(b.textContent);
    }));
  }
  document.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-cat]').forEach(x => x.classList.toggle('active', x === b));
    renderSyms(b.dataset.cat);
  }));
  $('fancyIn').addEventListener('input', renderFancy);
  renderFancy(); renderSyms('popular');
})();
