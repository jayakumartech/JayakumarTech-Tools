(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const LANG_KEY = 'jt-lang';
  let lang = 'en';
  let rows = [];

  const LOAN_PRESETS = {
    home: { amount: 3500000, rate: 8.75, tenure: 20, unit: 'years' },
    car: { amount: 800000, rate: 9.25, tenure: 5, unit: 'years' },
    personal: { amount: 300000, rate: 12.5, tenure: 3, unit: 'years' },
    gold: { amount: 150000, rate: 9.0, tenure: 12, unit: 'months' }
  };

  const money = n => '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n);
  const toast = (m, t = 'info') => window.JK?.toast?.(m, t);
  const monthsFor = (val, unit) => unit === 'years' ? Math.round(val * 12) : Math.round(val);
  const emiFor = (p, annual, n) => { const r = annual / 1200; if (r === 0) return p / n; const x = Math.pow(1 + r, n); return p * r * x / (x - 1); };
  const localMonth = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  const dateLabel = i => { const d = new Date(($('startDate').value || localMonth()) + '-01T00:00:00'); d.setMonth(d.getMonth() + i); return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }); };

  function buildRows(p, annual, n, payment) {
    const r = annual / 1200;
    let balance = p;
    const out = [];
    for (let i = 0; i < n; i++) {
      const opening = balance, interest = opening * r;
      let principal = payment - interest, actual = payment;
      if (i === n - 1 || principal > balance) { principal = balance; actual = principal + interest; }
      balance = Math.max(0, balance - principal);
      out.push({ month: dateLabel(i), opening, emi: actual, principal, interest, closing: balance });
    }
    return out;
  }

  function renderTable(list) {
    $('schedule').innerHTML = list.map(x =>
      `<tr><td>${x.month}</td><td>${money(x.opening)}</td><td>${money(x.emi)}</td><td>${money(x.principal)}</td><td>${money(x.interest)}</td><td>${money(x.closing)}</td></tr>`
    ).join('');
    $('scheduleInfo').textContent = `Showing ${list.length} of ${rows.length} monthly payments.`;
  }

  function calculate(showToast = false) {
    const p = Number($('amount').value), rate = Number($('rate').value), ten = Number($('tenure').value);
    const unit = $('tenureUnit').value, n = monthsFor(ten, unit);
    if (!Number.isFinite(p) || !Number.isFinite(rate) || !Number.isFinite(ten) || p <= 0 || rate < 0 || rate > 100 || ten <= 0 || (unit === 'months' && !Number.isInteger(ten)) || n <= 0 || n > 600) {
      if (showToast) toast('Enter valid loan amount, rate (0–100%), and tenure (max 600 months).', 'error');
      return false;
    }
    const payment = emiFor(p, rate, n);
    rows = buildRows(p, rate, n, payment);
    const total = rows.reduce((a, x) => a + x.emi, 0);
    const interest = total - p;
    $('emi').textContent = money(payment);
    $('principal').textContent = money(p);
    $('interest').textContent = money(interest);
    $('total').textContent = money(total);
    $('duration').textContent = `${n} months`;
    $('principalBar').style.width = `${(p / total) * 100}%`;
    $('interestBar').style.width = `${(interest / total) * 100}%`;
    renderTable(rows);
    return true;
  }

  document.querySelectorAll('[data-loan]').forEach(btn => btn.addEventListener('click', () => {
    const lp = LOAN_PRESETS[btn.dataset.loan];
    if (!lp) return;
    document.querySelectorAll('[data-loan]').forEach(b => b.classList.toggle('active', b === btn));
    $('amount').value = lp.amount; $('rate').value = lp.rate; $('tenure').value = lp.tenure; $('tenureUnit').value = lp.unit;
    calculate();
    toast(`Loaded ${btn.textContent} preset`, 'success');
  }));

  ['amount', 'rate', 'tenure', 'tenureUnit', 'startDate'].forEach(id => $(id).addEventListener('input', () => calculate(false)));
  $('calculate').addEventListener('click', () => { if (calculate(true)) toast('EMI calculated!', 'success'); });
  $('reset').addEventListener('click', () => {
    $('amount').value = 500000; $('rate').value = 10.5; $('tenure').value = 5; $('tenureUnit').value = 'years'; $('startDate').value = localMonth();
    calculate();
    toast('Reset to default', 'info');
  });
  $('scheduleSearch').addEventListener('input', () => {
    const q = $('scheduleSearch').value.toLowerCase();
    renderTable(rows.filter(x => x.month.toLowerCase().includes(q)));
  });
  $('compare').addEventListener('click', () => {
    if (!calculate(true)) return;
    const p = Number($('amount').value), r = Number($('rate2').value), t = Number($('tenure2').value);
    const unit = $('tenureUnit').value, n = monthsFor(t, unit);
    if (!Number.isFinite(r) || !Number.isFinite(t) || r < 0 || r > 100 || t <= 0 || n <= 0 || n > 600) {
      toast('Enter valid alternative rate and tenure.', 'error');
      return;
    }
    const alt = emiFor(p, r, n), altTotal = alt * n;
    const current = rows.reduce((a, x) => a + x.emi, 0);
    const diff = current - altTotal;
    $('comparison').innerHTML = `Alternative EMI: <strong>${money(alt)}</strong> · Total: <strong>${money(altTotal)}</strong><br>` +
      `${diff >= 0 ? 'Estimated saving' : 'Additional cost'}: <strong>${money(Math.abs(diff))}</strong> compared to current offer.`;
  });
  $('csv').addEventListener('click', () => {
    if (!rows.length && !calculate(true)) return;
    const data = [['Month', 'Opening (INR)', 'EMI (INR)', 'Principal (INR)', 'Interest (INR)', 'Closing (INR)'],
      ...rows.map(x => [x.month, x.opening.toFixed(2), x.emi.toFixed(2), x.principal.toFixed(2), x.interest.toFixed(2), x.closing.toFixed(2)])];
    const csv = data.map(r => r.join(',')).join('\r\n');
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.href = u; a.download = 'loan-repayment-schedule.csv'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 1500);
    toast('CSV downloaded!', 'success');
  });

  function applyLang() {
    document.documentElement.lang = lang;
    $('langBtn').textContent = lang === 'en' ? 'தமிழ்' : 'English';
    document.querySelectorAll('[data-en]').forEach(el => { el.textContent = lang === 'ta' ? el.dataset.ta : el.dataset.en; });
  }
  $('langBtn').addEventListener('click', () => {
    lang = lang === 'en' ? 'ta' : 'en';
    try { localStorage.setItem(LANG_KEY, lang); } catch {}
    applyLang();
  });
  try { if (localStorage.getItem(LANG_KEY) === 'ta') lang = 'ta'; } catch {}
  $('year').textContent = new Date().getFullYear();
  $('startDate').value = localMonth();
  applyLang();
  calculate(false);
})();