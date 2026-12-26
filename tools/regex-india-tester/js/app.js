(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s||'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const presets = {
    pan: '\b[A-Z]{5}[0-9]{4}[A-Z]\b',
    gst: '\b[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b',
    ifsc: '\b[A-Z]{4}0[A-Z0-9]{6}\b',
    pin: '\b[1-9][0-9]{5}\b',
    mob: '\b[6-9][0-9]{9}\b',
    upi: '[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}'
  };
  function test(){
    const pat = $('pat').value, flags = $('flags').value.includes('g') ? $('flags').value : $('flags').value + 'g';
    const text = $('txt').value;
    try {
      const re = new RegExp(pat, flags);
      const matches = [...text.matchAll(re)];
      $('rxCount').textContent = matches.length + ' match(es) found.';
      let out = '', last = 0;
      for (const m of matches) {
        out += esc(text.slice(last, m.index)) + '<mark>' + esc(m[0]) + '</mark>';
        last = m.index + m[0].length;
        if (m[0].length === 0) break;
      }
      out += esc(text.slice(last));
      $('rxOut').innerHTML = out;
    } catch (e) {
      $('rxCount').textContent = 'Invalid regex: ' + e.message;
      $('rxOut').textContent = text;
    }
  }
  document.querySelectorAll('[data-rx]').forEach(b => b.addEventListener('click', () => {
    $('pat').value = presets[b.dataset.rx];
    document.querySelectorAll('[data-rx]').forEach(x => x.classList.toggle('active', x === b));
    test();
  }));
  ['pat','flags','txt'].forEach(id => $(id).addEventListener('input', test));
  test();
})();
