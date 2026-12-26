(() => {
  'use strict';
  const KEY = 'jk-resume-biodata-v1';
  const $ = id => document.getElementById(id);
  const fields = ['fName','fTitle','fPhone','fEmail','fLoc','fColor','fSum','fExp','fEdu','fSkills'];
  let tpl = 'modern', photoData = '';

  function esc(s){ return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function save(){
    const data = { tpl, photoData };
    fields.forEach(id => data[id] = $(id).value);
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {}
  }
  function load(){
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!d) return;
      tpl = d.tpl || 'modern';
      photoData = d.photoData || '';
      fields.forEach(id => { if (typeof d[id] === 'string') $(id).value = d[id]; });
      document.querySelectorAll('[data-tpl]').forEach(b => b.classList.toggle('active', b.dataset.tpl === tpl));
    } catch {}
  }
  function render(){
    const p = $('preview');
    p.className = 'cv-sheet tpl-' + tpl;
    p.style.setProperty('--cv-accent', $('fColor').value || '#0284c7');
    const expLines = $('fExp').value.split(/\n+/).map(s=>s.trim()).filter(Boolean);
    const eduLines = $('fEdu').value.split(/\n+/).map(s=>s.trim()).filter(Boolean);
    const skills = $('fSkills').value.split(',').map(s=>s.trim()).filter(Boolean);
    const expTitle = tpl === 'biodata' ? 'Details / Family Info' : 'Experience';
    const skillsTitle = tpl === 'biodata' ? 'Interests & Languages' : 'Skills';
    p.innerHTML =
      '<div class="cv-head">' +
        (photoData ? '<img class="cv-photo" src="'+photoData+'" alt="Photo">' : '') +
        '<div><h3>'+esc($('fName').value || 'Your Name')+'</h3>' +
        '<p>'+esc($('fTitle').value)+'</p>' +
        '<p>'+[ $('fPhone').value, $('fEmail').value, $('fLoc').value ].filter(Boolean).map(esc).join(' · ')+'</p></div>' +
      '</div>' +
      ($('fSum').value.trim() ? '<div class="cv-sec"><h4>'+(tpl==='biodata'?'About':'Profile Summary')+'</h4><p>'+esc($('fSum').value)+'</p></div>' : '') +
      (expLines.length ? '<div class="cv-sec"><h4>'+expTitle+'</h4><ul>'+expLines.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>' : '') +
      (eduLines.length ? '<div class="cv-sec"><h4>Education</h4><ul>'+eduLines.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>' : '') +
      (skills.length ? '<div class="cv-sec"><h4>'+skillsTitle+'</h4><div class="cv-skills">'+skills.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div></div>' : '');
    save();
  }
  fields.forEach(id => $(id).addEventListener('input', render));
  document.querySelectorAll('[data-tpl]').forEach(btn => btn.addEventListener('click', () => {
    tpl = btn.dataset.tpl;
    document.querySelectorAll('[data-tpl]').forEach(b => b.classList.toggle('active', b === btn));
    render();
  }));
  $('fPhoto').addEventListener('change', e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = () => { photoData = String(r.result || ''); render(); window.JK?.toast?.('Photo added'); };
    r.readAsDataURL(file);
  });
  $('printBtn').addEventListener('click', () => window.print());
  $('resetBtn').addEventListener('click', () => {
    try { localStorage.removeItem(KEY); } catch {}
    photoData = '';
    $('fPhoto').value = '';
    $('fName').value = 'Arun Kumar';
    $('fTitle').value = 'Frontend Developer';
    render();
    window.JK?.toast?.('Saved resume cleared');
  });
  load();
  render();
})();
