(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const LANG_KEY = 'jt-lang';
  let lang = 'en';
  let activeCat = 'Area';

  const groups = {
    Area: { 'ft²': 0.09290304, 'm²': 1, 'yd²': 0.83612736, cent: 40.468564224, ground: 222.967296, guntha: 101.17141056, kuzhi: 13.37803776, acre: 4046.8564224, hectare: 10000, 'km²': 1e6 },
    Length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254 },
    Weight: { kg: 1, g: 0.001, mg: 0.000001, sovereign: 0.008, tola: 0.0116638038, quintal: 100, tonne: 1000, lb: 0.45359237, oz: 0.028349523125 },
    Volume: { L: 1, mL: 0.001, 'm³': 1000, 'cm³': 0.001, galUS: 3.785411784, galUK: 4.54609, 'ft³': 28.316846592 },
    Speed: { 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704, knot: 0.514444444 },
    Temperature: { C: 'temp', F: 'temp', K: 'temp' },
    Time: { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800 },
    Data: { bit: 1, byte: 8, KB: 8000, MB: 8e6, GB: 8e9, TB: 8e12 }
  };

  const labels = {
    'ft²': 'Square Foot (sq ft)', 'm²': 'Square Meter (m²)', 'yd²': 'Square Yard (sq yd)',
    cent: 'Cent (435.6 sq ft)', ground: 'Ground (2,400 sq ft · TN)', guntha: 'Guntha (1,089 sq ft)', kuzhi: 'Kuzhi (144 sq ft · TN)',
    acre: 'Acre (100 cents)', hectare: 'Hectare', 'km²': 'Square Kilometer',
    m: 'Meter (m)', km: 'Kilometer (km)', cm: 'Centimeter (cm)', mm: 'Millimeter (mm)', mi: 'Mile (mi)', yd: 'Yard (yd)', ft: 'Foot (ft)', in: 'Inch (in)',
    kg: 'Kilogram (kg)', g: 'Gram (g)', mg: 'Milligram (mg)', sovereign: 'Sovereign / Pavan (8 g)', tola: 'Tola (11.66 g)', quintal: 'Quintal (100 kg)', tonne: 'Metric Tonne', lb: 'Pound (lb)', oz: 'Ounce (oz)',
    L: 'Liter (L)', mL: 'Milliliter (mL)', 'm³': 'Cubic Meter', 'cm³': 'Cubic Centimeter', galUS: 'US Gallon', galUK: 'UK Gallon', 'ft³': 'Cubic Foot',
    'm/s': 'Meter/second', 'km/h': 'Kilometer/hour', mph: 'Mile/hour', knot: 'Knot',
    C: 'Celsius (°C)', F: 'Fahrenheit (°F)', K: 'Kelvin (K)',
    second: 'Second', minute: 'Minute', hour: 'Hour', day: 'Day', week: 'Week',
    bit: 'Bit', byte: 'Byte', KB: 'Kilobyte (KB)', MB: 'Megabyte (MB)', GB: 'Gigabyte (GB)', TB: 'Terabyte (TB)'
  };

  const cats = Object.keys(groups);
  const toast = (m, t = 'info') => window.JK?.toast?.(m, t);

  function renderTabs() {
    $('catTabs').innerHTML = cats.map(c => `<button type="button" data-cat="${c}" class="${c === activeCat ? 'active' : ''}">${c}</button>`).join('');
  }

  function loadUnits(fromVal = null, toVal = null) {
    const u = Object.keys(groups[activeCat]);
    ['from', 'to'].forEach(id => {
      const sel = $(id);
      sel.innerHTML = '';
      u.forEach(x => sel.add(new Option(labels[x] || x, x)));
    });
    if (fromVal && u.includes(fromVal)) $('from').value = fromVal;
    if (toVal && u.includes(toVal)) $('to').value = toVal;
    else if (u.length > 1) $('to').selectedIndex = activeCat === 'Area' ? 3 : 1;
  }

  function convert(v, a, b, cat) {
    if (cat === 'Temperature') {
      const c = a === 'C' ? v : a === 'F' ? (v - 32) * 5 / 9 : v - 273.15;
      return b === 'C' ? c : b === 'F' ? c * 9 / 5 + 32 : c + 273.15;
    }
    return v * groups[cat][a] / groups[cat][b];
  }

  const fmt = n => Number.isFinite(n) ? new Intl.NumberFormat('en-IN', { maximumSignificantDigits: 8 }).format(n) : '—';

  function calc() {
    const raw = $('value').value.trim();
    const v = Number(raw);
    if (!raw || !Number.isFinite(v)) { $('result').textContent = '—'; return; }
    $('result').textContent = `${fmt(convert(v, $('from').value, $('to').value, activeCat))} ${$('to').value}`;
  }

  $('catTabs').addEventListener('click', e => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    activeCat = b.dataset.cat;
    renderTabs(); loadUnits(); calc();
  });
  $('from').addEventListener('change', calc);
  $('to').addEventListener('change', calc);
  $('value').addEventListener('input', calc);
  $('swap').addEventListener('click', () => {
    const tmp = $('from').value; $('from').value = $('to').value; $('to').value = tmp; calc();
  });
  $('copy').addEventListener('click', () => {
    const t = $('result').textContent;
    if (t === '—') return;
    window.JK?.copy ? window.JK.copy(t, 'Result copied!') : toast(t, 'success');
  });
  $('reset').addEventListener('click', () => {
    activeCat = 'Area'; $('value').value = '1'; renderTabs(); loadUnits('ground', 'ft²'); calc();
  });

  const quick = [
    ['1 Ground → sq ft', 'Area', 1, 'ground', 'ft²'],
    ['1 Cent → sq ft', 'Area', 1, 'cent', 'ft²'],
    ['1 Acre → Cents', 'Area', 1, 'acre', 'cent'],
    ['1 Sovereign (Pavan) → g', 'Weight', 1, 'sovereign', 'g'],
    ['1 Tola → g', 'Weight', 1, 'tola', 'g'],
    ['1 km → miles', 'Length', 1, 'km', 'mi'],
    ['100°F → °C', 'Temperature', 100, 'F', 'C'],
    ['1 GB → MB', 'Data', 1, 'GB', 'MB']
  ];
  quick.forEach(([title, cat, v, a, b]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.innerHTML = `<strong>${title}</strong><small>${cat}</small>`;
    btn.onclick = () => { activeCat = cat; renderTabs(); loadUnits(a, b); $('value').value = v; calc(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    $('quick').appendChild(btn);
  });

  const refs = [
    ['TN Land', '1 Ground = 2,400 sq ft'],
    ['TN Land', '1 Cent = 435.6 sq ft'],
    ['TN Land', '1 Acre = 100 Cents'],
    ['Gold (India)', '1 Sovereign (Pavan) = 8 g'],
    ['Gold (India)', '1 Tola = 11.6638 g'],
    ['Metric', '1 Hectare = 10,000 m²'],
    ['Length', '1 km = 1,000 m'],
    ['Data', '1 byte = 8 bits']
  ];
  refs.forEach(([h, t]) => {
    const d = document.createElement('div');
    d.className = 'uc-ref-item';
    d.innerHTML = `<b>${h}</b>${t}`;
    $('reference').appendChild(d);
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
  renderTabs();
  loadUnits('ground', 'ft²');
  applyLang();
  calc();
})();