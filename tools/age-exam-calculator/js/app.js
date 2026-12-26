(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const todayStr = () => new Date().toISOString().slice(0,10);
  $('refDate').value = todayStr();

  function calc(){
    const d1 = new Date($('dob').value + 'T00:00:00');
    const d2 = new Date($('refDate').value + 'T00:00:00');
    if (isNaN(d1) || isNaN(d2) || d1 > d2) {
      $('ageOut').textContent = 'Invalid date range';
      return;
    }
    let y = d2.getFullYear() - d1.getFullYear();
    let m = d2.getMonth() - d1.getMonth();
    let d = d2.getDate() - d1.getDate();
    if (d < 0) {
      m--;
      const prev = new Date(d2.getFullYear(), d2.getMonth(), 0).getDate();
      d += prev;
    }
    if (m < 0) { y--; m += 12; }
    const totalDays = Math.floor((d2 - d1) / 86400000);
    const totalMonths = y * 12 + m;
    let next = new Date(d2.getFullYear(), d1.getMonth(), d1.getDate());
    if (next < d2) next.setFullYear(d2.getFullYear() + 1);
    const toBday = Math.ceil((next - d2) / 86400000);
    $('ageOut').textContent = `${y}y ${m}m ${d}d`;
    $('daysOut').textContent = totalDays.toLocaleString('en-IN');
    $('monthsOut').textContent = totalMonths.toLocaleString('en-IN');
    $('bdayOut').textContent = toBday === 0 ? 'Happy Birthday!' : `${toBday} days`;
    $('dayNameOut').textContent = d1.toLocaleDateString('en-IN', { weekday: 'long' });
  }
  document.querySelectorAll('[data-cut]').forEach(b => b.addEventListener('click', () => {
    $('refDate').value = b.dataset.cut === 'today' ? todayStr() : b.dataset.cut;
    document.querySelectorAll('[data-cut]').forEach(x => x.classList.toggle('active', x === b));
    calc();
  }));
  $('dob').addEventListener('input', calc);
  $('refDate').addEventListener('input', calc);
  $('copyBtn').addEventListener('click', () => {
    const t = `Exact Age: ${$('ageOut').textContent} (DOB: ${$('dob').value}, As of: ${$('refDate').value})`;
    window.JK?.copy ? window.JK.copy(t) : navigator.clipboard?.writeText(t);
  });
  calc();
})();
