(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s||'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  let rows = [];
  function parseCsv(text){
    return text.trim().split(/\r?\n/).filter(Boolean).map(line => line.split(',').map(c => c.trim().replace(/^"|"$/g,'')));
  }
  function render(){
    rows = parseCsv($('csvIn').value);
    if (!rows.length) { $('tblWrap').innerHTML = ''; return; }
    const q = $('filterIn').value.trim().toLowerCase();
    const head = rows[0], body = rows.slice(1).filter(r => !q || r.some(c => c.toLowerCase().includes(q)));
    $('tblWrap').innerHTML = '<table class="csv-tbl"><thead><tr>' + head.map(h=>'<th>'+esc(h)+'</th>').join('') + '</tr></thead><tbody>' +
      body.map(r => '<tr>' + head.map((_,i)=>'<td>'+esc(r[i]||'')+'</td>').join('') + '</tr>').join('') + '</tbody></table>';
  }
  $('csvFile').addEventListener('change', e => {
    const f = e.target.files?.[0]; if (!f) return;
    f.text().then(t => { $('csvIn').value = t; render(); });
  });
  $('csvIn').addEventListener('input', render);
  $('filterIn').addEventListener('input', render);
  $('toJson').addEventListener('click', () => {
    if (rows.length < 2) return;
    const h = rows[0];
    const data = rows.slice(1).map(r => Object.fromEntries(h.map((k,i)=>[k, r[i]||''])));
    const s = JSON.stringify(data, null, 2);
    window.JK?.copy ? window.JK.copy(s) : navigator.clipboard?.writeText(s);
  });
  $('toMd').addEventListener('click', () => {
    if (!rows.length) return;
    const h = rows[0];
    const md = ['| ' + h.join(' | ') + ' |', '| ' + h.map(()=>'---').join(' | ') + ' |', ...rows.slice(1).map(r => '| ' + h.map((_,i)=>r[i]||'').join(' | ') + ' |')].join('\n');
    window.JK?.copy ? window.JK.copy(md) : navigator.clipboard?.writeText(md);
  });
  render();
})();
