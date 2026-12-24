(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  let ta = false;

  const toast = (m, t = 'info') => window.JK?.toast?.(m, t);
  const text = () => $('input').value;
  const set = s => { $('input').value = s; stats(); };

  function stats() {
    const s = text();
    const w = s.trim() ? s.trim().split(/\s+/u).length : 0;
    $('chars').textContent = s.length.toLocaleString('en-IN');
    $('words').textContent = w.toLocaleString('en-IN');
    $('sentences').textContent = (s.match(/[.!?]+(?=\s|$)/g) || []).length;
    $('reading').textContent = w ? Math.max(1, Math.ceil(w / 200)) + ' min' : '0 min';
  }

  $('input').addEventListener('input', stats);

  document.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', () => {
    let s = text();
    const a = b.dataset.action;
    if (a === 'upper') s = s.toLocaleUpperCase();
    if (a === 'lower') s = s.toLocaleLowerCase();
    if (a === 'title') s = s.toLocaleLowerCase().replace(/\b[\p{L}]/gu, c => c.toLocaleUpperCase());
    if (a === 'sentence') s = s.toLocaleLowerCase().replace(/(^|[.!?]\s+)([\p{L}])/gu, (_m, p, c) => p + c.toLocaleUpperCase());
    set(s);
    toast('Text transformed!', 'success');
  }));

  document.querySelectorAll('[data-clean]').forEach(b => b.addEventListener('click', () => {
    const raw = text();
    const lines = raw.split(/\r?\n/);
    const a = b.dataset.clean;
    if (a === 'spaces') set(raw.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n'));
    if (a === 'blank') set(lines.filter(x => x.trim()).join('\n'));
    if (a === 'trim') set(lines.map(x => x.trim()).join('\n'));
    if (a === 'duplicates') set([...new Set(lines)].join('\n'));
    if (a === 'sort') set([...lines].sort((x, y) => x.localeCompare(y, undefined, { sensitivity: 'base' })).join('\n'));
    if (a === 'reverse') set([...lines].reverse().join('\n'));
    if (a === 'number') set(lines.map((x, i) => `${i + 1}. ${x}`).join('\n'));
    toast('Cleanup applied!', 'success');
  }));

  $('clear').addEventListener('click', () => { set(''); toast('Cleared', 'info'); });

  $('copy').addEventListener('click', async () => {
    if (window.JK?.copy) {
      window.JK.copy(text(), 'Text copied!');
      return;
    }
    try {
      await navigator.clipboard.writeText(text());
      $('copy').textContent = 'Copied!';
      setTimeout(() => { $('copy').textContent = 'Copy text'; }, 1300);
    } catch {
      $('copy').textContent = 'Copy unavailable';
    }
  });

  $('download').addEventListener('click', () => {
    const a = document.createElement('a');
    const u = URL.createObjectURL(new Blob([text()], { type: 'text/plain;charset=utf-8' }));
    a.href = u;
    a.download = 'textmaster.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
    toast('Downloaded textmaster.txt', 'success');
  });

  $('replaceBtn').addEventListener('click', () => {
    const f = $('find').value;
    if (!f) {
      $('replaceInfo').textContent = 'Enter text to find.';
      toast('Enter text to find first.', 'warning');
      return;
    }
    const s = text();
    const esc = f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(esc, 'g' + ($('case').checked ? '' : 'i'));
    const n = (s.match(re) || []).length;
    set(s.replace(re, () => $('replace').value));
    $('replaceInfo').textContent = `${n} replacement(s) made.`;
    toast(`${n} replacement(s) made`, 'success');
  });

  $('compare').addEventListener('click', () => {
    const a = $('original').value;
    const b = $('changed').value;
    if (a === b) {
      $('compareResult').textContent = 'The texts are identical.';
    } else {
      const aw = a.trim() ? a.trim().split(/\s+/).length : 0;
      const bw = b.trim() ? b.trim().split(/\s+/).length : 0;
      $('compareResult').textContent = `Texts differ · Original: ${a.length} chars / ${aw} words · New: ${b.length} chars / ${bw} words · Diff: ${b.length - a.length} chars`;
    }
  });

  $('lang').addEventListener('click', () => {
    ta = !ta;
    $('lang').textContent = ta ? 'English' : 'தமிழ்';
    document.querySelector('.hero h1').textContent = ta ? 'TextMaster – உரை கருவிகள்' : 'TextMaster';
    document.querySelector('.hero p').textContent = ta
      ? 'உரையை சுத்தம் செய்து, வடிவமைத்து, ஒப்பிட்டு மாற்றுங்கள்.'
      : 'Clean, format, compare and transform text with fast browser-based tools.';
  });

  stats();
})();