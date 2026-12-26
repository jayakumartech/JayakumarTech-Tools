(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const inr = n => '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.max(0, Math.round(n)));
  let mode = 'sip', lang = 'en', outText = '';

  const cfg = {
    sip: { title: 'SIP Details', lbl: 'Monthly Investment (₹)', rate: 12, yrs: 10, amt: 5000, step: true },
    fd: { title: 'Fixed Deposit (FD)', lbl: 'One-Time Deposit (₹)', rate: 7.0, yrs: 5, amt: 100000, step: false },
    rd: { title: 'Recurring Deposit (RD)', lbl: 'Monthly Deposit (₹)', rate: 6.8, yrs: 5, amt: 5000, step: false },
    ppf: { title: 'PPF (FY 2026–27 · 7.1%)', lbl: 'Yearly Deposit (₹)', rate: 7.1, yrs: 15, amt: 150000, step: false }
  };

  function calc() {
    const amt = Math.max(0, Number($('amt').value) || 0);
    const r = Math.max(0, Number($('rate').value) || 0) / 100;
    const yrs = Math.max(1, Math.min(50, Math.floor(Number($('years').value) || 1)));
    const step = Math.max(0, Number($('step').value) || 0) / 100;
    let inv = 0, mat = 0;

    if (mode === 'sip') {
      const mr = r / 12;
      let curAmt = amt;
      for (let y = 0; y < yrs; y++) {
        for (let m = 0; m < 12; m++) {
          inv += curAmt;
          mat = (mat + curAmt) * (1 + mr);
        }
        curAmt *= (1 + step);
      }
    } else if (mode === 'fd') {
      inv = amt;
      mat = amt * Math.pow(1 + r / 4, 4 * yrs);
    } else if (mode === 'rd') {
      const mr = r / 12;
      for (let m = 0; m < yrs * 12; m++) {
        inv += amt;
        mat = (mat + amt) * (1 + mr);
      }
    } else {
      for (let y = 0; y < yrs; y++) {
        inv += amt;
        mat = (mat + amt) * (1 + r);
      }
    }

    const gain = Math.max(0, mat - inv);
    $('invOut').textContent = inr(inv);
    $('gainOut').textContent = inr(gain);
    $('matOut').textContent = inr(mat);
    const tot = Math.max(1, mat);
    $('bInv').style.width = `${(inv / tot) * 100}%`;
    $('bGain').style.width = `${(gain / tot) * 100}%`;
    outText = `${mode.toUpperCase()} (${yrs} yrs @ ${(r * 100).toFixed(1)}%)\nInvested: ${inr(inv)}\nProfit: ${inr(gain)}\nMaturity: ${inr(mat)}`;
  }

  $('tabs').addEventListener('click', e => {
    const b = e.target.closest('[data-m]');
    if (!b) return;
    mode = b.dataset.m;
    document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('active', x === b));
    const c = cfg[mode];
    $('modeTitle').textContent = c.title;
    $('amtLbl').textContent = c.lbl;
    $('rate').value = c.rate;
    $('years').value = c.yrs;
    $('amt').value = c.amt;
    $('stepWrap').hidden = !c.step;
    calc();
  });

  ['amt', 'rate', 'years', 'step'].forEach(id => $(id).addEventListener('input', calc));
  $('copyBtn').addEventListener('click', () => window.JK?.copy(outText, 'Calculation copied!'));
  $('lang').addEventListener('click', () => {
    lang = lang === 'en' ? 'ta' : 'en';
    document.documentElement.lang = lang;
    $('lang').textContent = lang === 'en' ? 'தமிழ்' : 'English';
    document.querySelectorAll('[data-en]').forEach(el => { el.textContent = lang === 'ta' ? el.dataset.ta : el.dataset.en; });
  });
  calc();
})();
