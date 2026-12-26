(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const grads = {
    sunset: ['#be123c','#f97316'],
    ocean: ['#0f172a','#0284c7'],
    emerald: ['#022c22','#10b981'],
    royal: ['#3b0764','#7c3aed']
  };
  let bgImg = null, w = 1080, h = 1080;

  function draw(){
    const cv = $('postCanvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d');
    if (bgImg) {
      const scale = Math.max(w / bgImg.width, h / bgImg.height);
      const nw = bgImg.width * scale, nh = bgImg.height * scale;
      ctx.drawImage(bgImg, (w-nw)/2, (h-nh)/2, nw, nh);
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0,0,w,h);
    } else {
      const [c1, c2] = grads[$('pBg').value] || grads.sunset;
      const g = ctx.createLinearGradient(0,0,w,h); g.addColorStop(0,c1); g.addColorStop(1,c2);
      ctx.fillStyle = g; ctx.fillRect(0,0,w,h);
    }
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 4; ctx.strokeRect(48,48,w-96,h-96);
    const fs = Number($('pSize').value);
    ctx.fillStyle = $('pColor').value; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 ' + fs + 'px system-ui,sans-serif';
    const lines = $('pText').value.split(/\n/);
    const lh = fs * 1.25;
    let y = h/2 - ((lines.length-1)*lh)/2;
    lines.forEach(l => { ctx.fillText(l, w/2, y, w - 160); y += lh; });
    ctx.font = '600 ' + Math.round(fs*0.42) + 'px system-ui,sans-serif';
    ctx.globalAlpha = 0.9;
    ctx.fillText($('pSub').value, w/2, h - 105, w - 160);
    ctx.globalAlpha = 1;
  }
  document.querySelectorAll('[data-size]').forEach(b => b.addEventListener('click', () => {
    [w, h] = b.dataset.size.split('x').map(Number);
    document.querySelectorAll('[data-size]').forEach(x => x.classList.toggle('active', x === b));
    draw();
  }));
  ['pText','pSub','pBg','pColor','pSize'].forEach(id => $(id).addEventListener('input', draw));
  $('pImg').addEventListener('change', e => {
    const f = e.target.files?.[0]; if (!f) return;
    const img = new Image(); img.onload = () => { bgImg = img; draw(); };
    img.src = URL.createObjectURL(f);
  });
  $('clearImg').addEventListener('click', () => { bgImg = null; $('pImg').value = ''; draw(); });
  $('dlBtn').addEventListener('click', () => {
    const a = document.createElement('a'); a.href = $('postCanvas').toDataURL('image/png');
    a.download = 'social-post-' + w + 'x' + h + '.png';
    a.click(); window.JK?.toast?.('Post PNG downloaded');
  });
  draw();
})();
