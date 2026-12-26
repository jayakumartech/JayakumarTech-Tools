(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const inr = n => '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n);
  let lang = 'en';
  let summaryText = '';

  function calc() {
    const rate = Math.max(0, Number($('rate').value) || 0);
    const w = Math.max(0, Number($('weight').value) || 0);
    const grams = $('unit').value === 'pavan' ? w * 8 : w;
    const vaPct = Math.max(0, Number($('va').value) || 0);
    const making = Math.max(0, Number($('making').value) || 0);
    const stone = Math.max(0, Number($('stone').value) || 0);
    const gstPct = Math.max(0, Number($('gst').value) || 0);
    const oldG = Math.max(0, Number($('oldGold').value) || 0);

    const base = rate * grams;
    const vaVal = base * (vaPct / 100);
    const mkStone = making + stone;
    const sub = base + vaVal + mkStone;
    const gstVal = sub * (gstPct / 100);
    const finalAmt = Math.max(0, sub + gstVal - oldG);

    $('wtOut').textContent = `${grams.toFixed(2)} g (${(grams / 8).toFixed(2)} pavan)`;
    $('baseOut').textContent = inr(base);
    $('vaOut').textContent = inr(vaVal);
    $('mkOut').textContent = inr(mkStone);
    $('subOut').textContent = inr(sub);
    $('gstOut').textContent = `${inr(gstVal)} (${(gstPct / 2).toFixed(1)}%×2)`;
    $('finalOut').textContent = inr(finalAmt);

    summaryText = `Gold Bill (${$('purity').value}K)\nWeight: ${grams.toFixed(2)}g (${(grams / 8).toFixed(2)} pavan)\nRate: ${inr(rate)}/g\nBase: ${inr(base)}\nVA (${vaPct}%): ${inr(vaVal)}\nMaking+Stone: ${inr(mkStone)}\nGST (${gstPct}%): ${inr(gstVal)}\nOld Gold: -${inr(oldG)}\nPayable: ${inr(finalAmt)}`;
  }

  document.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => {
    const p = b.dataset.p;
    if (p === '22k') $('purity').value = '22';
    if (p === '24k') $('purity').value = '24';
    if (p === '18k') $('purity').value = '18';
    if (p === '1pav') { $('unit').value = 'pavan'; $('weight').value = '1'; }
    calc();
  }));
  ['purity', 'rate', 'weight', 'unit', 'va', 'making', 'stone', 'gst', 'oldGold'].forEach(id => $(id).addEventListener('input', calc));
  $('copyBtn').addEventListener('click', () => window.JK?.copy(summaryText, 'Gold bill copied!'));
  $('printBtn').addEventListener('click', () => window.print());
  $('lang').addEventListener('click', () => {
    lang = lang === 'en' ? 'ta' : 'en';
    document.documentElement.lang = lang;
    $('lang').textContent = lang === 'en' ? 'தமிழ்' : 'English';
    document.querySelectorAll('[data-en]').forEach(el => { el.textContent = lang === 'ta' ? el.dataset.ta : el.dataset.en; });
  });
  calc();
})();
