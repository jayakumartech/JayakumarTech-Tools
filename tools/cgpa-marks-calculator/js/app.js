(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  function calc(){
    const c = Math.max(0, Math.min(10, Number($('cgpa').value)||0));
    const f = Number($('formula').value)||10;
    $('pctOut').textContent = (c * f).toFixed(2) + '%';
    const m = Number($('maths').value)||0, p = Number($('phy').value)||0, ch = Number($('chem').value)||0, b = Number($('bio').value)||0;
    $('enggOut').textContent = (m + p/2 + ch/2).toFixed(2);
    $('medOut').textContent = (b + p/2 + ch/2).toFixed(2);
  }
  ['formula','cgpa','maths','phy','chem','bio'].forEach(id => $(id).addEventListener('input', calc));
  calc();
})();
