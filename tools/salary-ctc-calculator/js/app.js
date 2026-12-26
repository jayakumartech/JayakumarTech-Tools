(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const inr = n => '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.max(0, Math.round(n)));
  let lang = 'en', copyTxt = '';

  function newRegimeTax(gross) {
    const taxable = Math.max(0, gross - 75000);
    const slabs = [[4e5, 0], [8e5, 0.05], [12e5, 0.10], [16e5, 0.15], [20e5, 0.20], [24e5, 0.25], [Infinity, 0.30]];
    let t = 0, prev = 0;
    for (const [lim, r] of slabs) { t += Math.max(0, Math.min(taxable, lim) - prev) * r; prev = lim; if (taxable <= lim) break; }
    let rebate = 0;
    if (taxable <= 12e5) rebate = Math.min(t, 60000);
    else if (taxable <= 12.7e5) rebate = Math.max(0, t - (taxable - 12e5));
    return Math.max(0, t - rebate) * 1.04;
  }

  function calc() {
    const ctc = Math.max(0, Number($('ctc').value) || 0);
    const bonus = Math.min(ctc, Math.max(0, Number($('bonus').value) || 0));
    const basicPct = Math.max(10, Math.min(90, Number($('basicPct').value) || 40)) / 100;
    const hraPct = Math.max(0, Math.min(100, Number($('hraPct').value) || 40)) / 100;
    const ptM = Math.max(0, Number($('pt').value) || 0);

    const basicM = (ctc - bonus) * basicPct / 12;
    const hraM = basicM * hraPct;
    const pfMode = $('pfMode').value;
    const empPfM = pfMode === 'none' ? 0 : (pfMode === 'cap' ? Math.min(1800, basicM * 0.12) : basicM * 0.12);
    const gratM = basicM * 0.0481;
    const grossM = Math.max(0, (ctc - bonus) / 12 - empPfM - gratM);
    const specialM = Math.max(0, grossM - basicM - hraM);
    const annualTax = newRegimeTax(grossM * 12 + bonus);
    const tdsM = annualTax / 12;
    const netM = Math.max(0, grossM - empPfM - ptM - tdsM);

    $('inHand').textContent = inr(netM);
    $('slipCo').textContent = $('coName').value.trim() || 'Company Pvt Ltd';
    $('slipEmp').textContent = `${$('empName').value.trim() || 'Employee'} · Monthly Estimate (Annual CTC: ${inr(ctc)})`;
    const rows = [
      ['Basic Pay', inr(basicM)],
      ['HRA', inr(hraM)],
      ['Special Allowance', inr(specialM)],
      ['Gross Monthly Earnings', inr(grossM)],
      ['Employee PF (−)', '−' + inr(empPfM)],
      ['Professional Tax (−)', '−' + inr(ptM)],
      ['Est. Income Tax / TDS (−)', '−' + inr(tdsM)],
      ['Estimated Net In-Hand', inr(netM)]
    ];
    $('slipRows').innerHTML = rows.map(([k, v], i) => `<tr${i === rows.length - 1 ? ' style="font-weight:800;background:#f1f5f9"' : ''}><td>${k}</td><td>${v}</td></tr>`).join('');
    copyTxt = `CTC: ${inr(ctc)}/yr\nBasic: ${inr(basicM)}/mo\nHRA: ${inr(hraM)}/mo\nPF: -${inr(empPfM)}/mo\nPT: -${inr(ptM)}/mo\nEst. Tax: -${inr(tdsM)}/mo\nIn-Hand: ${inr(netM)}/mo`;
  }

  ['empName', 'coName', 'ctc', 'basicPct', 'hraPct', 'pt', 'pfMode', 'bonus'].forEach(id => $(id).addEventListener('input', calc));
  $('printBtn').addEventListener('click', () => window.print());
  $('copyBtn').addEventListener('click', () => window.JK?.copy(copyTxt, 'Salary summary copied!'));
  $('lang').addEventListener('click', () => {
    lang = lang === 'en' ? 'ta' : 'en';
    document.documentElement.lang = lang;
    $('lang').textContent = lang === 'en' ? 'தமிழ்' : 'English';
    document.querySelectorAll('[data-en]').forEach(el => { el.textContent = lang === 'ta' ? el.dataset.ta : el.dataset.en; });
  });
  calc();
})();
