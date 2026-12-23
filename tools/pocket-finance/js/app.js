(() => {
  'use strict';

  const $ = s => document.querySelector(s);
  const KEY = 'jk-pocket-finance-v1';
  const CAT_COLORS = {
    Food: '#f59e0b',
    Transport: '#38bdf8',
    Home: '#818cf8',
    Bills: '#f43f5e',
    Shopping: '#ec4899',
    Health: '#10b981',
    Education: '#6366f1',
    Salary: '#2dd4bf',
    Business: '#eab308',
    Other: '#94a3b8'
  };

  function localDate(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function sanitizeDB(value) {
    if (!value || !Array.isArray(value.tx) || !value.budgets || typeof value.budgets !== 'object' || Array.isArray(value.budgets)) {
      return { tx: [], budgets: {} };
    }
    const tx = value.tx.filter(t =>
      t &&
      typeof t.id === 'string' &&
      /^[-a-zA-Z0-9_]{1,100}$/.test(t.id) &&
      /^\d{4}-\d{2}-\d{2}$/.test(t.date) &&
      !Number.isNaN(Date.parse(t.date)) &&
      typeof t.desc === 'string' &&
      typeof t.cat === 'string' &&
      typeof t.pay === 'string' &&
      ['income', 'expense'].includes(t.type) &&
      Number.isFinite(t.amount) &&
      t.amount > 0
    );
    const budgets = {};
    for (const [m, entries] of Object.entries(value.budgets)) {
      if (!/^\d{4}-\d{2}$/.test(m) || !entries || typeof entries !== 'object' || Array.isArray(entries)) continue;
      const clean = {};
      for (const [cat, amt] of Object.entries(entries)) {
        if (typeof cat === 'string' && Number.isFinite(amt) && amt > 0) clean[cat] = amt;
      }
      if (Object.keys(clean).length) budgets[m] = clean;
    }
    return { tx, budgets };
  }

  function loadDB() {
    try {
      return sanitizeDB(JSON.parse(localStorage.getItem(KEY) || '{"tx":[],"budgets":{}}'));
    } catch {
      return { tx: [], budgets: {} };
    }
  }

  const notify = (msg, type = 'info') => {
    if (window.JK && typeof window.JK.toast === 'function') window.JK.toast(msg, type);
    else console.info(msg);
  };

  const money = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n || 0);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let db = loadDB();
  let typeFilter = 'all';
  const now = new Date();
  $('#month').value = localDate(now).slice(0, 7);
  $('#date').value = localDate(now);

  const month = () => $('#month').value || localDate().slice(0, 7);

  function shiftMonth(delta) {
    const [y, m] = month().split('-').map(Number);
    const d = new Date(y, (m - 1) + delta, 1);
    $('#month').value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    draw();
  }

  function save(toastMsg, toastType = 'success') {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
      if (toastMsg) notify(toastMsg, toastType);
    } catch (e) {
      notify('Could not save data. Browser storage may be full.', 'error');
      console.error('Pocket Finance storage error', e);
    }
    draw();
  }

  function drawBreakdown(expenses, totalOut) {
    const el = $('#breakdown');
    $('#chartTotal').textContent = money(totalOut);
    if (!expenses.length || totalOut <= 0) {
      el.innerHTML = '<p class="pf-empty">Add expenses this month to see your category chart.</p>';
      return;
    }
    const totals = {};
    expenses.forEach(t => { totals[t.cat] = (totals[t.cat] || 0) + t.amount; });
    const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
    el.innerHTML = sorted.map(([cat, amt]) => {
      const pct = Math.round((amt / totalOut) * 100);
      const color = CAT_COLORS[cat] || CAT_COLORS.Other;
      return (
        '<div class="pf-bar-row">' +
          '<div class="pf-bar-meta">' +
            '<b><span class="pf-bar-dot" style="background:' + color + '"></span>' + esc(cat) + '</b>' +
            '<span>' + money(amt) + ' · ' + pct + '%</span>' +
          '</div>' +
          '<div class="pf-bar-track"><div class="pf-bar-fill" style="width:' + Math.max(2, pct) + '%;background:' + color + '"></div></div>' +
        '</div>'
      );
    }).join('');
  }

  function draw() {
    const currentMonth = month();
    const monthTx = db.tx.filter(t => t.date.slice(0, 7) === currentMonth);
    const incList = monthTx.filter(t => t.type === 'income');
    const expList = monthTx.filter(t => t.type === 'expense');
    const inc = incList.reduce((s, t) => s + t.amount, 0);
    const out = expList.reduce((s, t) => s + t.amount, 0);
    const bal = inc - out;
    const rate = inc > 0 ? Math.round((bal / inc) * 100) : 0;

    $('#income').textContent = money(inc);
    $('#expenses').textContent = money(out);
    $('#balance').textContent = money(bal);
    $('#rate').textContent = rate + '%';
    $('#incomeCount').textContent = incList.length + (incList.length === 1 ? ' entry' : ' entries');
    $('#expenseCount').textContent = expList.length + (expList.length === 1 ? ' entry' : ' entries');
    $('#balanceHint').textContent = bal >= 0 ? 'Surplus this month' : 'Over spending';
    $('#rateHint').textContent = inc > 0 ? (rate >= 20 ? 'Healthy savings!' : 'Aim for 20%+') : 'Add income to track';

    drawBreakdown(expList, out);

    // Budgets
    const spent = {};
    expList.forEach(t => { spent[t.cat] = (spent[t.cat] || 0) + t.amount; });
    const b = db.budgets[currentMonth] || {};
    const bEntries = Object.entries(b);
    $('#budgetCount').textContent = bEntries.length + ' active';
    $('#budgets').innerHTML = bEntries.length
      ? bEntries.map(([k, v]) => {
          const used = spent[k] || 0;
          const over = used > v;
          const pct = Math.min(100, Math.round((used / v) * 100));
          return (
            '<div class="budgetitem">' +
              '<div class="budgetline">' +
                '<b>' + esc(k) + '</b>' +
                '<div class="budget-actions">' +
                  (over ? '<span class="over-badge">Over!</span>' : '') +
                  '<span>' + money(used) + ' / ' + money(v) + '</span>' +
                  '<button type="button" class="del-budget" data-del-budget="' + esc(k) + '" aria-label="Remove ' + esc(k) + ' budget">×</button>' +
                '</div>' +
              '</div>' +
              '<div class="bar"><i class="' + (over ? 'is-over' : '') + '" style="width:' + pct + '%"></i></div>' +
            '</div>'
          );
        }).join('')
      : '<p class="pf-empty">No budgets set for this month.</p>';

    // Transactions table
    const q = $('#search').value.trim().toLowerCase();
    const list = monthTx
      .filter(t => (typeFilter === 'all' || t.type === typeFilter))
      .filter(t => !q || (t.desc + ' ' + t.cat + ' ' + t.pay).toLowerCase().includes(q))
      .sort((x, y) => y.date.localeCompare(x.date));

    $('#txCount').textContent = list.length + (list.length === 1 ? ' entry shown' : ' entries shown');
    $('#rows').innerHTML = list.length
      ? list.map(t => (
          '<tr>' +
            '<td>' + esc(t.date) + '</td>' +
            '<td><div class="tx-desc"><span>' + esc(t.desc) + '</span><span class="tx-pay">' + esc(t.pay) + '</span></div></td>' +
            '<td>' + esc(t.cat) + '</td>' +
            '<td><span class="tx-type-badge is-' + t.type + '">' + t.type + '</span></td>' +
            '<td class="num ' + (t.type === 'income' ? 'in' : 'out') + '">' + (t.type === 'income' ? '+' : '−') + money(t.amount) + '</td>' +
            '<td><button type="button" class="del" data-id="' + t.id + '" aria-label="Delete transaction">×</button></td>' +
          '</tr>'
        )).join('')
      : '<tr><td colspan="6"><p class="pf-empty">No matching transactions for this month.</p></td></tr>';
  }

  $('#entry').addEventListener('submit', e => {
    e.preventDefault();
    const amount = Number($('#amount').value);
    const desc = $('#desc').value.trim();
    if (!desc || !Number.isFinite(amount) || amount <= 0) {
      notify('Enter a valid description and amount.', 'warning');
      return;
    }
    const txDate = $('#date').value || localDate();
    db.tx.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      type: $('input[name=type]:checked').value,
      desc,
      amount,
      date: txDate,
      cat: $('#category').value,
      pay: $('#payment').value
    });
    if (txDate.slice(0, 7) !== month()) $('#month').value = txDate.slice(0, 7);
    e.target.reset();
    $('#date').value = localDate();
    save('Transaction added');
  });

  $('#budget').addEventListener('submit', e => {
    e.preventDefault();
    const v = Number($('#blimit').value);
    const k = $('#bcat').value;
    if (!Number.isFinite(v) || v <= 0) {
      notify('Enter a valid budget limit.', 'warning');
      return;
    }
    db.budgets[month()] ??= {};
    db.budgets[month()][k] = v;
    $('#blimit').value = '';
    save('Budget saved for ' + k);
  });

  $('#budgets').addEventListener('click', e => {
    const btn = e.target.closest('[data-del-budget]');
    if (!btn) return;
    const cat = btn.dataset.delBudget;
    if (db.budgets[month()]) {
      delete db.budgets[month()][cat];
      if (!Object.keys(db.budgets[month()]).length) delete db.budgets[month()];
      save('Removed ' + cat + ' budget', 'info');
    }
  });

  $('#rows').addEventListener('click', e => {
    const b = e.target.closest('[data-id]');
    if (!b) return;
    db.tx = db.tx.filter(t => t.id !== b.dataset.id);
    save('Transaction deleted', 'info');
  });

  $('#typeFilter').addEventListener('click', e => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    typeFilter = btn.dataset.filter;
    document.querySelectorAll('#typeFilter button').forEach(b => {
      const active = b === btn;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    draw();
  });

  $('#prevMonth').addEventListener('click', () => shiftMonth(-1));
  $('#nextMonth').addEventListener('click', () => shiftMonth(1));
  $('#month').addEventListener('change', draw);
  $('#search').addEventListener('input', draw);

  $('#export').addEventListener('click', () => {
    const a = db.tx.filter(t => t.date.slice(0, 7) === month());
    if (!a.length) {
      notify('No transactions to export for this month.', 'warning');
      return;
    }
    const rows = [
      ['Date', 'Description', 'Category', 'Type', 'Amount INR', 'Payment'],
      ...a.map(t => [t.date, t.desc, t.cat, t.type, t.amount, t.pay])
    ];
    const csv = rows.map(r => r.map(v => {
      let s = String(v ?? '');
      if (/^[\s]*[=+@-]/.test(s)) s = "'" + s;
      return '"' + s.replace(/"/g, '""') + '"';
    }).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pocket-finance-' + month() + '.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    notify('CSV exported for ' + month());
  });

  $('#backupJson').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pocket-finance-backup-' + localDate() + '.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    notify('JSON backup downloaded');
  });

  $('#restoreJson').addEventListener('change', async e => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const clean = sanitizeDB(parsed);
      if (!clean.tx.length && !Object.keys(clean.budgets).length) {
        notify('Backup file has no valid transactions or budgets.', 'warning');
        return;
      }
      db = clean;
      save('Backup restored (' + clean.tx.length + ' entries)');
    } catch {
      notify('Could not read JSON backup file.', 'error');
    }
  });

  draw();
})();