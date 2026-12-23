(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const HIST_KEY = 'jkt_smart_qr_history_v2';
  const LANG_KEY = 'jt-lang';

  let type = 'upi';
  let lang = 'en';
  let lastPayload = '';
  let lastLabel = '';
  let lastMeta = {};
  let customLogoImg = null;
  let debounceTimer = null;

  const toast = (msg, kind = 'info') => {
    if (window.JK && typeof window.JK.toast === 'function') window.JK.toast(msg, kind);
  };

  const schema = {
    upi: [
      ['name', 'Payee / Shop Name', 'கடை / பெறுநர் பெயர்', 'text', 'e.g. Sri Murugan Stores'],
      ['vpa', 'UPI ID / VPA *', 'UPI ID / VPA *', 'text', 'e.g. shopname@okaxis'],
      ['amount', 'Amount (₹, optional)', 'தொகை (₹, விருப்பம்)', 'number', 'Leave blank for any amount'],
      ['note', 'Note / Ref (optional)', 'குறிப்பு (விருப்பம்)', 'text', 'e.g. Invoice #104']
    ],
    review: [
      ['revName', 'Business / Shop Name', 'கடை / நிறுவனப் பெயர்', 'text', 'e.g. Sri Murugan Stores'],
      ['revInput', 'Google Review Link or Place ID *', 'Google ரிவ்யூ லிங்க் அல்லது Place ID *', 'text', 'https://g.page/r/.../review  OR  ChIJ...'],
      ['revCta', 'Prompt Text (optional)', 'வழிகாட்டும் உரை (விருப்பம்)', 'text', 'e.g. Loved our service? Rate us 5 stars!']
    ],
    url: [
      ['url', 'Website URL *', 'இணையதள முகவரி *', 'url', 'https://example.com']
    ],
    whatsapp: [
      ['waPhone', 'WhatsApp Number *', 'WhatsApp எண் *', 'tel', 'e.g. 9876543210 (+91 auto)'],
      ['waMsg', 'Prefilled Message (optional)', 'செய்தி (விருப்பம்)', 'textarea', 'Hi! I saw your QR code.']
    ],
    wifi: [
      ['ssid', 'Wi-Fi Name (SSID) *', 'Wi-Fi பெயர் (SSID) *', 'text', 'e.g. Home_Fiber_5G'],
      ['password', 'Password', 'கடவுச்சொல்', 'text', 'Leave blank for Open network'],
      ['security', 'Security Type', 'பாதுகாப்பு வகை', 'select', ''],
      ['hidden', 'Hidden network?', 'மறைக்கப்பட்ட நெட்வொர்க்?', 'checkbox', '']
    ],
    contact: [
      ['name', 'Full Name *', 'முழுப் பெயர் *', 'text', 'e.g. Karthik Raja'],
      ['phone', 'Phone Number', 'தொலைபேசி எண்', 'tel', '+91 98765 43210'],
      ['email', 'Email (optional)', 'மின்னஞ்சல் (விருப்பம்)', 'email', 'name@example.com'],
      ['org', 'Business / Org (optional)', 'நிறுவனம் (விருப்பம்)', 'text', 'Company Name'],
      ['url', 'Website (optional)', 'இணையதளம் (விருப்பம்)', 'url', 'https://example.com']
    ],
    text: [
      ['text', 'Text / Message *', 'உரை / செய்தி *', 'textarea', 'Type any text, address, or note…']
    ],
    email: [
      ['email', 'Email Address *', 'மின்னஞ்சல் முகவரி *', 'email', 'hello@example.com'],
      ['subject', 'Subject (optional)', 'தலைப்பு (விருப்பம்)', 'text', 'Subject line'],
      ['body', 'Message (optional)', 'செய்தி (விருப்பம்)', 'textarea', 'Your message…']
    ],
    phone: [
      ['phone', 'Phone Number *', 'தொலைபேசி எண் *', 'tel', '+91 98765 43210']
    ],
    sms: [
      ['smsPhone', 'Mobile Number *', 'மொபைல் எண் *', 'tel', '+91 98765 43210'],
      ['smsBody', 'SMS Message (optional)', 'SMS செய்தி (விருப்பம்)', 'textarea', 'Message text…']
    ],
    geo: [
      ['lat', 'Latitude *', 'அட்சரேகை (Latitude) *', 'text', 'e.g. 13.0827'],
      ['lng', 'Longitude *', 'தீர்க்கரேகை (Longitude) *', 'text', 'e.g. 80.2707'],
      ['geoLabel', 'Place Name (optional)', 'இடத்தின் பெயர் (விருப்பம்)', 'text', 'e.g. Chennai Central']
    ]
  };

  const val = id => ($(id)?.value || '').trim();

  function renderFields(presetValues = null) {
    const items = schema[type] || [];
    $('fields').innerHTML = items.map(([id, en, ta, inputType, ph]) => {
      const label = lang === 'ta' ? ta : en;
      if (inputType === 'textarea') {
        return `<label class="qr-field"><span>${label}</span><textarea id="${id}" placeholder="${ph}"></textarea></label>`;
      }
      if (inputType === 'select') {
        return `<label class="qr-field"><span>${label}</span><select id="${id}"><option value="WPA">WPA / WPA2 / WPA3</option><option value="WEP">WEP</option><option value="nopass">Open (No Password)</option></select></label>`;
      }
      if (inputType === 'checkbox') {
        return `<label class="qr-field-inline"><input id="${id}" type="checkbox"><span>${label}</span></label>`;
      }
      const extra = inputType === 'number' ? ' min="1" max="10000000" step="0.01" inputmode="decimal"' : '';
      return `<label class="qr-field"><span>${label}</span><input id="${id}" type="${inputType}" placeholder="${ph}"${extra}></label>`;
    }).join('');

    $('upiPresets').hidden = type !== 'upi';

    if (presetValues) {
      Object.entries(presetValues).forEach(([k, v]) => {
        const el = $(k);
        if (!el) return;
        if (el.type === 'checkbox') el.checked = !!v;
        else el.value = v;
      });
    }

    $('fields').querySelectorAll('input, textarea, select').forEach(el => {
      el.addEventListener('input', scheduleGenerate);
      el.addEventListener('change', scheduleGenerate);
    });
  }

  function collectValues() {
    const out = {};
    (schema[type] || []).forEach(([id, , , inputType]) => {
      const el = $(id);
      if (!el) return;
      out[id] = inputType === 'checkbox' ? el.checked : el.value.trim();
    });
    return out;
  }

  function buildPayload() {
    if (type === 'upi') {
      const pa = val('vpa');
      if (!pa || !pa.includes('@')) throw new Error(lang === 'ta' ? 'சரியான UPI ID உள்ளிடவும் (எ.கா. name@bank)' : 'Enter a valid UPI ID (e.g. name@bank)');
      let x = `upi://pay?pa=${encodeURIComponent(pa)}`;
      const pn = val('name');
      if (pn) x += `&pn=${encodeURIComponent(pn)}`;
      const amRaw = val('amount');
      let amNum = '';
      if (amRaw) {
        const n = Number(amRaw);
        if (!Number.isFinite(n) || n <= 0 || n > 10000000) throw new Error('Enter a valid amount between ₹1 and ₹1,00,00,000.');
        amNum = n.toFixed(2);
        x += `&am=${amNum}`;
      }
      x += '&cu=INR';
      const tn = val('note');
      if (tn) x += `&tn=${encodeURIComponent(tn)}`;
      lastLabel = pn || pa;
      lastMeta = { title: pn || 'Pay via UPI', sub: pa, amount: amNum ? `₹${amNum}` : '', caption: $('caption').value.trim() || 'Scan to Pay with any UPI App', eyebrow: 'ACCEPTED HERE' };
      return x;
    }

    if (type === 'review') {
      const raw = val('revInput');
      if (!raw) {
        throw new Error(lang === 'ta' ? 'Google Review லிங்க் அல்லது Place ID உள்ளிடவும்.' : 'Enter your Google Review link or Place ID (ChIJ...).');
      }
      let reviewUrl = raw;
      if (/^ChIJ[A-Za-z0-9_-]{10,}$/.test(raw)) {
        reviewUrl = `https://search.google.com/local/writereview?placeid=${encodeURIComponent(raw)}`;
      } else {
        if (!/^https?:\/\//i.test(reviewUrl)) reviewUrl = 'https://' + reviewUrl;
        new URL(reviewUrl);
      }
      const bName = val('revName') || 'Review Us on Google';
      const cta = val('revCta') || 'Scan to Leave a Google Review';
      lastLabel = bName;
      lastMeta = {
        title: bName,
        sub: '',
        amount: '',
        caption: $('caption').value.trim() || cta,
        eyebrow: 'GOOGLE REVIEW',
        stars: true
      };
      return reviewUrl;
    }

    if (type === 'url') {
      let u = val('url');
      if (!u) throw new Error('Enter a website URL.');
      if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
      new URL(u);
      lastLabel = u.replace(/^https?:\/\//i, '').slice(0, 36);
      lastMeta = { title: lastLabel, sub: u, amount: '', caption: $('caption').value.trim() || 'Scan to Visit Website', eyebrow: 'WEBSITE LINK' };
      return u;
    }

    if (type === 'whatsapp') {
      let digits = val('waPhone').replace(/\D/g, '');
      if (digits.length === 10) digits = '91' + digits;
      if (digits.length < 10) throw new Error('Enter a valid WhatsApp phone number.');
      const msg = val('waMsg');
      const url = `https://wa.me/${digits}` + (msg ? `?text=${encodeURIComponent(msg)}` : '');
      lastLabel = '+' + digits;
      lastMeta = { title: 'WhatsApp Us', sub: '+' + digits, amount: '', caption: $('caption').value.trim() || 'Scan to Chat on WhatsApp', eyebrow: 'WHATSAPP' };
      return url;
    }

    if (type === 'wifi') {
      const ssid = val('ssid');
      if (!ssid) throw new Error('Enter Wi-Fi network name (SSID).');
      const sec = val('security') || 'WPA';
      const esc = s => s.replace(/([\\;,:"])/g, '\\$1');
      const passPart = sec === 'nopass' ? '' : `P:${esc(val('password'))};`;
      const hidden = $('hidden')?.checked ? 'true' : 'false';
      lastLabel = ssid;
      lastMeta = { title: ssid, sub: sec === 'nopass' ? 'Open Wi-Fi' : `Security: ${sec}`, amount: '', caption: $('caption').value.trim() || 'Scan to Connect Wi-Fi', eyebrow: 'FREE WI-FI' };
      return `WIFI:T:${sec};S:${esc(ssid)};${passPart}H:${hidden};;`;
    }

    if (type === 'contact') {
      const name = val('name'), phone = val('phone');
      if (!name && !phone) throw new Error('Enter a name or phone number.');
      const clean = s => s.replace(/[\r\n]/g, ' ').trim();
      const parts = ['BEGIN:VCARD', 'VERSION:3.0'];
      if (name) parts.push(`FN:${clean(name)}`);
      if (phone) parts.push(`TEL:${clean(phone)}`);
      if (val('email')) parts.push(`EMAIL:${clean(val('email'))}`);
      if (val('org')) parts.push(`ORG:${clean(val('org'))}`);
      if (val('url')) parts.push(`URL:${clean(val('url'))}`);
      parts.push('END:VCARD');
      lastLabel = name || phone;
      lastMeta = { title: name || 'Contact Card', sub: phone || val('email'), amount: '', caption: $('caption').value.trim() || 'Scan to Save Contact', eyebrow: 'VCARD CONTACT' };
      return parts.join('\n');
    }

    if (type === 'text') {
      const t = val('text');
      if (!t) throw new Error('Enter some text.');
      lastLabel = t.slice(0, 34);
      lastMeta = { title: 'Scan for Info', sub: '', amount: '', caption: $('caption').value.trim() || 'Scan to Read Text', eyebrow: 'TEXT NOTE' };
      return t;
    }

    if (type === 'email') {
      const e = val('email');
      if (!e || !e.includes('@')) throw new Error('Enter a valid email address.');
      const params = new URLSearchParams();
      if (val('subject')) params.set('subject', val('subject'));
      if (val('body')) params.set('body', val('body'));
      const qs = params.toString();
      lastLabel = e;
      lastMeta = { title: 'Email Us', sub: e, amount: '', caption: $('caption').value.trim() || 'Scan to Send Email', eyebrow: 'EMAIL' };
      return `mailto:${e}` + (qs ? `?${qs}` : '');
    }

    if (type === 'phone') {
      const p = val('phone');
      if (!p) throw new Error('Enter a phone number.');
      lastLabel = p;
      lastMeta = { title: 'Call Us', sub: p, amount: '', caption: $('caption').value.trim() || 'Scan to Call', eyebrow: 'PHONE' };
      return `tel:${p}`;
    }

    if (type === 'sms') {
      const p = val('smsPhone');
      if (!p) throw new Error('Enter a mobile number.');
      const b = val('smsBody');
      lastLabel = p;
      lastMeta = { title: 'Send SMS', sub: p, amount: '', caption: $('caption').value.trim() || 'Scan to Send SMS', eyebrow: 'SMS' };
      return `smsto:${p}${b ? ':' + b : ''}`;
    }

    if (type === 'geo') {
      const lat = val('lat'), lng = val('lng');
      if (!lat || !lng || Number.isNaN(Number(lat)) || Number.isNaN(Number(lng))) {
        throw new Error('Enter valid latitude and longitude.');
      }
      const lbl = val('geoLabel');
      lastLabel = lbl || `${lat}, ${lng}`;
      lastMeta = { title: lbl || 'Location', sub: `${lat}, ${lng}`, amount: '', caption: $('caption').value.trim() || 'Scan to Open Maps', eyebrow: 'LOCATION' };
      return `geo:${lat},${lng}${lbl ? '?q=' + encodeURIComponent(lbl) : ''}`;
    }

    return '';
  }

  // Contrast ratio helper for scannability check
  function lum(hex) {
    const c = hex.replace('#', '');
    const rgb = [0, 2, 4].map(i => {
      const v = parseInt(c.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }
  function updateContrast(fg, bg) {
    const l1 = lum(fg), l2 = lum(bg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const badge = $('contrastBadge');
    badge.hidden = false;
    if (l1 > l2) {
      badge.textContent = 'Inverted colors (may fail scan)';
      badge.className = 'qr-badge warn';
    } else if (ratio < 3.5) {
      badge.textContent = `Low contrast (${ratio.toFixed(1)}:1)`;
      badge.className = 'qr-badge warn';
    } else {
      badge.textContent = `Scannable (${ratio.toFixed(1)}:1)`;
      badge.className = 'qr-badge';
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCenterBadge(ctx, cx, cy, badgeSize, fg, bg) {
    let kind = $('badge').value;
    if (kind === 'none') return;
    if (kind === 'auto') {
      if (type === 'upi') kind = 'upi';
      else if (type === 'review') kind = 'review';
      else if (type === 'wifi') kind = 'wifi';
      else if (type === 'whatsapp') kind = 'wa';
      else return;
    }

    const pad = Math.round(badgeSize * 0.14);
    ctx.save();
    roundRect(ctx, cx - badgeSize / 2 - pad, cy - badgeSize / 2 - pad, badgeSize + pad * 2, badgeSize + pad * 2, Math.round(badgeSize * 0.24));
    ctx.fillStyle = bg;
    ctx.fill();

    if (kind === 'custom' && customLogoImg) {
      roundRect(ctx, cx - badgeSize / 2, cy - badgeSize / 2, badgeSize, badgeSize, Math.round(badgeSize * 0.18));
      ctx.clip();
      ctx.drawImage(customLogoImg, cx - badgeSize / 2, cy - badgeSize / 2, badgeSize, badgeSize);
      ctx.restore();
      return;
    }

    if (kind === 'upi' || kind === 'review' || kind === 'wifi' || kind === 'wa') {
      const color = kind === 'wa' ? '#16a34a' : kind === 'wifi' ? '#0284c7' : kind === 'review' ? '#1d4ed8' : fg;
      roundRect(ctx, cx - badgeSize / 2, cy - badgeSize / 2, badgeSize, badgeSize, Math.round(badgeSize * 0.2));
      ctx.fillStyle = color;
      ctx.fill();
      ctx.fillStyle = kind === 'review' ? '#facc15' : '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (kind === 'upi') {
        ctx.font = `900 ${Math.round(badgeSize * 0.64)}px "DM Sans", sans-serif`;
        ctx.fillText('₹', cx, cy + badgeSize * 0.04);
      } else if (kind === 'review') {
        ctx.font = `900 ${Math.round(badgeSize * 0.62)}px "DM Sans", sans-serif`;
        ctx.fillText('★', cx, cy + badgeSize * 0.05);
      } else if (kind === 'wifi') {
        ctx.font = `800 ${Math.round(badgeSize * 0.34)}px "DM Sans", sans-serif`;
        ctx.fillText('WiFi', cx, cy + badgeSize * 0.02);
      } else {
        ctx.font = `800 ${Math.round(badgeSize * 0.34)}px "DM Sans", sans-serif`;
        ctx.fillText('WA', cx, cy + badgeSize * 0.02);
      }
    }
    ctx.restore();
  }

  function composeCanvas(srcCanvas, fg, bg) {
    const outSize = parseInt($('size').value, 10) || 512;
    const margin = Math.round((parseInt($('margin').value, 10) || 32) * (outSize / 512));
    const caption = $('caption').value.trim();
    const captionH = caption ? Math.round(outSize * 0.12) : 0;

    const totalW = outSize + margin * 2;
    const totalH = outSize + margin * 2 + captionH;
    const c = $('previewCanvas');
    c.width = totalW;
    c.height = totalH;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, totalW, totalH);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(srcCanvas, margin, margin, outSize, outSize);
    ctx.imageSmoothingEnabled = true;

    const badgeVal = $('badge').value;
    if (badgeVal !== 'none') {
      drawCenterBadge(ctx, totalW / 2, margin + outSize / 2, Math.round(outSize * 0.17), fg, bg);
    }

    if (caption) {
      const barY = margin + outSize + Math.round(margin * 0.25);
      const barH = captionH;
      const barW = outSize;
      roundRect(ctx, margin, barY - Math.round(margin * 0.15), barW, barH, Math.round(barH * 0.28));
      ctx.fillStyle = fg;
      ctx.fill();
      ctx.fillStyle = bg;
      ctx.font = `800 ${Math.round(outSize * 0.056)}px "DM Sans", "Noto Sans Tamil", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(caption, totalW / 2, barY - Math.round(margin * 0.15) + barH / 2 + 1);
    }
    c.hidden = false;
    $('qrPlaceholder').hidden = true;
  }

  function setStatus(msg, cls = '') {
    const el = $('status');
    el.textContent = msg;
    el.className = 'qr-status' + (cls ? ' ' + cls : '');
  }

  function setActionsEnabled(enabled) {
    ['download', 'printStandee', 'copy', 'shareBtn'].forEach(id => { $(id).disabled = !enabled; });
    $('payloadWrap').hidden = !enabled;
  }

  function generate(saveToHist = false) {
    try {
      if (typeof QRCode === 'undefined') {
        throw new Error('QR library could not load. Check your internet connection.');
      }
      const content = buildPayload();
      const fg = $('fg').value;
      const bg = $('bg').value;
      const eccKey = $('badge').value !== 'none' ? 'H' : $('ecc').value;
      if ($('badge').value !== 'none' && $('ecc').value !== 'H') {
        $('ecc').value = 'H';
      }

      const hidden = $('qrHidden');
      hidden.innerHTML = '';
      new QRCode(hidden, {
        text: content,
        width: 512,
        height: 512,
        colorDark: fg,
        colorLight: bg,
        correctLevel: QRCode.CorrectLevel[eccKey] || QRCode.CorrectLevel.H
      });

      const srcCanvas = hidden.querySelector('canvas');
      if (!srcCanvas) throw new Error('Could not render QR canvas.');

      composeCanvas(srcCanvas, fg, bg);
      updateContrast(fg, bg);

      lastPayload = content;
      $('payloadText').textContent = content;
      setActionsEnabled(true);
      setStatus(lang === 'ta' ? 'QR குறியீடு தயார்!' : 'QR code ready!', 'ok');
      if (saveToHist) pushHistory(type, lastLabel, collectValues());
    } catch (e) {
      $('previewCanvas').hidden = true;
      $('qrPlaceholder').hidden = false;
      $('contrastBadge').hidden = true;
      lastPayload = '';
      setActionsEnabled(false);
      setStatus(e.message, 'err');
    }
  }

  function scheduleGenerate() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => generate(false), 180);
  }

  // History
  function loadHistory() {
    try { return JSON.parse(localStorage.getItem(HIST_KEY) || '[]'); } catch { return []; }
  }
  function pushHistory(t, label, values) {
    if (!label) return;
    const list = loadHistory().filter(it => !(it.type === t && it.label === label));
    list.unshift({ id: Date.now().toString(36), type: t, label, values });
    try { localStorage.setItem(HIST_KEY, JSON.stringify(list.slice(0, 12))); } catch {}
    renderHistory();
  }
  function renderHistory() {
    const list = loadHistory();
    const wrap = $('historyList');
    if (!list.length) {
      wrap.innerHTML = `<p class="qr-history-empty">${lang === 'ta' ? 'இன்னும் QR சேமிக்கப்படவில்லை. Download அல்லது Print செய்ததும் இங்கே சேமிக்கப்படும்.' : 'No saved QR codes yet. Downloaded or printed QRs appear here automatically.'}</p>`;
      return;
    }
    wrap.innerHTML = list.map(it => `
      <div class="qr-history-item">
        <div class="qr-history-meta" data-load="${it.id}">
          <strong>${it.label.replace(/</g, '&lt;')}</strong>
          <small>${it.type}</small>
        </div>
        <button class="qr-history-del" type="button" data-del="${it.id}" aria-label="Delete">×</button>
      </div>
    `).join('');
  }

  $('historyList').addEventListener('click', e => {
    const del = e.target.closest('[data-del]');
    if (del) {
      const next = loadHistory().filter(it => it.id !== del.dataset.del);
      localStorage.setItem(HIST_KEY, JSON.stringify(next));
      renderHistory();
      return;
    }
    const load = e.target.closest('[data-load]');
    if (load) {
      const item = loadHistory().find(it => it.id === load.dataset.load);
      if (!item) return;
      type = item.type;
      document.querySelectorAll('#types button').forEach(b => {
        const active = b.dataset.type === type;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderFields(item.values);
      generate(false);
      toast('Loaded from history', 'success');
    }
  });
  $('clearHistory').addEventListener('click', () => {
    localStorage.removeItem(HIST_KEY);
    renderHistory();
    toast('History cleared', 'info');
  });

  // Tab switch
  $('types').addEventListener('click', e => {
    const b = e.target.closest('[data-type]');
    if (!b) return;
    type = b.dataset.type;
    document.querySelectorAll('#types button').forEach(x => {
      const active = x === b;
      x.classList.toggle('active', active);
      x.setAttribute('aria-selected', String(active));
    });
    $('caption').value = '';
    renderFields();
    setActionsEnabled(false);
    lastPayload = '';
    $('previewCanvas').hidden = true;
    $('qrPlaceholder').hidden = false;
    $('contrastBadge').hidden = true;
    setStatus(lang === 'ta' ? 'விவரங்களை உள்ளிடவும்.' : 'Enter details to generate live QR.');
  });

  // Quick UPI amount chips
  $('upiPresets').addEventListener('click', e => {
    const b = e.target.closest('[data-amt]');
    if (!b || type !== 'upi') return;
    const amtInput = $('amount');
    if (amtInput) {
      amtInput.value = b.dataset.amt;
      scheduleGenerate();
    }
    $('upiPresets').querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
  });

  // Color presets
  document.querySelector('.qr-presets').addEventListener('click', e => {
    const b = e.target.closest('[data-fg]');
    if (!b) return;
    $('fg').value = b.dataset.fg;
    $('bg').value = b.dataset.bg;
    if (lastPayload) generate(false);
  });

  ['fg', 'bg', 'size', 'margin', 'ecc', 'caption'].forEach(id => {
    $(id).addEventListener('input', () => { if (lastPayload || val('vpa') || val('url') || val('ssid') || val('text')) scheduleGenerate(); });
    $(id).addEventListener('change', () => { if (lastPayload || val('vpa') || val('url') || val('ssid') || val('text')) generate(false); });
  });

  $('badge').addEventListener('change', () => {
    $('logoUploadWrap').hidden = $('badge').value !== 'custom';
    if (lastPayload) generate(false);
  });

  $('logoFile').addEventListener('change', () => {
    const file = $('logoFile').files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        customLogoImg = img;
        $('badge').value = 'custom';
        if (lastPayload) generate(false);
        toast('Logo applied!', 'success');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  $('clearLogo').addEventListener('click', () => {
    customLogoImg = null;
    $('logoFile').value = '';
    $('badge').value = 'none';
    $('logoUploadWrap').hidden = true;
    if (lastPayload) generate(false);
  });

  $('generate').addEventListener('click', () => generate(true));
  $('resetBtn').addEventListener('click', () => {
    $('caption').value = '';
    $('fg').value = '#0f172a';
    $('bg').value = '#ffffff';
    renderFields();
    $('previewCanvas').hidden = true;
    $('qrPlaceholder').hidden = false;
    $('contrastBadge').hidden = true;
    setActionsEnabled(false);
    setStatus('');
    toast('Form reset', 'info');
  });

  $('download').addEventListener('click', () => {
    const c = $('previewCanvas');
    if (c.hidden || !lastPayload) return;
    const a = document.createElement('a');
    const safeName = (lastLabel || 'smart-qr').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32);
    a.download = `jk-qr-${type}-${safeName}.png`;
    a.href = c.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    a.remove();
    pushHistory(type, lastLabel, collectValues());
    toast('PNG downloaded!', 'success');
  });

  $('printStandee').addEventListener('click', () => {
    const c = $('previewCanvas');
    if (c.hidden || !lastPayload) return;
    $('printEyebrow').textContent = lastMeta.eyebrow || 'SCAN ME';
    $('printTitle').textContent = lastMeta.title || 'Scan QR';
    $('printStars').hidden = !lastMeta.stars;
    $('printSub').textContent = lastMeta.sub || '';
    $('printCaption').textContent = lastMeta.caption || '';
    $('printAmount').hidden = !lastMeta.amount;
    $('printAmount').textContent = lastMeta.amount || '';
    $('printQrImg').src = c.toDataURL('image/png');
    document.querySelector('.qr-print-apps').style.display = type === 'upi' ? 'flex' : 'none';
    pushHistory(type, lastLabel, collectValues());
    setTimeout(() => window.print(), 120);
  });

  $('copy').addEventListener('click', async () => {
    if (!lastPayload) return;
    if (window.JK && typeof window.JK.copy === 'function') {
      window.JK.copy(lastPayload, 'QR data copied!');
    } else {
      try { await navigator.clipboard.writeText(lastPayload); toast('QR data copied!', 'success'); }
      catch { toast('Clipboard unavailable', 'error'); }
    }
  });

  $('shareBtn').addEventListener('click', async () => {
    const c = $('previewCanvas');
    if (c.hidden || !lastPayload) return;
    if (navigator.share && c.toBlob) {
      c.toBlob(async blob => {
        if (!blob) return;
        const file = new File([blob], 'smart-qr-india.png', { type: 'image/png' });
        try {
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ title: lastLabel || 'Smart QR India', files: [file] });
          } else {
            await navigator.share({ title: lastLabel || 'Smart QR India', text: lastPayload });
          }
        } catch {}
      }, 'image/png');
    } else {
      toast('Share not supported here — use Download PNG.', 'info');
    }
  });

  // Bilingual toggle
  function applyLang() {
    document.documentElement.lang = lang;
    $('lang').textContent = lang === 'en' ? 'தமிழ்' : 'English';
    document.querySelectorAll('[data-en]').forEach(el => {
      el.textContent = lang === 'ta' ? el.dataset.ta : el.dataset.en;
    });
    const prev = collectValues();
    renderFields(prev);
    renderHistory();
    if (lastPayload) {
      setStatus(lang === 'ta' ? 'QR குறியீடு தயார்!' : 'QR code ready!', 'ok');
    } else if ($('status').classList.contains('err')) {
      // Leave validation error visible
    } else if ($('status').textContent.trim()) {
      setStatus(lang === 'ta' ? 'விவரங்களை உள்ளிடவும்.' : 'Enter details to generate live QR.');
    }
  }

  $('lang').addEventListener('click', () => {
    lang = lang === 'en' ? 'ta' : 'en';
    try { localStorage.setItem(LANG_KEY, lang); } catch {}
    applyLang();
  });

  try {
    if (localStorage.getItem(LANG_KEY) === 'ta') lang = 'ta';
  } catch {}
  $('yr').textContent = new Date().getFullYear();
  applyLang();
})();