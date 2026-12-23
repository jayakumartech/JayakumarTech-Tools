(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const c = $('c');
  const ctx = c.getContext('2d');
  const notify = (msg, type = 'info') => {
    if (window.JK && typeof window.JK.toast === 'function') window.JK.toast(msg, type);
  };

  const presets = [
    { name: 'India Passport (3.5×4.5 cm)', w: 413, h: 531, kb: 50, bg: '#ffffff', tag: 'Passport' },
    { name: 'TNPSC / SSC Photo', w: 200, h: 230, kb: 50, bg: '#ffffff', tag: 'Exam' },
    { name: 'UPSC / NEET Photo', w: 350, h: 450, kb: 100, bg: '#ffffff', tag: 'Exam' },
    { name: 'PAN Card Photo (2.5×3.5 cm)', w: 213, h: 213, kb: 30, bg: '#ffffff', tag: 'PAN' },
    { name: 'OCI / US Visa (2×2 in)', w: 600, h: 600, kb: 240, bg: '#ffffff', tag: 'Visa' },
    { name: 'Exam Signature (TNPSC/SSC)', w: 350, h: 150, kb: 20, bg: '#ffffff', tag: 'Sign', sig: true },
    { name: 'PAN Card Signature', w: 400, h: 200, kb: 30, bg: '#ffffff', tag: 'Sign', sig: true },
    { name: 'Custom Size', w: 413, h: 531, kb: 50, bg: '#ffffff', tag: 'Custom' }
  ];

  let im = null;
  let fileName = 'photo';
  let activePreset = 0;
  let lang = 'en';
  let estTimer = null;

  function localDateStr() {
    const d = new Date();
    return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
  }

  $('stripDate').value = localDateStr();

  function renderPresets() {
    $('presets').innerHTML = presets.map((p, i) => (
      '<button type="button" class="preset-btn' + (i === activePreset ? ' active' : '') + '" data-i="' + i + '">' +
        '<strong>' + p.name + '</strong>' +
        '<small>' + p.w + ' × ' + p.h + ' px · max ' + p.kb + ' KB</small>' +
      '</button>'
    )).join('');
  }

  $('presets').addEventListener('click', e => {
    const b = e.target.closest('[data-i]');
    if (!b) return;
    activePreset = +b.dataset.i;
    const p = presets[activePreset];
    $('w').value = p.w;
    $('h').value = p.h;
    $('targetKb').value = p.kb;
    $('bg').value = p.bg;
    $('sigEnhance').checked = !!p.sig;
    $('presetBadge').textContent = p.tag;
    renderPresets();
    draw();
  });

  function updateEstimate() {
    if (!im) {
      $('estSize').textContent = '— KB';
      $('estSize').className = 'ff-chip ff-size-chip';
      return;
    }
    clearTimeout(estTimer);
    estTimer = setTimeout(() => {
      c.toBlob(blob => {
        if (!blob) return;
        const kb = blob.size / 1024;
        const target = Math.max(5, Number($('targetKb').value) || 0);
        const chip = $('estSize');
        chip.textContent = kb.toFixed(1) + ' KB';
        chip.className = 'ff-chip ff-size-chip ' + (target && kb > target ? 'is-over' : 'is-ok');
      }, $('fmt').value, +$('q').value / 100);
    }, 90);
  }

  function applySignatureClean(w, h) {
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      if (lum > 185) {
        d[i] = d[i + 1] = d[i + 2] = 255;
      } else {
        const dark = Math.max(0, Math.round(lum * 0.45));
        d[i] = dark;
        d[i + 1] = dark;
        d[i + 2] = Math.min(255, dark + 25);
      }
      d[i + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
  }

  function draw() {
    $('zoomOut').textContent = $('zoom').value + '%';
    $('panXOut').textContent = $('panX').value;
    $('panYOut').textContent = $('panY').value;
    $('qOut').textContent = $('q').value + '%';
    $('stripFields').hidden = !$('useStrip').checked;

    if (!im) return;

    const w = Math.round(Math.max(10, Math.min(5000, Number($('w').value) || 413)));
    const h = Math.round(Math.max(10, Math.min(5000, Number($('h').value) || 531)));
    c.width = w;
    c.height = h;

    const bg = $('bg').value;
    if (bg !== 'original') {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.clearRect(0, 0, w, h);
    }

    const useStrip = $('useStrip').checked;
    const stripH = useStrip ? Math.max(36, Math.round(h * 0.17)) : 0;
    const photoH = Math.max(1, h - stripH);

    const fit = $('fitMode').value;
    const zoom = (+$('zoom').value) / 100;
    const panX = (+$('panX').value) / 100;
    const panY = (+$('panY').value) / 100;

    const baseScale = fit === 'contain'
      ? Math.min(w / im.width, photoH / im.height)
      : Math.max(w / im.width, photoH / im.height);
    const scale = baseScale * zoom;
    const drawW = im.width * scale;
    const drawH = im.height * scale;

    const offsetX = (w - drawW) / 2 + panX * Math.max(0, (drawW - w) / 2 + (fit === 'contain' ? w * 0.25 : 0));
    const offsetY = (photoH - drawH) / 2 + panY * Math.max(0, (drawH - photoH) / 2 + (fit === 'contain' ? photoH * 0.25 : 0));

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, photoH);
    ctx.clip();
    ctx.drawImage(im, offsetX, offsetY, drawW, drawH);
    ctx.restore();

    if ($('sigEnhance').checked) {
      applySignatureClean(w, photoH);
    }

    if (useStrip) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, photoH, w, stripH);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = Math.max(1, Math.round(w * 0.004));
      ctx.beginPath();
      ctx.moveTo(0, photoH);
      ctx.lineTo(w, photoH);
      ctx.stroke();

      const nameText = $('stripName').value.trim().toUpperCase();
      const dateText = $('stripDate').value.trim();
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const fs = Math.max(10, Math.round(stripH * (nameText && dateText ? 0.34 : 0.44)));
      ctx.font = `700 ${fs}px "DM Sans", Arial, sans-serif`;
      if (nameText && dateText) {
        ctx.fillText(nameText, w / 2, photoH + stripH * 0.32, w - 12);
        ctx.font = `600 ${Math.max(9, Math.round(fs * 0.88))}px "DM Sans", Arial, sans-serif`;
        ctx.fillText('DOP: ' + dateText, w / 2, photoH + stripH * 0.72, w - 12);
      } else {
        ctx.fillText(nameText || (dateText ? 'DOP: ' + dateText : 'NAME / DATE'), w / 2, photoH + stripH / 2, w - 12);
      }
    }

    c.style.display = 'block';
    $('empty').style.display = 'none';
    $('meta').textContent = `${im.width} × ${im.height} px source  →  ${w} × ${h} px output`;
    $('sourceMeta').textContent = `${im.width} × ${im.height}`;
    $('export').disabled = $('sheet').disabled = $('resetCrop').disabled = false;
    updateEstimate();
  }

  function loadFile(f) {
    if (!f || !f.type.startsWith('image/')) {
      notify('Please choose a valid image file (JPG, PNG, WebP).', 'warning');
      return;
    }
    fileName = f.name.replace(/\.[^.]+$/, '') || 'photo';
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      im = img;
      URL.revokeObjectURL(url);
      draw();
      $('status').textContent = 'Image ready. Adjust zoom, crop or target KB and download.';
      notify('Image loaded', 'success');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      $('status').textContent = 'Could not load image.';
      notify('Could not open this image file.', 'error');
    };
    img.src = url;
  }

  $('file').addEventListener('change', e => loadFile(e.target.files?.[0]));
  const dropZone = $('dropZone');
  dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag'); });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag'));
  dropZone.addEventListener('drop', e => { e.preventDefault(); dropZone.classList.remove('drag'); loadFile(e.dataTransfer.files?.[0]); });

  ['w', 'h', 'targetKb', 'fmt', 'fitMode', 'bg', 'zoom', 'panX', 'panY', 'q', 'sigEnhance', 'useStrip', 'stripName', 'stripDate'].forEach(id => {
    $(id).addEventListener('input', draw);
    $(id).addEventListener('change', draw);
  });

  $('resetCrop').addEventListener('click', () => {
    $('zoom').value = 100;
    $('panX').value = 0;
    $('panY').value = 0;
    $('q').value = 90;
    $('sigEnhance').checked = false;
    $('useStrip').checked = false;
    draw();
    notify('Crop and filters reset', 'info');
  });

  function save(blob, n) {
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = n;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 1500);
  }

  function toBlobPromise(mime, quality) {
    return new Promise(resolve => c.toBlob(resolve, mime, quality));
  }

  // Binary-search JPEG compression to hit target max KB automatically!
  $('export').addEventListener('click', async () => {
    if (!im) return;
    const fmt = $('fmt').value;
    const targetBytes = (Math.max(5, Number($('targetKb').value) || 0)) * 1024;
    let blob = await toBlobPromise(fmt, +$('q').value / 100);
    if (fmt === 'image/jpeg' && targetBytes && blob && blob.size > targetBytes) {
      let lo = 0.12, hi = +$('q').value / 100, best = blob;
      for (let i = 0; i < 8; i++) {
        const mid = (lo + hi) / 2;
        const candidate = await toBlobPromise('image/jpeg', mid);
        if (!candidate) break;
        if (candidate.size <= targetBytes) {
          best = candidate;
          lo = mid;
        } else {
          hi = mid;
        }
      }
      if (best.size > targetBytes) {
        const lowest = await toBlobPromise('image/jpeg', 0.12);
        if (lowest && lowest.size < best.size) best = lowest;
      }
      blob = best;
    }
    if (!blob) {
      notify('Export failed. Try a smaller dimension.', 'error');
      return;
    }
    const ext = fmt === 'image/png' ? 'png' : 'jpg';
    const outName = `${fileName}-${c.width}x${c.height}.${ext}`;
    save(blob, outName);
    const kb = (blob.size / 1024).toFixed(1);
    $('status').textContent = `Downloaded ${outName} (${kb} KB)`;
    notify(`Exported ${kb} KB`, 'success');
  });

  // 4x6 printable sheet (12 passport photos at 300 DPI: 1200x1800)
  $('sheet').addEventListener('click', () => {
    if (!im) return;
    const s = document.createElement('canvas');
    s.width = 1200;
    s.height = 1800;
    const z = s.getContext('2d');
    z.fillStyle = '#ffffff';
    z.fillRect(0, 0, 1200, 1800);
    const cw = 360, ch = 390, g = 30;
    z.strokeStyle = '#e2e8f0';
    z.lineWidth = 2;
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 3; col++) {
        const k = Math.min(cw / c.width, ch / c.height);
        const pw = c.width * k, ph = c.height * k;
        const px = g + col * (cw + g) + (cw - pw) / 2;
        const py = g + r * (ch + g) + (ch - ph) / 2;
        z.drawImage(c, px, py, pw, ph);
        z.strokeRect(px, py, pw, ph);
      }
    }
    s.toBlob(b => {
      if (!b) { notify('Could not create 4×6 sheet.', 'error'); return; }
      save(b, `${fileName}-4x6-sheet.jpg`);
      $('status').textContent = `4×6 sheet downloaded (12 photos, ${(b.size / 1024).toFixed(0)} KB).`;
      notify('4×6 print sheet downloaded!', 'success');
    }, 'image/jpeg', 0.94);
  });

  $('lang').addEventListener('click', () => {
    lang = lang === 'en' ? 'ta' : 'en';
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-en][data-ta]').forEach(el => { el.textContent = el.dataset[lang]; });
    $('lang').textContent = lang === 'en' ? 'தமிழ்' : 'English';
  });

  renderPresets();
})();