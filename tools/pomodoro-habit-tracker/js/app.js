(() => {
  'use strict';
  const KEY = 'jk-habits-v1';
  const $ = id => document.getElementById(id);
  const esc = s => String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let total = 25*60, left = total, timer = null;
  function beep(){
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination); o.frequency.value = 880; g.gain.value = 0.15;
      o.start(); o.stop(ctx.currentTime + 0.5);
    } catch {}
  }
  function show(){
    $('timeOut').textContent = String(Math.floor(left/60)).padStart(2,'0') + ':' + String(left%60).padStart(2,'0');
  }
  document.querySelectorAll('[data-min]').forEach(b => b.addEventListener('click', () => {
    clearInterval(timer); timer = null; $('startBtn').textContent = 'Start';
    total = Number(b.dataset.min)*60; left = total; show();
    document.querySelectorAll('[data-min]').forEach(x => x.classList.toggle('active', x === b));
  }));
  $('startBtn').addEventListener('click', () => {
    if (timer) { clearInterval(timer); timer = null; $('startBtn').textContent = 'Start'; return; }
    $('startBtn').textContent = 'Pause';
    timer = setInterval(() => {
      left--; show();
      if (left <= 0) { clearInterval(timer); timer = null; $('startBtn').textContent = 'Start'; beep(); window.JK?.toast?.('Session complete!'); }
    }, 1000);
  });
  $('resetBtn').addEventListener('click', () => { clearInterval(timer); timer = null; $('startBtn').textContent = 'Start'; left = total; show(); });

  let habits = [];
  try { habits = JSON.parse(localStorage.getItem(KEY) || 'null') || [{name:'30 min Reading',done:false,streak:3},{name:'Morning Walk',done:true,streak:7}]; } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(habits)); } catch {} };
  function renderHab(){
    $('habList').innerHTML = habits.map((h,i) =>
      `<div class="hab-row"><label style="display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" data-i="${i}" ${h.done?'checked':''}><span style="${h.done?'text-decoration:line-through;opacity:.6':''}">${esc(h.name)}</span></label><span style="font-size:.82rem;opacity:.8">🔥 ${h.streak||0}d <button type="button" data-del="${i}" class="jk-btn jk-btn-secondary" style="padding:2px 7px;margin-left:6px">×</button></span></div>`
    ).join('');
    $('habList').querySelectorAll('input').forEach(cb => cb.addEventListener('change', () => {
      const i = Number(cb.dataset.i);
      habits[i].done = cb.checked;
      habits[i].streak = Math.max(0, (habits[i].streak||0) + (cb.checked ? 1 : -1));
      save(); renderHab();
    }));
    $('habList').querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => { habits.splice(Number(b.dataset.del), 1); save(); renderHab(); }));
  }
  $('addHab').addEventListener('click', () => {
    const n = $('habIn').value.trim(); if (!n) return;
    habits.push({ name: n, done: false, streak: 0 }); $('habIn').value = ''; save(); renderHab();
  });
  show(); renderHab();
})();
