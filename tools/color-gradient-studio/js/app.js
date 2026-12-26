(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const hexToRgb = h => {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const lum = ([r,g,b]) => {
    const a = [r,g,b].map(v => { v /= 255; return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); });
    return 0.2126*a[0] + 0.7152*a[1] + 0.0722*a[2];
  };
  function update(){
    const c1 = $('c1').value, c2 = $('c2').value, t = $('gType').value, ang = $('ang').value;
    $('angLbl').textContent = ang + '°';
    const css = t === 'linear' ? `linear-gradient(${ang}deg, ${c1}, ${c2})` : `radial-gradient(circle, ${c1}, ${c2})`;
    $('gradPreview').style.background = css;
    $('cssOut').textContent = `background: ${css};`;
    const fg = hexToRgb($('fg').value), bg = hexToRgb($('bg').value);
    const l1 = lum(fg), l2 = lum(bg);
    const ratio = (Math.max(l1,l2) + 0.05) / (Math.min(l1,l2) + 0.05);
    $('conSample').style.color = $('fg').value;
    $('conSample').style.background = $('bg').value;
    $('ratioOut').textContent = ratio.toFixed(2) + ':1';
    $('wcagOut').textContent = ratio >= 7 ? 'AAA Pass' : ratio >= 4.5 ? 'AA Pass' : ratio >= 3 ? 'AA Large' : 'Fail';
    $('rgbOut').textContent = `rgb(${fg.join(',')})`;
    $('hexOut').textContent = $('bg').value.toUpperCase();
  }
  ['c1','c2','gType','ang','fg','bg'].forEach(id => $(id).addEventListener('input', update));
  $('copyCss').addEventListener('click', () => window.JK?.copy ? window.JK.copy($('cssOut').textContent) : navigator.clipboard?.writeText($('cssOut').textContent));
  update();
})();
