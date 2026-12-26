(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const presets = { petrol: [18,101,'L'], diesel: [22,93,'L'], cng: [28,88,'kg'], ev: [7.5,8,'kWh'] };
  let unit = 'L';
  const fmt = n => '₹' + Math.round(n).toLocaleString('en-IN');

  function calc(){
    const mult = Number($('tripType').value) || 1;
    const d = Math.max(0, Number($('dist').value)||0) * mult;
    const m = Math.max(0.1, Number($('mil').value)||1);
    const p = Math.max(0, Number($('price').value)||0);
    const toll = Math.max(0, Number($('toll').value)||0) * mult;
    const ppl = Math.max(1, Number($('people').value)||1);
    const needed = d / m;
    const fuelCost = needed * p;
    const total = fuelCost + toll;
    $('totalOut').textContent = fmt(total);
    $('splitOut').textContent = fmt(total / ppl);
    $('unitsOut').textContent = needed.toFixed(1) + ' ' + unit;
    $('fuelOut').textContent = fmt(fuelCost);
    $('kmOut').textContent = d > 0 ? '₹' + (total / d).toFixed(2) : '₹0';
  }
  document.querySelectorAll('[data-fuel]').forEach(b => b.addEventListener('click', () => {
    const [m, p, u] = presets[b.dataset.fuel];
    $('mil').value = m; $('price').value = p; unit = u;
    document.querySelectorAll('[data-fuel]').forEach(x => x.classList.toggle('active', x === b));
    calc();
  }));
  ['dist','mil','price','toll','people','tripType'].forEach(id => $(id).addEventListener('input', calc));
  $('copyBtn').addEventListener('click', () => {
    const t = `Trip Cost: ${$('totalOut').textContent} | Per person: ${$('splitOut').textContent} | Fuel: ${$('unitsOut').textContent}`;
    window.JK?.copy ? window.JK.copy(t) : navigator.clipboard?.writeText(t);
  });
  calc();
})();
