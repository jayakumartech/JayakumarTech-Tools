(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let members = [
    { name: 'Arun', paid: 1800 },
    { name: 'Karthik', paid: 600 },
    { name: 'Priya', paid: 0 }
  ];
  let summaryText = '';

  function renderRows(){
    $('rows').innerHTML = members.map((m,i) =>
      `<div class="sb-row">
        <input data-i="${i}" data-k="name" value="${esc(m.name)}" placeholder="Name">
        <input data-i="${i}" data-k="paid" type="number" min="0" value="${m.paid}" placeholder="Paid ₹">
        <button class="jk-btn jk-btn-secondary" type="button" data-del="${i}" style="padding:8px">×</button>
      </div>`
    ).join('');
    $('rows').querySelectorAll('input').forEach(inp => inp.addEventListener('input', () => {
      const i = Number(inp.dataset.i), k = inp.dataset.k;
      members[i][k] = k === 'paid' ? Math.max(0, Number(inp.value)||0) : inp.value;
      calc();
    }));
    $('rows').querySelectorAll('[data-del]').forEach(btn => btn.addEventListener('click', () => {
      if (members.length <= 2) return window.JK?.toast?.('Keep at least 2 people');
      members.splice(Number(btn.dataset.del), 1);
      renderRows(); calc();
    }));
  }
  function calc(){
    const total = members.reduce((s,m)=>s+Number(m.paid||0), 0);
    const share = members.length ? total / members.length : 0;
    $('totalOut').textContent = '₹' + Math.round(total).toLocaleString('en-IN');
    $('shareOut').textContent = '₹' + Math.round(share).toLocaleString('en-IN');
    $('countOut').textContent = members.length;
    const bal = members.map(m => ({ name: m.name || 'Person', b: Number(m.paid||0) - share }));
    const debt = bal.filter(x => x.b < -0.5).map(x => ({ name: x.name, a: -x.b }));
    const cred = bal.filter(x => x.b > 0.5).map(x => ({ name: x.name, a: x.b }));
    const lines = [];
    let i = 0, j = 0;
    while (i < debt.length && j < cred.length) {
      const amt = Math.min(debt[i].a, cred[j].a);
      lines.push(`${debt[i].name} → ${cred[j].name}: ₹${Math.round(amt).toLocaleString('en-IN')}`);
      debt[i].a -= amt; cred[j].a -= amt;
      if (debt[i].a < 0.5) i++;
      if (cred[j].a < 0.5) j++;
    }
    $('settleOut').innerHTML = lines.length
      ? lines.map(l => `<div class="sb-item">${esc(l)}</div>`).join('')
      : '<div class="sb-item">All settled! Everyone paid equally.</div>';
    summaryText = `Split Bill Summary\nTotal: ₹${Math.round(total)} | Each: ₹${Math.round(share)}\n` + (lines.length ? lines.join('\n') : 'All settled!');
  }
  $('addBtn').addEventListener('click', () => { members.push({ name: 'Friend ' + (members.length+1), paid: 0 }); renderRows(); calc(); });
  $('copyBtn').addEventListener('click', () => window.JK?.copy ? window.JK.copy(summaryText) : navigator.clipboard?.writeText(summaryText));
  renderRows(); calc();
})();
