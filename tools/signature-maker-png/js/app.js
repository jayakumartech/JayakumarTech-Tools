(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const cv = $('sigCanvas'), ctx = cv.getContext('2d');
  let mode = 'draw', drawing = false, lastX = 0, lastY = 0;

  function pos(e){
    const r = cv.getBoundingClientRect();
    const pt = e.touches ? e.touches[0] : e;
    return [(pt.clientX - r.left) * (cv.width / r.width), (pt.clientY - r.top) * (cv.height / r.height)];
  }
  function clear(){ ctx.clearRect(0, 0, cv.width, cv.height); if (mode === 'type') drawTyped(); }
  function drawTyped(){
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = $('inkColor').value;
    ctx.font = $('sigFont').value;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText($('sigText').value || 'Signature', cv.width / 2, cv.height / 2);
  }
  function start(e){ if (mode !== 'draw') return; e.preventDefault(); drawing = true; [lastX, lastY] = pos(e); }
  function move(e){
    if (!drawing || mode !== 'draw') return; e.preventDefault();
    const [x, y] = pos(e);
    ctx.strokeStyle = $('inkColor').value;
    ctx.lineWidth = Number($('penWidth').value) * 1.6;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(lastX, lastY); ctx.lineTo(x, y); ctx.stroke();
    [lastX, lastY] = [x, y];
  }
  function end(){ drawing = false; }

  cv.addEventListener('pointerdown', start);
  cv.addEventListener('pointermove', move);
  window.addEventListener('pointerup', end);
  document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    document.querySelectorAll('[data-mode]').forEach(x => x.classList.toggle('active', x === b));
    $('drawControls').hidden = mode !== 'draw';
    $('typeControls').hidden = mode !== 'type';
    clear();
  }));
  $('sigText').addEventListener('input', () => { if (mode === 'type') drawTyped(); });
  $('sigFont').addEventListener('change', () => { if (mode === 'type') drawTyped(); });
  $('inkColor').addEventListener('change', () => { if (mode === 'type') drawTyped(); });
  $('clearBtn').addEventListener('click', () => { ctx.clearRect(0, 0, cv.width, cv.height); if (mode === 'type') $('sigText').value = ''; });
  $('dlPng').addEventListener('click', () => {
    const a = document.createElement('a'); a.href = cv.toDataURL('image/png');
    a.download = (($('sigText').value||'signature').trim().replace(/[^a-z0-9-_]+/gi,'-')) + '-signature.png';
    a.click(); window.JK?.toast?.('Transparent PNG downloaded');
  });
  $('dlWhite').addEventListener('click', () => {
    const out = document.createElement('canvas'); out.width = cv.width; out.height = cv.height;
    const o = out.getContext('2d'); o.fillStyle = '#fff'; o.fillRect(0,0,out.width,out.height); o.drawImage(cv,0,0);
    const a = document.createElement('a'); a.href = out.toDataURL('image/jpeg', 0.95);
    a.download = (($('sigText').value||'signature').trim().replace(/[^a-z0-9-_]+/gi,'-')) + '-signature.jpg';
    a.click(); window.JK?.toast?.('White-BG JPG downloaded');
  });
})();
