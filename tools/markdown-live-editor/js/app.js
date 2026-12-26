(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s||'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  function parse(md){
    let h = esc(md);
    h = h.replace(/```([\s\S]*?)```/g, (_,c) => '<pre><code>' + c.trim() + '</code></pre>');
    h = h.replace(/^### (.+)$/gm, '<h3>$1</h3>').replace(/^## (.+)$/gm, '<h2>$1</h2>').replace(/^# (.+)$/gm, '<h1>$1</h1>');
    h = h.replace(/^&gt; (.+)$/gm, '<blockquote>$1</blockquote>');
    h = h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
    h = h.replace(/`([^`]+)`/g, '<code>$1</code>');
    h = h.replace(/^- (.+)$/gm, '<li>$1</li>');
    h = h.replace(/(<li>.*<\/li>\n?)+/g, m => '<ul>' + m + '</ul>');
    h = h.replace(/\n{2,}/g, '<br><br>');
    return h;
  }
  function render(){
    const v = $('mdIn').value;
    $('mdOut').innerHTML = parse(v);
    const words = v.trim() ? v.trim().split(/\s+/).length : 0;
    $('wc').textContent = words + ' words · ' + v.length + ' chars';
  }
  document.querySelectorAll('[data-ins]').forEach(b => b.addEventListener('click', () => {
    const el = $('mdIn'); const s = el.selectionStart;
    el.value = el.value.slice(0, s) + b.dataset.ins + el.value.slice(el.selectionEnd);
    el.focus(); render();
  }));
  $('mdIn').addEventListener('input', render);
  $('dlMd').addEventListener('click', () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([$('mdIn').value], {type:'text/markdown'})); a.download = 'document.md'; a.click();
  });
  $('dlHtml').addEventListener('click', () => {
    const html = '<!doctype html><html><meta charset="utf-8"><body style="font-family:system-ui;max-width:780px;margin:32px auto;line-height:1.6">' + $('mdOut').innerHTML + '</body></html>';
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], {type:'text/html'})); a.download = 'document.html'; a.click();
  });
  $('printBtn').addEventListener('click', () => window.print());
  render();
})();
