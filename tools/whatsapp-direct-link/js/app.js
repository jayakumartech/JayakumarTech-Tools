(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  function update(){
    const cc = $('cc').value.replace(/\D/g,'') || '91';
    const num = $('num').value.replace(/\D/g,'');
    const msg = $('msg').value.trim();
    const url = 'https://wa.me/' + cc + num + (msg ? '?text=' + encodeURIComponent(msg) : '');
    $('linkOut').textContent = url;
    $('openWa').href = url;
  }
  ['cc','num','msg'].forEach(id => $(id).addEventListener('input', update));
  document.querySelectorAll('[data-msg]').forEach(b => b.addEventListener('click', () => { $('msg').value = b.dataset.msg; update(); }));
  $('copyBtn').addEventListener('click', () => window.JK?.copy ? window.JK.copy($('linkOut').textContent) : navigator.clipboard?.writeText($('linkOut').textContent));
  update();
})();
