(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const KEY = 'jk-electricity-tariff-v2';
  const LANG_KEY = 'jt-lang';
  let lang = 'en';

  const PRESETS = {
    tn: { days: 60, fixed: 0, duty: 0, slabs: [{ limit: 100, rate: 0 }, { limit: 200, rate: 2.35 }, { limit: 400, rate: 4.7 }, { limit: 500, rate: 6.3 }, { limit: 600, rate: 8.4 }, { limit: 800, rate: 9.45 }, { limit: 1000, rate: 10.5 }, { limit: 999999, rate: 11.55 }] },
    bescom: { days: 30, fixed: 120, duty: 9, slabs: [{ limit: 100, rate: 4.75 }, { limit: 999999, rate: 7.0 }] },
    msedcl: { days: 30, fixed: 130, duty: 16, slabs: [{ limit: 100, rate: 4.43 }, { limit: 300, rate: 9.64 }, { limit: 500, rate: 12.83 }, { limit: 999999, rate: 14.33 }] },
    sample: { days: 30, fixed: 0, duty: 0, slabs: [{ limit: 100, rate: 1.5 }, { limit: 200, rate: 3.5 }, { limit: 400, rate: 5.5 }, { limit: 999999, rate: 7.0 }] }
  };

  let slabs = PRESETS.tn.slabs.map(x => ({ ...x }));
  const money = n => '₹' + new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  const fmt = n => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n);
  const toast = (m, t = 'info') => window.JK?.toast?.(m, t);

  function renderSlabs() {
    $('slabs').innerHTML = slabs.map((s, i) =>
      `<tr><td><input type="number" min="0.01" step="any" data-i="${i}" data-k="limit" value="${s.limit}"></td>` +
      `<td><input type="number" min="0" step="0.01" data-i="${i}" data-k="rate" value="${s.rate}"></td>` +
      `<td><button class="eb-remove" type="button" data-remove="${i}" aria-label="Remove slab">×</button></td></tr>`
    ).join('');
  }

  function readSlabs() {
    document.querySelectorAll('#slabs input').forEach(e => {
      slabs[Number(e.dataset.i)][e.dataset.k] = e.value.trim() === '' ? NaN : Number(e.value);
    });
  }

  function validSlabs() {
    let prev = 0;
    return slabs.length > 0 && slabs.every(s => {
      const ok = Number.isFinite(s.limit) && s.limit > prev && Number.isFinite(s.rate) && s.rate >= 0;
      prev = s.limit;
      return ok;
    });
  }

  function calc(showErrorToast = false) {
    readSlabs();
    const prev = Number($('previous').value);
    const curr = Number($('current').value);
    const days = Number($('days').value);
    const fixed = Number($('fixed').value);
    const duty = Number($('duty').value);
    const other = Number($('other').value);
    if (![prev, curr, days, fixed, duty, other].every(Number.isFinite) || prev < 0 || curr < prev || days < 1 || days > 366 || fixed < 0 || duty < 0 || duty > 100 || other < 0 || !validSlabs()) {
      $('status').textContent = 'Check readings, charges, and increasing tariff slab limits.';
      if (showErrorToast) toast('Check readings and slab limits.', 'error');
      return false;
    }
    const units = curr - prev;
    let lower = 0, left = units, energy = 0, lines = [];
    for (const s of slabs) {
      const count = Math.max(0, Math.min(left, s.limit - lower));
      if (count > 0) {
        const cost = count * s.rate;
        energy += cost;
        lines.push(`${fmt(count)} units × ${money(s.rate)} = ${money(cost)}`);
        left -= count;
      }
      lower = s.limit;
      if (left <= 0) break;
    }
    if (left > 0) {
      $('status').textContent = 'Last tariff slab does not cover your usage. Increase its upper limit.';
      if (showErrorToast) toast('Increase the last slab upper limit.', 'warning');
      return false;
    }
    const tax = (energy + fixed) * (duty / 100);
    const total = energy + fixed + tax + other;
    $('grand').textContent = money(total);
    $('units').textContent = `${fmt(units)} kWh`;
    $('energy').textContent = money(energy);
    $('fixedOut').textContent = money(fixed);
    $('dutyOut').textContent = money(tax);
    $('otherOut').textContent = money(other);
    $('avg').textContent = units ? money(total / units) : '—';
    $('breakdown').textContent = (lines.length ? lines.join('\n') : 'No units consumed') +
      `\nFixed charge: ${money(fixed)}\nDuty / tax (${duty}%): ${money(tax)}\nOther charges: ${money(other)}`;
    $('status').textContent = lang === 'ta' ? 'மதிப்பீடு புதுப்பிக்கப்பட்டது.' : 'Estimate updated. Verify rates on your official bill.';
    return true;
  }

  document.querySelectorAll('[data-preset]').forEach(btn => btn.addEventListener('click', () => {
    const p = PRESETS[btn.dataset.preset];
    if (!p) return;
    document.querySelectorAll('[data-preset]').forEach(b => b.classList.toggle('active', b === btn));
    $('days').value = p.days;
    $('fixed').value = p.fixed;
    $('duty').value = p.duty;
    slabs = p.slabs.map(x => ({ ...x }));
    renderSlabs();
    calc();
    toast(`Loaded ${btn.textContent} preset`, 'success');
  }));

  ['previous', 'current', 'days', 'fixed', 'duty', 'other'].forEach(id => $(id).addEventListener('input', () => calc(false)));
  $('calculate').addEventListener('click', () => { if (calc(true)) toast('Bill estimated!', 'success'); });
  $('reset').addEventListener('click', () => {
    Object.entries({ previous: 1250, current: 1650, days: 60, fixed: 0, duty: 0, other: 0 }).forEach(([k, v]) => { $(k).value = v; });
    calc();
    toast('Reset to defaults', 'info');
  });
  $('slabs').addEventListener('input', e => { if (e.target.matches('input')) calc(false); });
  $('slabs').addEventListener('click', e => {
    const b = e.target.closest('[data-remove]');
    if (!b || slabs.length <= 1) return;
    slabs.splice(Number(b.dataset.remove), 1);
    renderSlabs();
    calc(false);
  });
  $('addSlab').addEventListener('click', () => {
    readSlabs();
    const last = slabs.at(-1);
    slabs.push({ limit: (last?.limit || 0) + 100, rate: last?.rate || 0 });
    renderSlabs();
  });
  $('saveSlabs').addEventListener('click', () => {
    readSlabs();
    if (!validSlabs()) { toast('Fix slab limits and rates first.', 'error'); return; }
    try { localStorage.setItem(KEY, JSON.stringify(slabs)); toast('Tariff saved locally!', 'success'); }
    catch { toast('Could not save tariff.', 'error'); }
  });
  $('print').addEventListener('click', () => window.print());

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

  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (Array.isArray(saved) && saved.length) slabs = saved;
    if (localStorage.getItem(LANG_KEY) === 'ta') lang = 'ta';
  } catch {}
  $('year').textContent = new Date().getFullYear();
  renderSlabs();
  applyLang();
  calc(false);
})();