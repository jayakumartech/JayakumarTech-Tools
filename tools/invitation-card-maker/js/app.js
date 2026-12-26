(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const themes = {
    royal: ['#450a0a','#7f1d1d','#fbbf24','#fef3c7'],
    emerald: ['#022c22','#065f46','#fcd34d','#ecfdf5'],
    midnight: ['#0f172a','#1e3a8a','#38bdf8','#f1f5f9'],
    rose: ['#4c0519','#9f1239','#fda4af','#fff1f2']
  };
  const presets = {
    wedding: ['Wedding Invitation','Karthik & Priya','Sunday, 14 Feb 2027 · 9:00 AM','Sri Lakshmi Mahal, Chennai','With the blessings of our families, we cordially invite you to grace the occasion.'],
    birthday: ['Birthday Celebration','Happy Birthday Aarav!','Saturday, 20 Mar 2027 · 6:00 PM','Palm Residency Hall, Madurai','Join us for cake, games, laughter and dinner as we celebrate this special day!'],
    opening: ['Grand Opening Invitation','JK Electronics & Mobiles','Monday, 10 May 2027 · 10:30 AM','123 Bazaar Street, Coimbatore','We warmly invite you to the grand opening of our new showroom. Special inaugural offers!']
  };
  function wrap(ctx, text, x, y, maxW, lineH){
    const words = String(text||'').split(/\s+/); let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); line = w; y += lineH; }
      else line = test;
    }
    if (line) ctx.fillText(line, x, y);
  }
  function draw(){
    const cv = $('invCanvas'), ctx = cv.getContext('2d');
    const [c1,c2,gold,light] = themes[$('iTheme').value] || themes.royal;
    const g = ctx.createLinearGradient(0,0,0,1200); g.addColorStop(0,c1); g.addColorStop(1,c2);
    ctx.fillStyle = g; ctx.fillRect(0,0,900,1200);
    ctx.strokeStyle = gold; ctx.lineWidth = 8; ctx.strokeRect(42,42,816,1116);
    ctx.lineWidth = 2; ctx.strokeRect(60,60,780,1080);
    ctx.textAlign = 'center';
    ctx.fillStyle = gold; ctx.font = 'bold 34px system-ui,sans-serif'; ctx.fillText('✦  ' + $('iHead').value.toUpperCase() + '  ✦', 450, 220);
    ctx.fillStyle = light; ctx.font = 'bold 64px Georgia,serif'; wrap(ctx, $('iMain').value, 450, 410, 700, 78);
    ctx.fillStyle = gold; ctx.fillRect(280, 520, 340, 3);
    ctx.fillStyle = light; ctx.font = '32px system-ui,sans-serif'; wrap(ctx, $('iMsg').value, 450, 620, 680, 48);
    ctx.fillStyle = gold; ctx.font = 'bold 34px system-ui,sans-serif'; wrap(ctx, $('iDate').value, 450, 860, 700, 48);
    ctx.fillStyle = light; ctx.font = '30px system-ui,sans-serif'; wrap(ctx, $('iVenue').value, 450, 960, 680, 44);
    ctx.fillStyle = gold; ctx.font = '24px system-ui,sans-serif'; ctx.fillText('You are warmly invited!', 450, 1085);
  }
  document.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => {
    const p = presets[b.dataset.preset]; if (!p) return;
    $('iHead').value = p[0]; $('iMain').value = p[1]; $('iDate').value = p[2]; $('iVenue').value = p[3]; $('iMsg').value = p[4];
    document.querySelectorAll('[data-preset]').forEach(x => x.classList.toggle('active', x === b));
    draw();
  }));
  ['iHead','iTheme','iMain','iDate','iVenue','iMsg'].forEach(id => $(id).addEventListener('input', draw));
  $('dlBtn').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = $('invCanvas').toDataURL('image/png');
    a.download = (($('iMain').value||'invitation').trim().replace(/[^a-z0-9-_]+/gi,'-')) + '-invite.png';
    a.click();
    window.JK?.toast?.('Invitation PNG downloaded');
  });
  $('shareBtn').addEventListener('click', () => {
    const txt = [$('iHead').value, $('iMain').value, $('iMsg').value, 'Date: '+$('iDate').value, 'Venue: '+$('iVenue').value].join('\n');
    window.JK?.copy ? window.JK.copy(txt) : navigator.clipboard?.writeText(txt);
  });
  draw();
})();
