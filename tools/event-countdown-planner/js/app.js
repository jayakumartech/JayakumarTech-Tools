(() => {
  'use strict';
  const KEY = 'jk-event-countdowns-v1';
  const $ = id => document.getElementById(id);
  const esc = s => String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let events = [];
  try { events = JSON.parse(localStorage.getItem(KEY) || 'null') || []; } catch {}
  if (!events.length) {
    events = [
      { name: 'New Year 2027', date: '2027-01-01' },
      { name: 'Pongal Festival', date: '2027-01-14' }
    ];
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(events)); } catch {} };
  function render(){
    const now = new Date(); now.setHours(0,0,0,0);
    events.sort((a,b) => a.date.localeCompare(b.date));
    $('evList').innerHTML = events.length ? events.map((ev,i) => {
      const target = new Date(ev.date + 'T00:00:00');
      const diff = Math.round((target - now) / 86400000);
      const label = diff === 0 ? 'Today!' : diff > 0 ? diff + ' days left' : Math.abs(diff) + ' days ago';
      return `<article class="ev-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <strong>${esc(ev.name)}</strong>
          <button class="jk-btn jk-btn-secondary" type="button" data-del="${i}" style="padding:4px 9px">×</button>
        </div>
        <div class="ev-days">${label}</div>
        <small style="opacity:.75">${esc(ev.date)}</small>
      </article>`;
    }).join('') : '<p class="jk-note">No events saved yet. Add one above!</p>';
    $('evList').querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      events.splice(Number(b.dataset.del), 1); save(); render();
    }));
  }
  $('evDate').value = new Date(Date.now() + 7*86400000).toISOString().slice(0,10);
  $('addBtn').addEventListener('click', () => {
    const name = $('evName').value.trim(), date = $('evDate').value;
    if (!name || !date) return window.JK?.toast?.('Enter event name & date');
    events.push({ name, date }); $('evName').value = ''; save(); render();
    window.JK?.toast?.('Countdown added');
  });
  render();
})();
