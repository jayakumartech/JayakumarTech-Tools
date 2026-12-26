(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const inr = n => '₹' + new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  let lang = 'en';

  function calcGst() {
    const a = Math.max(0, Number($('gAmt').value) || 0);
    const r = Math.max(0, Number($('gRate').value) || 0);
    let base = a, tax = 0, tot = a;
    if ($('gMode').value === 'add') {
      tax = a * r / 100;
      tot = a + tax;
    } else {
      base = a / (1 + r / 100);
      tax = a - base;
      tot = a;
    }
    $('gBase').textContent = inr(base);
    $('gTax').textContent = `${inr(tax)} (${inr(tax / 2)}×2)`;
    $('gTot').textContent = inr(tot);
  }

  function calcDisc() {
    const p = Math.max(0, Number($('dPrice').value) || 0);
    const pct = Math.max(0, Math.min(100, Number($('dPct').value) || 0));
    const save = p * pct / 100;
    $('dOrig').textContent = inr(p);
    $('dSave').textContent = `${inr(save)} (${pct}%)`;
    $('dFinal').textContent = inr(p - save);
  }

  function calcMargin() {
    const c = Math.max(0, Number($('mCost').value) || 0);
    const s = Math.max(0, Number($('mSell').value) || 0);
    const prof = s - c;
    const margin = s ? (prof / s) * 100 : 0;
    const markup = c ? (prof / c) * 100 : 0;
    $('mProfit').textContent = inr(prof);
    $('mMargin').textContent = `${margin.toFixed(2)}%`;
    $('mMarkup').textContent = `${markup.toFixed(2)}%`;
  }

  $('tabs').addEventListener('click', e => {
    const b = e.target.closest('[data-t]');
    if (!b) return;
    document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('active', x === b));
    ['gst', 'disc', 'margin'].forEach(k => { $('p-' + k).hidden = k !== b.dataset.t; });
  });
  document.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-g]').forEach(x => x.classList.toggle('active', x === b));
    $('gRate').value = b.dataset.g;
    calcGst();
  }));
  ['gAmt', 'gRate', 'gMode'].forEach(id => $(id).addEventListener('input', calcGst));
  ['dPrice', 'dPct'].forEach(id => $(id).addEventListener('input', calcDisc));
  ['mCost', 'mSell'].forEach(id => $(id).addEventListener('input', calcMargin));
  $('lang').addEventListener('click', () => {
    lang = lang === 'en' ? 'ta' : 'en';
    document.documentElement.lang = lang;
    $('lang').textContent = lang === 'en' ? 'தமிழ்' : 'English';
    document.querySelectorAll('[data-en]').forEach(el => { el.textContent = lang === 'ta' ? el.dataset.ta : el.dataset.en; });
  });
  calcGst(); calcDisc(); calcMargin();
})();
