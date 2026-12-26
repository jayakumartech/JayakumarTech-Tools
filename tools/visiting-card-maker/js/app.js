(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let cardTheme = 'vc-dark', logoUrl = '';

  function buildFrontHtml(){
    const acc = $('cAcc').value;
    return '<div class="vc-top"><div><h3 style="color:'+acc+'">'+esc($('cBiz').value)+'</h3><p>'+esc($('cTag').value)+'</p></div>'+
      (logoUrl ? '<img class="vc-logo" src="'+logoUrl+'" alt="Logo">' : '')+'</div>'+
      '<div><strong>'+esc($('cName').value)+'</strong><p>'+esc($('cRole').value)+'</p>'+
      '<p>'+esc($('cPhone').value)+' · '+esc($('cEmail').value)+'</p>'+
      '<p>'+esc($('cAddr').value)+'</p></div>';
  }
  function buildBackHtml(){
    const acc = $('cAcc').value;
    return (logoUrl ? '<img class="vc-logo" style="width:56px;height:56px;margin-bottom:8px" src="'+logoUrl+'" alt="Logo">' : '')+
      '<h3 style="color:'+acc+'">'+esc($('cBiz').value)+'</h3><p>'+esc($('cTag').value)+'</p><p style="margin-top:8px;font-weight:700">'+esc($('cWeb').value)+'</p>';
  }
  function render(){
    const fp = $('frontPreview'), bp = $('backPreview'), pa = $('printArea');
    fp.className = 'vc-card ' + cardTheme;
    bp.className = 'vc-card ' + cardTheme + ' vc-back';
    const fHtml = buildFrontHtml();
    fp.innerHTML = fHtml;
    bp.innerHTML = buildBackHtml();
    pa.innerHTML = Array.from({length:10}).map(()=>'<div class="vc-card '+cardTheme+'">'+fHtml+'</div>').join('');
  }
  document.querySelectorAll('[data-theme-card]').forEach(b => b.addEventListener('click', () => {
    cardTheme = b.dataset.themeCard;
    document.querySelectorAll('[data-theme-card]').forEach(x => x.classList.toggle('active', x === b));
    render();
  }));
  ['cName','cRole','cBiz','cTag','cPhone','cEmail','cWeb','cAddr','cAcc'].forEach(id => $(id).addEventListener('input', render));
  $('cLogo').addEventListener('change', e => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { logoUrl = String(r.result||''); render(); };
    r.readAsDataURL(f);
  });
  $('printSheet').addEventListener('click', () => window.print());
  $('dlPng').addEventListener('click', () => {
    const cv = document.createElement('canvas'); cv.width = 1050; cv.height = 600;
    const ctx = cv.getContext('2d');
    const bg = cardTheme === 'vc-light' ? '#f8fafc' : cardTheme === 'vc-emerald' ? '#065f46' : '#0f172a';
    const fg = cardTheme === 'vc-light' ? '#0f172a' : '#f8fafc';
    ctx.fillStyle = bg; ctx.fillRect(0,0,1050,600);
    ctx.fillStyle = $('cAcc').value; ctx.fillRect(0,0,18,600);
    ctx.font = 'bold 54px system-ui,sans-serif'; ctx.fillText($('cBiz').value, 64, 115);
    ctx.fillStyle = fg; ctx.font = '28px system-ui,sans-serif'; ctx.fillText($('cTag').value, 64, 165);
    ctx.font = 'bold 42px system-ui,sans-serif'; ctx.fillText($('cName').value, 64, 340);
    ctx.font = '28px system-ui,sans-serif'; ctx.fillText($('cRole').value, 64, 390);
    ctx.fillText($('cPhone').value + '  |  ' + $('cEmail').value, 64, 465);
    ctx.fillText($('cAddr').value, 64, 515);
    const a = document.createElement('a');
    a.href = cv.toDataURL('image/png');
    a.download = (($('cBiz').value || 'visiting-card').trim().replace(/[^a-z0-9-_]+/gi,'-')) + '-card.png';
    a.click();
    window.JK?.toast?.('Front card PNG downloaded');
  });
  render();
})();
