(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inr = n => '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n);
  let lang = 'en';

  function generate() {
    const tenant = $('tenant').value.trim() || 'Tenant';
    const landlord = $('landlord').value.trim() || 'Landlord';
    const rent = Math.max(0, Number($('rent').value) || 0);
    const pan = $('pan').value.trim().toUpperCase();
    const addr = $('addr').value.trim() || 'Property Address';
    const count = Math.max(1, Math.min(12, Number($('months').value) || 1));
    const startVal = $('start').value || '2026-04';
    const [sy, sm] = startVal.split('-').map(Number);

    const html = [];
    for (let i = 0; i < count; i++) {
      const d = new Date(sy, (sm - 1) + i, 1);
      const label = d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
      const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      const dateStr = lastDay.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
      html.push(
        `<article class="rr-card">` +
          `<div class="rr-top"><span>RENT RECEIPT #${i + 1}</span><span>Date: ${dateStr}</span></div>` +
          `<p class="rr-body">Received with thanks from <strong>${esc(tenant)}</strong> a sum of <strong>${inr(rent)}</strong> towards house rent for the month of <strong>${label}</strong> for the premises located at <strong>${esc(addr)}</strong>.</p>` +
          `<div class="rr-foot"><div><strong>${esc(landlord)}</strong>${pan ? `<br><small>PAN: ${esc(pan)}</small>` : ''}<br><small>Landlord Signature</small></div>` +
          `<div class="rr-stamp">Revenue Stamp<br>(if cash &gt; ₹5,000)</div></div>` +
        `</article>`
      );
    }
    $('receipts').innerHTML = html.join('');
    window.JK?.toast?.(`Generated ${count} receipt(s)!`, 'success');
  }

  $('genBtn').addEventListener('click', generate);
  $('printBtn').addEventListener('click', () => window.print());
  $('lang').addEventListener('click', () => {
    lang = lang === 'en' ? 'ta' : 'en';
    document.documentElement.lang = lang;
    $('lang').textContent = lang === 'en' ? 'தமிழ்' : 'English';
    document.querySelectorAll('[data-en]').forEach(el => { el.textContent = lang === 'ta' ? el.dataset.ta : el.dataset.en; });
  });
  generate();
})();
