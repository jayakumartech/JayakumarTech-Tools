(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let swRunning = false, swStart = 0, swElapsed = 0, swTick = null, laps = [];
  const fmtSw = ms => {
    const cs = Math.floor(ms/10)%100, s = Math.floor(ms/1000)%60, m = Math.floor(ms/60000);
    return String(m).padStart(2,'0') + ':' + String(s).padStart(2,'0') + '.' + String(cs).padStart(2,'0');
  };
  $('swStart').addEventListener('click', () => {
    if (swRunning) { clearInterval(swTick); swRunning = false; swElapsed += Date.now() - swStart; $('swStart').textContent = 'Start'; }
    else { swRunning = true; swStart = Date.now(); $('swStart').textContent = 'Pause'; swTick = setInterval(() => $('swOut').textContent = fmtSw(swElapsed + (Date.now()-swStart)), 40); }
  });
  $('swLap').addEventListener('click', () => {
    const now = swRunning ? swElapsed + (Date.now()-swStart) : swElapsed;
    if (!now) return;
    laps.unshift(fmtSw(now));
    $('laps').innerHTML = laps.map((l,i)=>`<div class="lap-item"><span>Lap ${laps.length-i}</span><b>${l}</b></div>`).join('');
  });
  $('swReset').addEventListener('click', () => { clearInterval(swTick); swRunning = false; swElapsed = 0; laps = []; $('swStart').textContent = 'Start'; $('swOut').textContent = '00:00.00'; $('laps').innerHTML = ''; });

  let timers = [];
  function beep(){
    try { const c = new (window.AudioContext||window.webkitAudioContext)(), o = c.createOscillator(); o.connect(c.destination); o.frequency.value = 660; o.start(); o.stop(c.currentTime+0.4); } catch {}
  }
  function renderTm(){
    $('tmList').innerHTML = timers.map((t,i) => {
      const s = Math.max(0, t.left);
      const txt = String(Math.floor(s/60)).padStart(2,'0') + ':' + String(s%60).padStart(2,'0');
      return `<div class="lap-item" style="align-items:center"><span>${esc(t.label)}</span><b>${txt}</b><button class="jk-btn jk-btn-secondary" type="button" data-del="${i}" style="padding:2px 8px">×</button></div>`;
    }).join('');
    $('tmList').querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => { timers.splice(Number(b.dataset.del), 1); renderTm(); }));
  }
  setInterval(() => {
    let changed = false;
    timers.forEach(t => { if (t.left > 0) { t.left--; changed = true; if (t.left === 0) { beep(); window.JK?.toast?.(t.label + ' timer finished!'); } } });
    if (changed) renderTm();
  }, 1000);
  $('addTm').addEventListener('click', () => {
    const label = $('tmLabel').value.trim() || 'Timer ' + (timers.length+1);
    const left = Math.max(1, Number($('tmMins').value)||1) * 60;
    timers.push({ label, left }); $('tmLabel').value = ''; renderTm();
  });
})();
