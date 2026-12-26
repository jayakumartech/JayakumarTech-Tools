(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const inr = n => '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n);
  let lang = 'en';

  function calcVatti() {
    const p = Math.max(0, Number($('vP').value) || 0);
    const r = Math.max(0, Number($('vR').value) || 0);
    const m = Math.max(1, Number($('vM').value) || 1);
    const isComp = $('vType').value === 'compound';
    const tot = isComp ? p * Math.pow(1 + r / 100, m) : p + (p * r * m / 100);
    const intAmt = tot - p;
    $('vApr').textContent = `${(r * 12).toFixed(1)}% p.a.`;
    $('vInt').textContent = inr(intAmt);
    $('vTot').textContent = inr(tot);
    $('vMonthly').textContent = `Average monthly interest: ${inr(intAmt / m)}`;
  }

  function calcChit() {
    const val = Math.max(0, Number($('cVal').value) || 0);
    const mem = Math.max(2, Number($('cMem').value) || 20);
    const comPct = Math.max(0, Number($('cCom').value) || 0);
    const bid = Math.min(val, Math.max(0, Number($('cBid').value) || 0));
    const com = val * comPct / 100;
    const pool = Math.max(0, bid - com);
    const div = pool / mem;
    const base = val / mem;
    const netDue = Math.max(0, base - div);
    const payout = Math.max(0, val - bid);
    $('cBase').textContent = inr(base);
    $('cDiv').textContent = inr(div);
    $('cPay').textContent = inr(payout);
    $('cNet').textContent = `Net monthly installment after dividend: ${inr(netDue)} · Foreman commission: ${inr(com)}`;
  }

  $('tabs').addEventListener('click', e => {
    const b = e.target.closest('[data-t]');
    if (!b) return;
    document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('active', x === b));
    $('p-vatti').hidden = b.dataset.t !== 'vatti';
    $('p-chit').hidden = b.dataset.t !== 'chit';
  });
  ['vP', 'vR', 'vM', 'vType'].forEach(id => $(id).addEventListener('input', calcVatti));
  ['cVal', 'cMem', 'cCom', 'cBid'].forEach(id => $(id).addEventListener('input', calcChit));
  $('lang').addEventListener('click', () => {
    lang = lang === 'en' ? 'ta' : 'en';
    document.documentElement.lang = lang;
    $('lang').textContent = lang === 'en' ? 'தமிழ்' : 'English';
    document.querySelectorAll('[data-en]').forEach(el => { el.textContent = lang === 'ta' ? el.dataset.ta : el.dataset.en; });
  });
  calcVatti(); calcChit();
})();
