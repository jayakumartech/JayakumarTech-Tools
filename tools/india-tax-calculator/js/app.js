(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const LANG_KEY = 'jt-lang';
  let lang = 'en';

  const fmt = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Math.max(0, Math.round(n)));
  const toast = (m, t = 'info') => window.JK?.toast?.(m, t);

  function slabCalc(income, slabs) {
    let total = 0, prev = 0;
    const rows = [];
    for (const [lim, rate] of slabs) {
      const part = Math.max(0, Math.min(income, lim) - prev);
      const t = part * rate;
      if (part > 0) rows.push({ range: `${fmt(prev)} – ${lim === Infinity ? 'Above' : fmt(lim)}`, rate: `${Math.round(rate * 100)}%`, taxable: part, tax: t });
      total += t;
      prev = lim;
      if (income <= lim) break;
    }
    return { total, rows };
  }

  function surchargeFor(taxAmt, income, isNew) {
    if (income <= 5e6) return 0;
    const rate = income <= 1e7 ? 0.10 : income <= 2e7 ? 0.15 : income <= 5e7 ? 0.25 : (isNew ? 0.25 : 0.37);
    return taxAmt * rate;
  }

  function calculate() {
    const age = $('age').value;
    const res = $('resident').value;
    const vals = ['salary', 'other', 'ded', 'special'].map(id => Number($(id).value));
    if (vals.some(n => !Number.isFinite(n) || n < 0)) {
      $('winner').textContent = lang === 'ta' ? 'சரியான தொகைகளை உள்ளிடவும்.' : 'Enter valid non-negative amounts.';
      toast('Invalid income amount.', 'error');
      return;
    }
    const [salary, other, ded, special] = vals;
    const gross = salary + other;
    const newInc = Math.max(0, gross - (salary > 0 ? 75000 : 0));
    const oldInc = Math.max(0, gross - (salary > 0 ? 50000 : 0) - ded);

    const newSlabs = [[4e5, 0], [8e5, 0.05], [12e5, 0.10], [16e5, 0.15], [20e5, 0.20], [24e5, 0.25], [Infinity, 0.30]];
    const baseEx = res === 'resident' ? (age === 'super' ? 5e5 : age === 'senior' ? 3e5 : 2.5e5) : 2.5e5;
    const oldSlabs = [[baseEx, 0], [5e5, 0.05], [10e5, 0.20], [Infinity, 0.30]];

    const nRes = slabCalc(newInc, newSlabs);
    const oRes = slabCalc(oldInc, oldSlabs);

    let nr = 0, or = 0;
    if (res === 'resident' && newInc <= 12e5) nr = Math.min(nRes.total, 60000);
    else if (res === 'resident' && newInc <= 12.7e5) nr = Math.max(0, nRes.total - (newInc - 12e5));
    if (res === 'resident' && oldInc <= 5e5) or = Math.min(oRes.total, 12500);

    const nAfter = Math.max(0, nRes.total - nr);
    const oAfter = Math.max(0, oRes.total - or);
    const nSur = surchargeFor(nAfter, newInc, true);
    const oSur = surchargeFor(oAfter, oldInc, false);
    const nCess = (nAfter + nSur) * 0.04;
    const oCess = (oAfter + oSur) * 0.04;
    const nTot = nAfter + nSur + nCess;
    const oTot = oAfter + oSur + oCess;

    $('newTax').textContent = fmt(nTot);
    $('oldTax').textContent = fmt(oTot);
    $('newInfo').textContent = `Taxable: ${fmt(newInc)}\nRebate: ${fmt(nr)} · Surcharge: ${fmt(nSur)}\nCess (4%): ${fmt(nCess)} · Monthly: ${fmt(nTot / 12)}`;
    $('oldInfo').textContent = `Taxable: ${fmt(oldInc)}\nRebate: ${fmt(or)} · Surcharge: ${fmt(oSur)}\nCess (4%): ${fmt(oCess)} · Monthly: ${fmt(oTot / 12)}`;

    const maxT = Math.max(1, nTot, oTot);
    $('barNew').style.width = `${Math.round((nTot / maxT) * 100)}%`;
    $('barOld').style.width = `${Math.round((oTot / maxT) * 100)}%`;

    const newWins = nTot <= oTot;
    $('newCard').classList.toggle('is-best', newWins);
    $('oldCard').classList.toggle('is-best', !newWins);
    $('newBadge').hidden = !newWins;
    $('oldBadge').hidden = newWins;

    const save = Math.abs(nTot - oTot);
    const specNote = special > 0 ? ` (Special-rate ${fmt(special)} excluded)` : '';
    $('winner').textContent = save < 1
      ? (lang === 'ta' ? 'இரு முறைகளிலும் வரி சமமாக உள்ளது.' : 'Both regimes result in the same estimated tax.')
      : (lang === 'ta'
          ? `${newWins ? 'புதிய' : 'பழைய'} முறையில் ${fmt(save)} சேமிக்கலாம்.${specNote}`
          : `${newWins ? 'New' : 'Old'} regime saves ~${fmt(save)} per year.${specNote}`);

    $('slabTable').innerHTML = `<table><thead><tr><th>New Regime Slab</th><th>Rate</th><th>Tax</th></tr></thead><tbody>${nRes.rows.map(r => `<tr><td>${r.range}</td><td>${r.rate}</td><td>${fmt(r.tax)}</td></tr>`).join('') || '<tr><td colspan="3">Nil</td></tr>'}</tbody></table>`;
  }

  document.querySelectorAll('[data-sal]').forEach(b => b.addEventListener('click', () => {
    $('salary').value = b.dataset.sal;
    calculate();
  }));
  ['age', 'resident', 'salary', 'other', 'ded', 'special'].forEach(id => $(id).addEventListener('input', calculate));
  $('calc').addEventListener('click', () => { calculate(); toast('Tax estimate updated', 'success'); });
  $('print').addEventListener('click', () => window.print());

  function applyLang() {
    document.documentElement.lang = lang;
    $('langBtn').textContent = lang === 'en' ? 'தமிழ்' : 'English';
    document.querySelectorAll('[data-en]').forEach(el => { el.textContent = lang === 'ta' ? el.dataset.ta : el.dataset.en; });
    calculate();
  }
  $('langBtn').addEventListener('click', () => {
    lang = lang === 'en' ? 'ta' : 'en';
    try { localStorage.setItem(LANG_KEY, lang); } catch {}
    applyLang();
  });

  try { if (localStorage.getItem(LANG_KEY) === 'ta') lang = 'ta'; } catch {}
  $('yr').textContent = new Date().getFullYear();
  applyLang();
})();