(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const HISTORY_KEY = 'jkt_gst_history';
  const PROFILE_KEY = 'jkt_gst_profile';
  const m = n => '₹' + (+n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const notify = (msg, type = 'info') => {
    if (window.JK && typeof window.JK.toast === 'function') window.JK.toast(msg, type);
    else console.info(msg);
  };

  function localDate() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  // Indian numbering system amount-in-words converter (Crore / Lakh / Thousand)
  const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  function twoDigits(n) {
    if (n < 20) return ONES[n];
    return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
  }
  function threeDigits(n) {
    const h = Math.floor(n / 100), r = n % 100;
    return (h ? ONES[h] + ' Hundred' + (r ? ' ' : '') : '') + (r ? twoDigits(r) : '');
  }
  function inWords(num) {
    const clean = Math.max(0, Number(num) || 0);
    const rupees = Math.floor(clean);
    const paise = Math.round((clean - rupees) * 100);
    if (!rupees && !paise) return 'Zero Rupees Only';
    let parts = [];
    const crore = Math.floor(rupees / 10000000);
    const lakh = Math.floor((rupees % 10000000) / 100000);
    const thousand = Math.floor((rupees % 100000) / 1000);
    const rest = rupees % 1000;
    if (crore) parts.push(threeDigits(crore) + ' Crore');
    if (lakh) parts.push(twoDigits(lakh) + ' Lakh');
    if (thousand) parts.push(twoDigits(thousand) + ' Thousand');
    if (rest) parts.push(threeDigits(rest));
    let out = (parts.length ? parts.join(' ') + ' Rupees' : '');
    if (paise) out += (out ? ' and ' : '') + twoDigits(paise) + ' Paise';
    return out + ' Only';
  }

  let items = [{ name: '', hsn: '', qty: 1, rate: 0, gst: 18 }];
  const ids = ['biz', 'gstin', 'address', 'contact', 'inv', 'date', 'place', 'customer', 'cgstin', 'caddress', 'phone', 'discount', 'mode', 'round', 'notes', 'bank'];
  const profileIds = ['biz', 'gstin', 'address', 'contact', 'place', 'bank'];

  function loadHistory() {
    try {
      const a = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      return Array.isArray(a) ? a : [];
    } catch { return []; }
  }

  function updateHistBadge() {
    const badge = $('histCount');
    if (badge) badge.textContent = loadHistory().length;
  }

  function saveProfile() {
    try {
      const p = {};
      profileIds.forEach(k => { p[k] = $(k).value; });
      localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
    } catch {}
  }

  function loadProfile() {
    try {
      const p = JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}');
      profileIds.forEach(k => { if (p && p[k]) $(k).value = p[k]; });
    } catch {}
  }

  function rows() {
    $('rows').innerHTML = items.map((x, i) => (
      '<tr>' +
        '<td><input data-i="' + i + '" data-k="name" value="' + e(x.name) + '" placeholder="Item or service"></td>' +
        '<td><input data-i="' + i + '" data-k="hsn" value="' + e(x.hsn) + '" placeholder="9983"></td>' +
        '<td><input data-i="' + i + '" data-k="qty" type="number" min="0" step="any" value="' + x.qty + '"></td>' +
        '<td><input data-i="' + i + '" data-k="rate" type="number" min="0" step="0.01" value="' + x.rate + '"></td>' +
        '<td><input data-i="' + i + '" data-k="gst" type="number" list="gstRates" min="0" max="100" step="0.1" value="' + x.gst + '"></td>' +
        '<td class="num"><span data-amount="' + i + '">' + m(x.qty * x.rate) + '</span></td>' +
        '<td><button type="button" class="del-row" data-del="' + i + '" aria-label="Remove item">×</button></td>' +
      '</tr>'
    )).join('');

    $('rows').querySelectorAll('input').forEach(z => {
      z.addEventListener('input', () => {
        const x = items[+z.dataset.i];
        const k = z.dataset.k;
        if (k === 'gst') x[k] = Math.min(100, Math.max(0, Number(z.value) || 0));
        else if (k === 'qty' || k === 'rate') x[k] = Number.isFinite(Number(z.value)) ? Math.max(0, Number(z.value)) : 0;
        else x[k] = z.value;
        calc();
      });
    });

    $('rows').querySelectorAll('[data-del]').forEach(z => {
      z.addEventListener('click', () => {
        if (items.length > 1) {
          items.splice(+z.dataset.del, 1);
          rows();
          calc();
        } else {
          notify('Keep at least one line item.', 'warning');
        }
      });
    });
  }

  function data() {
    const sub = items.reduce((a, x) => a + x.qty * x.rate, 0);
    const d = Math.min(sub, Math.max(0, +$('discount').value || 0));
    const tax = sub - d;
    let cg = 0, sg = 0, ig = 0;
    const mode = $('mode').value;
    if (mode !== 'none') {
      items.forEach(x => {
        const line = x.qty * x.rate;
        const net = line - (sub ? d * line / sub : 0);
        const t = net * x.gst / 100;
        if (mode === 'intra') { cg += t / 2; sg += t / 2; }
        else ig += t;
      });
    }
    const raw = tax + cg + sg + ig;
    const total = $('round').value === 'yes' ? Math.round(raw) : raw;
    return { sub, d, tax, cg, sg, ig, total, ro: total - raw };
  }

  function calc() {
    const c = data();
    items.forEach((x, i) => {
      const cell = $('rows').querySelector('[data-amount="' + i + '"]');
      if (cell) cell.textContent = m(x.qty * x.rate);
    });
    const mode = $('mode').value;
    const summaryRows = [
      ['Subtotal', m(c.sub)],
      ...(c.d > 0 ? [['Discount', '−' + m(c.d)]] : []),
      ['Taxable value', m(c.tax)],
      ...(mode === 'intra' ? [['CGST', m(c.cg)], ['SGST', m(c.sg)]] : []),
      ...(mode === 'inter' ? [['IGST', m(c.ig)]] : []),
      ...(Math.abs(c.ro) > 0.001 ? [['Round off', (c.ro >= 0 ? '+' : '') + m(c.ro)]] : []),
      ['Grand total', m(c.total)]
    ];
    $('totals').innerHTML = summaryRows.map(([k, v]) => '<div><span>' + k + '</span><b>' + v + '</b></div>').join('');
    $('grandChip').textContent = m(c.total);
    $('amountWords').innerHTML = '<strong>Amount in words:</strong> ' + e(inWords(c.total));
    preview(c);
  }

  function preview(c = data()) {
    const mode = $('mode').value;
    const words = inWords(c.total);
    $('preview').innerHTML =
      '<div class="paper-head">' +
        '<div>' +
          '<h3>' + e($('biz').value || 'Your Business Name') + '</h3>' +
          '<div>' + e($('address').value || 'Business Address') + '</div>' +
          '<div>' + ($('gstin').value ? '<strong>GSTIN:</strong> ' + e($('gstin').value) + ' · ' : '') + e($('contact').value) + '</div>' +
        '</div>' +
        '<span class="paper-tag">TAX INVOICE</span>' +
      '</div>' +
      '<div class="paper-meta">' +
        '<div><strong>Bill To:</strong><br>' + e($('customer').value || 'Customer Name') +
          ($('cgstin').value ? '<br>GSTIN: ' + e($('cgstin').value) : '') +
          ($('caddress').value ? '<br>' + e($('caddress').value) : '') +
          ($('phone').value ? '<br>Ph: ' + e($('phone').value) : '') +
        '</div>' +
        '<div><strong>Invoice #:</strong> ' + e($('inv').value || '—') +
          '<br><strong>Date:</strong> ' + e($('date').value || '—') +
          '<br><strong>Place of Supply:</strong> ' + e($('place').value || '—') +
        '</div>' +
      '</div>' +
      '<table><thead><tr><th>#</th><th>Description</th><th>HSN/SAC</th><th class="num">Qty</th><th class="num">Rate</th><th class="num">GST</th><th class="num">Amount</th></tr></thead>' +
      '<tbody>' + items.map((x, i) =>
        '<tr><td>' + (i + 1) + '</td><td>' + e(x.name || '—') + '</td><td>' + e(x.hsn || '—') + '</td><td class="num">' + x.qty + '</td><td class="num">' + m(x.rate) + '</td><td class="num">' + (mode === 'none' ? '0%' : x.gst + '%') + '</td><td class="num">' + m(x.qty * x.rate) + '</td></tr>'
      ).join('') + '</tbody></table>' +
      '<div class="paper-bottom">' +
        '<div>' +
          '<div class="paper-words"><strong>Amount in words:</strong><br>' + e(words) + '</div>' +
          ($('bank').value ? '<p style="margin:10px 0 0;white-space:pre-line"><strong>Bank / UPI:</strong><br>' + e($('bank').value) + '</p>' : '') +
          ($('notes').value ? '<p style="margin:8px 0 0;white-space:pre-line"><strong>Notes:</strong> ' + e($('notes').value) + '</p>' : '') +
        '</div>' +
        '<div class="paper-totals">' +
          '<div><span>Taxable value</span><b>' + m(c.tax) + '</b></div>' +
          (mode === 'intra' ? '<div><span>CGST</span><b>' + m(c.cg) + '</b></div><div><span>SGST</span><b>' + m(c.sg) + '</b></div>' : '') +
          (mode === 'inter' ? '<div><span>IGST</span><b>' + m(c.ig) + '</b></div>' : '') +
          (c.d > 0 ? '<div><span>Discount</span><b>−' + m(c.d) + '</b></div>' : '') +
          (Math.abs(c.ro) > 0.001 ? '<div><span>Round off</span><b>' + m(c.ro) + '</b></div>' : '') +
          '<div><span>Grand total</span><strong>' + m(c.total) + '</strong></div>' +
        '</div>' +
      '</div>' +
      '<div class="paper-sign"><span>Authorised Signatory</span></div>';
  }

  function validGSTIN(value) {
    const v = String(value || '').trim().toUpperCase();
    return !v || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v);
  }

  function validateGSTIN() {
    let ok = true;
    for (const id of ['gstin', 'cgstin']) {
      const field = $(id);
      const v = field.value.trim().toUpperCase();
      field.value = v;
      const valid = validGSTIN(v);
      field.classList.toggle('is-invalid', !valid);
      if (!valid && ok) {
        field.focus();
        notify((id === 'gstin' ? 'Business' : 'Customer') + ' GSTIN format is invalid (15 characters).', 'error');
        ok = false;
      }
    }
    return ok;
  }

  function save() {
    if (!validateGSTIN()) return;
    saveProfile();
    const d = {};
    ids.forEach(k => { d[k] = $(k).value; });
    d.items = items.map(x => ({ ...x }));
    d.total = data().total;
    const a = loadHistory();
    const i = a.findIndex(x => x.inv && x.inv === d.inv);
    if (i < 0) a.unshift(d);
    else a[i] = d;
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(a));
      updateHistBadge();
      notify('Invoice ' + (d.inv || '') + ' saved locally', 'success');
    } catch {
      notify('Could not save invoice. Browser storage may be full.', 'error');
    }
  }

  function renderHistory() {
    const a = loadHistory();
    updateHistBadge();
    $('historyList').innerHTML = a.length
      ? a.map((x, i) => (
          '<div class="hist-row">' +
            '<div class="hist-meta">' +
              '<strong>' + e(x.inv || 'Untitled') + ' · ' + e(x.customer || 'Walk-in') + '</strong>' +
              '<small>' + e(x.date || '—') + (x.total ? ' · ' + m(x.total) : '') + '</small>' +
            '</div>' +
            '<div class="hist-btns">' +
              '<button type="button" class="inv-btn inv-btn-secondary inv-btn-sm" data-load="' + i + '">Open</button>' +
              '<button type="button" class="inv-btn inv-btn-secondary inv-btn-sm hist-del" data-del-hist="' + i + '">Delete</button>' +
            '</div>' +
          '</div>'
        )).join('')
      : '<p style="margin:0;color:var(--jt-text-muted);font-size:13px">No saved invoices yet.</p>';

    $('historyList').querySelectorAll('[data-load]').forEach(b => {
      b.addEventListener('click', () => {
        const d = a[+b.dataset.load];
        if (!d) return;
        ids.forEach(k => { if ($(k)) $(k).value = d[k] || ''; });
        items = Array.isArray(d.items) && d.items.length ? d.items.map(x => ({ ...x })) : [{ name: '', hsn: '', qty: 1, rate: 0, gst: 18 }];
        rows();
        calc();
        $('historyPanel').hidden = true;
        notify('Loaded ' + (d.inv || 'invoice'), 'info');
      });
    });

    $('historyList').querySelectorAll('[data-del-hist]').forEach(b => {
      b.addEventListener('click', () => {
        const next = loadHistory();
        next.splice(+b.dataset.delHist, 1);
        try {
          localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
          notify('Invoice deleted from history', 'info');
          renderHistory();
        } catch {
          notify('Could not delete invoice.', 'error');
        }
      });
    });
  }

  $('add').addEventListener('click', () => { items.push({ name: '', hsn: '', qty: 1, rate: 0, gst: 18 }); rows(); calc(); });
  ['discount', 'mode', 'round'].forEach(k => $(k).addEventListener('input', calc));
  ids.filter(k => !['discount', 'mode', 'round'].includes(k)).forEach(k => {
    $(k).addEventListener('input', () => {
      if (k === 'gstin' || k === 'cgstin') $(k).classList.remove('is-invalid');
      preview();
    });
  });

  $('save').addEventListener('click', save);
  const doPrint = () => { if (validateGSTIN()) { saveProfile(); window.print(); } };
  $('print').addEventListener('click', doPrint);
  $('printBottom').addEventListener('click', doPrint);

  $('new').addEventListener('click', () => {
    saveProfile();
    ['customer', 'cgstin', 'caddress', 'phone', 'notes'].forEach(k => { $(k).value = ''; });
    $('discount').value = 0;
    $('date').value = localDate();
    $('inv').value = 'INV-' + Date.now().toString().slice(-6);
    $('mode').value = 'intra';
    $('round').value = 'yes';
    items = [{ name: '', hsn: '', qty: 1, rate: 0, gst: 18 }];
    rows();
    calc();
    notify('Started new invoice (business details kept)', 'info');
  });

  $('history').addEventListener('click', () => {
    $('historyPanel').hidden = false;
    renderHistory();
  });
  $('close').addEventListener('click', () => { $('historyPanel').hidden = true; });

  loadProfile();
  $('date').value = localDate();
  $('inv').value = 'INV-' + Date.now().toString().slice(-6);
  updateHistBadge();
  rows();
  calc();
})();