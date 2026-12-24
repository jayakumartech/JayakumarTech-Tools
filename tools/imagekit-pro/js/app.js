(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const LANG_KEY = 'jt-lang';

  let items = [];
  let active = 0;
  let showOriginal = false;
  let lang = 'en';
  let estTimer = null;

  const canvas = $('canvas');
  const ctx = canvas.getContext('2d');

  const toast = (msg, kind = 'info') => {
    if (window.JK && typeof window.JK.toast === 'function') window.JK.toast(msg, kind);
  };
  const fmtKB = bytes => bytes >= 1024 * 1024 ? `${(bytes / 1048576).toFixed(2)} MB` : `${(bytes / 1024).toFixed(1)} KB`;
  const cur = () => items[active] || null;

  const busy = window.JK && window.JK.busy ? window.JK.busy : { show(){}, progress(){}, hide(){} };

  // Decode a single image file into an item object
  function decodeFile(file, idx) {
    return new Promise(resolve => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => resolve({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        file, url, img,
        name: file.name || `pasted-${idx + 1}.png`,
        filter: 'none', brightness: 100, contrast: 100, saturation: 100, blur: 0,
        rotation: 0, flipX: 1, flipY: 1,
        crop: null, outW: img.naturalWidth, outH: img.naturalHeight,
        wmText: '', wmSize: 36, wmColor: '#ffffff', wmOpacity: 55, wmPosition: 'br', wmShadow: true
      });
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    });
  }

  // Add images (background batch decode with progress bar, reveal all at once)
  async function addFiles(list) {
    const valid = [...list].filter(f => f && f.type.startsWith('image/'));
    if (!valid.length) return;
    const total = valid.length;
    const showOverlay = total > 1;
    if (showOverlay) busy.progress(0, total, lang === 'ta' ? 'படங்களைத் தயாரிக்கிறது…' : 'Preparing image previews…');
    let done = 0;
    const loaded = [];
    for (let i = 0; i < total; i++) {
      const item = await decodeFile(valid[i], items.length + i);
      if (item) loaded.push(item);
      done++;
      if (showOverlay) busy.progress(done, total, lang === 'ta' ? 'படங்களைத் தயாரிக்கிறது…' : 'Preparing image previews…');
    }
    if (showOverlay) busy.hide();
    if (!loaded.length) {
      toast('Could not decode the selected image(s).', 'error');
      return;
    }
    items.push(...loaded);
    $('app').hidden = false;
    selectItem(items.length - loaded.length);
    toast(`Loaded ${loaded.length} image${loaded.length > 1 ? 's' : ''}!`, 'success');
  }

  $('chooseBtn').addEventListener('click', () => $('files').click());
  $('addMore').addEventListener('click', () => $('files').click());
  $('files').addEventListener('change', e => { addFiles(e.target.files); e.target.value = ''; });

  const dz = $('dropzone');
  ['dragover', 'dragenter'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('drag'); }));
  ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('drag'); }));
  dz.addEventListener('drop', e => addFiles(e.dataTransfer.files));

  // Clipboard paste support (Ctrl+V)
  document.addEventListener('paste', e => {
    const pasted = [...(e.clipboardData?.items || [])].filter(it => it.type.startsWith('image/')).map(it => it.getAsFile()).filter(Boolean);
    if (pasted.length) {
      if ($('toolScreen').hidden) openTool('compress');
      addFiles(pasted);
    }
  });

  // Step 1 (Hub) -> Step 2 (Focused Tool Screen)
  const toolMeta = {
    compress: { en: 'Compress Image', ta: 'பட அளவைக் குறை', descEn: 'Shrink to exact Target KB (50 / 100 / 200 KB) or quality slider.', descTa: 'Target KB (50 / 100 / 200 KB) அல்லது தரம் மூலம் குறை.', panel: 'export', showTarget: true },
    resize: { en: 'Resize Image', ta: 'அளவு மாற்று', descEn: 'Exact px, % scale, or YouTube / Instagram / WhatsApp presets.', descTa: 'px, % அல்லது YouTube / Instagram / WhatsApp அளவுகள்.', panel: 'crop', block: 'resize' },
    crop: { en: 'Crop Image', ta: 'படத்தை வெட்டு', descEn: '1-click 1:1, 4:3, 16:9, 9:16, 3:2 center crop or exact X/Y.', descTa: '1:1, 4:3, 16:9, 9:16, 3:2 அல்லது துல்லியமான X/Y Crop.', panel: 'crop', block: 'crop' },
    convert: { en: 'Convert Format', ta: 'வடிவம் மாற்று', descEn: 'Switch cleanly between WebP, JPG, and PNG with live preview.', descTa: 'WebP, JPG, PNG இடையே உடனடியாக மாற்றவும்.', panel: 'export', showTarget: false },
    filters: { en: 'Filters & Adjust', ta: 'Filters & வண்ணம்', descEn: 'Brightness, contrast, saturation, blur, B&W, Sepia & Vivid.', descTa: 'பிரகாசம், வேறுபாடு, B&W, Sepia & Vivid filters.', panel: 'edit', block: 'filters' },
    rotate: { en: 'Rotate & Flip', ta: 'சுழற்று & திருப்பு', descEn: 'Turn 90° left/right or mirror horizontally & vertically.', descTa: '90° சுழற்றவும் அல்லது கிடைமட்டம்/செங்குத்தாக திருப்பவும்.', panel: 'edit', block: 'rotate' },
    watermark: { en: 'Watermark Image', ta: 'Watermark சேர்', descEn: 'Add custom text, color, opacity, or diagonal tiled protection.', descTa: 'எழுத்து, நிறம், opacity அல்லது diagonal watermark சேர்.', panel: 'watermark' },
    batch: { en: 'Batch ZIP Export', ta: 'Batch ZIP பதிவிறக்கம்', descEn: 'Process multiple images at once and download as one ZIP.', descTa: 'பல படங்களை ஒரே நேரத்தில் மாற்றி ZIP-ஆக பதிவிறக்கு.', panel: 'export', showTarget: true }
  };
  let currentToolKey = 'compress';

  function updateToolHeader() {
    const m = toolMeta[currentToolKey] || toolMeta.compress;
    $('activeToolTitle').textContent = lang === 'ta' ? m.ta : m.en;
    $('activeToolDesc').textContent = lang === 'ta' ? m.descTa : m.descEn;
  }

  function openTool(key) {
    currentToolKey = toolMeta[key] ? key : 'compress';
    const m = toolMeta[currentToolKey];
    $('hubScreen').hidden = true;
    $('toolScreen').hidden = false;
    ['export', 'crop', 'edit', 'watermark'].forEach(p => { $('panel-' + p).hidden = p !== m.panel; });
    $('targetKbGroup').hidden = m.panel === 'export' && m.showTarget === false;
    $('resizeBlock').hidden = m.panel === 'crop' && m.block !== 'resize';
    $('cropBlock').hidden = m.panel === 'crop' && m.block !== 'crop';
    $('filtersBlock').hidden = m.panel === 'edit' && m.block !== 'filters';
    $('rotateBlock').hidden = m.panel === 'edit' && m.block !== 'rotate';
    updateToolHeader();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  $('hubGrid').addEventListener('click', e => {
    const card = e.target.closest('[data-open]');
    if (card) openTool(card.dataset.open);
  });
  $('backToHub').addEventListener('click', () => {
    $('toolScreen').hidden = true;
    $('hubScreen').hidden = false;
    updateHubBadge();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  $('hubSearch').addEventListener('input', () => {
    const q = $('hubSearch').value.trim().toLowerCase();
    document.querySelectorAll('#hubGrid .ik-tool-card').forEach(card => {
      card.hidden = q ? !card.textContent.toLowerCase().includes(q) : false;
    });
  });

  function updateHubBadge() {
    const b = $('hubQueueBadge');
    b.hidden = !items.length;
    b.textContent = lang === 'ta' ? `${items.length} படங்கள் தயார்` : `${items.length} image${items.length > 1 ? 's' : ''} loaded`;
  }

  function renderQueue() {
    const wrap = $('queue');
    wrap.innerHTML = '';
    updateHubBadge();
    items.forEach((it, i) => {
      const row = document.createElement('div');
      row.className = 'ik-q-item' + (i === active ? ' active' : '');
      const im = document.createElement('img');
      im.src = it.url; im.alt = it.name;
      const lbl = document.createElement('span');
      lbl.textContent = it.name;
      const del = document.createElement('button');
      del.className = 'ik-q-del'; del.type = 'button'; del.textContent = '×';
      del.setAttribute('aria-label', 'Remove image');
      del.onclick = ev => {
        ev.stopPropagation();
        URL.revokeObjectURL(it.url);
        items.splice(i, 1);
        updateHubBadge();
        if (!items.length) {
          $('app').hidden = true;
          return;
        }
        active = Math.min(active, items.length - 1);
        selectItem(active);
      };
      row.append(im, lbl, del);
      row.onclick = () => selectItem(i);
      wrap.append(row);
    });
  }

  function syncControlsFromItem(it) {
    ['brightness', 'contrast', 'saturation', 'blur'].forEach(k => {
      $(k).value = it[k];
      $(k + 'Val').textContent = it[k] + (k === 'blur' ? 'px' : '%');
    });
    $('outW').value = it.outW;
    $('outH').value = it.outH;
    $('cropX').value = it.crop ? it.crop.x : 0;
    $('cropY').value = it.crop ? it.crop.y : 0;
    $('cropW').value = it.crop ? it.crop.w : it.img.naturalWidth;
    $('cropH').value = it.crop ? it.crop.h : it.img.naturalHeight;
    $('wmText').value = it.wmText;
    $('wmSize').value = it.wmSize;
    $('wmColor').value = it.wmColor;
    $('wmOpacity').value = it.wmOpacity;
    $('wmOpacityVal').textContent = it.wmOpacity + '%';
    $('wmPosition').value = it.wmPosition;
    $('wmShadow').checked = it.wmShadow;
    $('imageInfo').textContent = `${it.name} · ${it.img.naturalWidth}×${it.img.naturalHeight} · ${fmtKB(it.file.size)}`;
    $('statOrig').textContent = fmtKB(it.file.size);
  }

  function selectItem(i) {
    active = i;
    const it = cur();
    if (!it) return;
    showOriginal = false;
    $('originalBtn').textContent = lang === 'ta' ? 'மூலப் படம்' : 'Show Original';
    syncControlsFromItem(it);
    renderQueue();
    draw();
    scheduleEstimate();
  }

  function isQuarterTurn(rot) {
    const r = ((rot % 360) + 360) % 360;
    return r === 90 || r === 270;
  }

  function drawWatermark(c, w, h, it) {
    const text = it.wmText.trim();
    if (!text) return;
    const size = Math.max(10, Math.min(240, Number(it.wmSize) || 36)) * Math.max(0.4, w / 1000);
    c.save();
    c.font = `800 ${Math.round(size)}px "DM Sans", "Noto Sans Tamil", system-ui, sans-serif`;
    c.globalAlpha = (Number(it.wmOpacity) || 55) / 100;
    c.fillStyle = it.wmColor || '#ffffff';
    if (it.wmShadow) {
      c.shadowColor = 'rgba(0,0,0,0.65)';
      c.shadowBlur = Math.max(4, size / 4);
      c.shadowOffsetX = 1; c.shadowOffsetY = 2;
    }
    const pad = Math.max(16, size * 0.6);
    if (it.wmPosition === 'tile') {
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.translate(w / 2, h / 2); c.rotate(-Math.PI / 6);
      const stepX = Math.max(180, c.measureText(text).width + 90);
      const stepY = Math.max(120, size * 3.5);
      for (let y = -h; y <= h; y += stepY) {
        for (let x = -w; x <= w; x += stepX) c.fillText(text, x, y);
      }
      c.restore();
      return;
    }
    const tw = c.measureText(text).width;
    let x = pad, y = h - pad;
    if (it.wmPosition === 'br') x = w - tw - pad;
    if (it.wmPosition === 'bl') x = pad;
    if (it.wmPosition === 'tr') { x = w - tw - pad; y = size + pad * 0.5; }
    if (it.wmPosition === 'tl') { x = pad; y = size + pad * 0.5; }
    if (it.wmPosition === 'center') { x = (w - tw) / 2; y = h / 2 + size / 3; }
    c.fillText(text, x, y);
    c.restore();
  }

  function renderToCanvas(targetCanvas, it, outW, outH, useOriginal = false) {
    const src = useOriginal ? { x: 0, y: 0, w: it.img.naturalWidth, h: it.img.naturalHeight } : (it.crop || { x: 0, y: 0, w: it.img.naturalWidth, h: it.img.naturalHeight });
    const quarter = !useOriginal && isQuarterTurn(it.rotation);
    const dw = quarter ? outH : outW;
    const dh = quarter ? outW : outH;
    targetCanvas.width = dw;
    targetCanvas.height = dh;
    const c = targetCanvas.getContext('2d');
    c.save();
    c.clearRect(0, 0, dw, dh);
    c.translate(dw / 2, dh / 2);
    if (!useOriginal) {
      c.rotate((it.rotation * Math.PI) / 180);
      c.scale(it.flipX, it.flipY);
      const extraFilter = it.filter && it.filter !== 'none' ? ` ${it.filter}` : '';
      c.filter = `brightness(${it.brightness}%) contrast(${it.contrast}%) saturate(${it.saturation}%) blur(${it.blur}px)${extraFilter}`;
    }
    c.drawImage(it.img, src.x, src.y, src.w, src.h, -outW / 2, -outH / 2, outW, outH);
    c.restore();
    c.filter = 'none';
    if (!useOriginal && it.wmText) drawWatermark(c, dw, dh, it);
  }

  function draw() {
    const it = cur();
    if (!it) return;
    const src = it.crop || { x: 0, y: 0, w: it.img.naturalWidth, h: it.img.naturalHeight };
    // Keep preview fast by capping preview side at 1200px while preserving aspect ratio
    const scale = Math.min(1, 1200 / Math.max(src.w, src.h));
    const pw = Math.max(1, Math.round(src.w * scale));
    const ph = Math.max(1, Math.round(src.h * scale));
    renderToCanvas(canvas, it, pw, ph, showOriginal);
  }

  // FIXED: uses c.toBlob (HTMLCanvasElement), NOT x.toBlob (Context2D)!
  function makeBlob(it, overrideQuality = null) {
    return new Promise(resolve => {
      try {
        const src = it.crop || { x: 0, y: 0, w: it.img.naturalWidth, h: it.img.naturalHeight };
        let w = Math.max(1, Math.min(12000, Number(it.outW) || src.w));
        let h = Math.max(1, Math.min(12000, Number(it.outH) || src.h));
        if (w * h > 16000000) {
          const s = Math.sqrt(16000000 / (w * h));
          w = Math.max(1, Math.floor(w * s));
          h = Math.max(1, Math.floor(h * s));
        }
        const off = document.createElement('canvas');
        renderToCanvas(off, it, w, h, false);
        const mime = $('format').value;
        const q = overrideQuality !== null ? overrideQuality : (Number($('quality').value) / 100);
        off.toBlob(blob => {
          resolve(blob ? { blob, w: off.width, h: off.height, mime } : null);
        }, mime, q);
      } catch (err) {
        console.error('Export failed', err);
        resolve(null);
      }
    });
  }

  function scheduleEstimate() {
    clearTimeout(estTimer);
    estTimer = setTimeout(async () => {
      const it = cur();
      if (!it) return;
      const r = await makeBlob(it);
      if (!r) return;
      $('statOut').textContent = fmtKB(r.blob.size);
      const diff = ((it.file.size - r.blob.size) / it.file.size) * 100;
      $('statSaved').textContent = diff >= 0 ? `-${diff.toFixed(0)}%` : `+${Math.abs(diff).toFixed(0)}%`;
    }, 240);
  }

  // Target KB binary-search compressor
  async function compressToTargetKB(kb) {
    const it = cur();
    if (!it) return;
    if ($('format').value === 'image/png') {
      $('format').value = 'image/jpeg';
      toast('Switched to JPG for Target KB compression.', 'info');
    }
    const targetBytes = kb * 1024;
    let lo = 0.08, hi = 0.96, best = null;
    busy.progress(0, 8, lang === 'ta' ? `${kb} KB அளவிற்கு சுருக்குகிறது…` : `Compressing to ~${kb} KB…`);
    try {
      for (let i = 0; i < 8; i++) {
        busy.progress(i + 1, 8, lang === 'ta' ? `${kb} KB அளவிற்கு சுருக்குகிறது…` : `Compressing to ~${kb} KB…`);
        const mid = (lo + hi) / 2;
        const r = await makeBlob(it, mid);
        if (!r) break;
        if (r.blob.size <= targetBytes) {
          best = { ...r, q: mid };
          lo = mid;
        } else {
          hi = mid;
          if (!best) best = { ...r, q: mid };
        }
      }
    } finally {
      busy.hide();
    }
    if (!best) { toast('Could not compress image.', 'error'); return; }
    const pct = Math.round(best.q * 100);
    $('quality').value = pct;
    $('qualityVal').textContent = pct + '%';
    $('statOut').textContent = fmtKB(best.blob.size);
    const diff = ((it.file.size - best.blob.size) / it.file.size) * 100;
    $('statSaved').textContent = diff >= 0 ? `-${diff.toFixed(0)}%` : `+${Math.abs(diff).toFixed(0)}%`;
    $('status').textContent = `Target ~${kb} KB reached at ${pct}% quality (${fmtKB(best.blob.size)}).`;
    toast(`Compressed to ${fmtKB(best.blob.size)} (${pct}%)`, 'success');
  }

  // Controls wiring
  ['brightness', 'contrast', 'saturation', 'blur'].forEach(k => {
    $(k).addEventListener('input', () => {
      const it = cur(); if (!it) return;
      it[k] = Number($(k).value);
      $(k + 'Val').textContent = it[k] + (k === 'blur' ? 'px' : '%');
      draw(); scheduleEstimate();
    });
  });
  document.querySelectorAll('[data-filter]').forEach(b => b.addEventListener('click', () => {
    const it = cur(); if (!it) return;
    it.filter = b.dataset.filter; draw(); scheduleEstimate();
  }));
  $('rotateLeft').addEventListener('click', () => { const it = cur(); if (!it) return; it.rotation = (it.rotation - 90) % 360; draw(); scheduleEstimate(); });
  $('rotateRight').addEventListener('click', () => { const it = cur(); if (!it) return; it.rotation = (it.rotation + 90) % 360; draw(); scheduleEstimate(); });
  $('flipH').addEventListener('click', () => { const it = cur(); if (!it) return; it.flipX *= -1; draw(); scheduleEstimate(); });
  $('flipV').addEventListener('click', () => { const it = cur(); if (!it) return; it.flipY *= -1; draw(); scheduleEstimate(); });
  $('resetEdit').addEventListener('click', () => {
    const it = cur(); if (!it) return;
    Object.assign(it, { brightness: 100, contrast: 100, saturation: 100, blur: 0, filter: 'none', rotation: 0, flipX: 1, flipY: 1 });
    syncControlsFromItem(it); draw(); scheduleEstimate();
    toast('Edits reset', 'info');
  });

  $('originalBtn').addEventListener('click', () => {
    showOriginal = !showOriginal;
    $('originalBtn').textContent = showOriginal ? (lang === 'ta' ? 'திருத்திய படம்' : 'Show Edited') : (lang === 'ta' ? 'மூலப் படம்' : 'Show Original');
    draw();
  });

  // Resize & Crop
  $('outW').addEventListener('input', () => {
    const it = cur(); if (!it) return;
    it.outW = Number($('outW').value) || 1;
    if ($('aspectLock').checked) {
      const src = it.crop || { w: it.img.naturalWidth, h: it.img.naturalHeight };
      it.outH = Math.max(1, Math.round(it.outW * (src.h / src.w)));
      $('outH').value = it.outH;
    }
    scheduleEstimate();
  });
  $('outH').addEventListener('input', () => {
    const it = cur(); if (!it) return;
    it.outH = Number($('outH').value) || 1;
    if ($('aspectLock').checked) {
      const src = it.crop || { w: it.img.naturalWidth, h: it.img.naturalHeight };
      it.outW = Math.max(1, Math.round(it.outH * (src.w / src.h)));
      $('outW').value = it.outW;
    }
    scheduleEstimate();
  });
  document.querySelectorAll('[data-scale]').forEach(b => b.addEventListener('click', () => {
    const it = cur(); if (!it) return;
    const s = Number(b.dataset.scale);
    const src = it.crop || { w: it.img.naturalWidth, h: it.img.naturalHeight };
    it.outW = Math.max(1, Math.round(src.w * s));
    it.outH = Math.max(1, Math.round(src.h * s));
    $('outW').value = it.outW; $('outH').value = it.outH;
    scheduleEstimate();
  }));
  $('preset').addEventListener('change', () => {
    const it = cur(); if (!it || !$('preset').value) return;
    const [w, h] = $('preset').value.split('x').map(Number);
    it.outW = w; it.outH = h;
    $('outW').value = w; $('outH').value = h;
    scheduleEstimate();
  });

  document.querySelectorAll('[data-ratio]').forEach(b => b.addEventListener('click', () => {
    const it = cur(); if (!it) return;
    const nw = it.img.naturalWidth, nh = it.img.naturalHeight;
    if (b.dataset.ratio === 'free') {
      it.crop = null; it.outW = nw; it.outH = nh;
      syncControlsFromItem(it); draw(); scheduleEstimate();
      return;
    }
    const [rw, rh] = b.dataset.ratio.split(':').map(Number);
    const targetR = rw / rh;
    let cw = nw, ch = nh;
    if (nw / nh > targetR) cw = Math.round(nh * targetR);
    else ch = Math.round(nw / targetR);
    const x = Math.round((nw - cw) / 2);
    const y = Math.round((nh - ch) / 2);
    it.crop = { x, y, w: cw, h: ch };
    it.outW = cw; it.outH = ch;
    syncControlsFromItem(it); draw(); scheduleEstimate();
    toast(`Cropped to ${b.dataset.ratio}`, 'success');
  }));

  $('fullCrop').addEventListener('click', () => {
    const it = cur(); if (!it) return;
    it.crop = null; it.outW = it.img.naturalWidth; it.outH = it.img.naturalHeight;
    syncControlsFromItem(it); draw(); scheduleEstimate();
  });
  $('applyCrop').addEventListener('click', () => {
    const it = cur(); if (!it) return;
    const x = Number($('cropX').value), y = Number($('cropY').value);
    const w = Number($('cropW').value), h = Number($('cropH').value);
    if (![x, y, w, h].every(Number.isFinite) || x < 0 || y < 0 || w < 1 || h < 1 || x + w > it.img.naturalWidth || y + h > it.img.naturalHeight) {
      toast('Crop area is outside the original image.', 'error');
      return;
    }
    it.crop = { x, y, w, h }; it.outW = w; it.outH = h;
    syncControlsFromItem(it); draw(); scheduleEstimate();
    toast('Crop applied!', 'success');
  });

  // Watermark wiring (saved per image!)
  ['wmText', 'wmSize', 'wmColor', 'wmOpacity', 'wmPosition', 'wmShadow'].forEach(id => {
    const ev = id === 'wmPosition' || id === 'wmShadow' ? 'change' : 'input';
    $(id).addEventListener(ev, () => {
      const it = cur(); if (!it) return;
      it.wmText = $('wmText').value;
      it.wmSize = Number($('wmSize').value) || 36;
      it.wmColor = $('wmColor').value;
      it.wmOpacity = Number($('wmOpacity').value) || 55;
      it.wmPosition = $('wmPosition').value;
      it.wmShadow = $('wmShadow').checked;
      $('wmOpacityVal').textContent = it.wmOpacity + '%';
      draw(); scheduleEstimate();
    });
  });

  // Export wiring
  $('format').addEventListener('change', scheduleEstimate);
  $('quality').addEventListener('input', () => {
    $('qualityVal').textContent = $('quality').value + '%';
    scheduleEstimate();
  });
  document.querySelectorAll('[data-kb]').forEach(b => b.addEventListener('click', () => {
    $('targetKb').value = b.dataset.kb;
    compressToTargetKB(Number(b.dataset.kb));
  }));
  $('applyTargetKb').addEventListener('click', () => {
    const kb = Number($('targetKb').value);
    if (!kb || kb < 10) { toast('Enter a Target KB ≥ 10.', 'warning'); return; }
    compressToTargetKB(kb);
  });

  const extFor = mime => mime === 'image/jpeg' ? 'jpg' : (mime.split('/')[1] || 'png');

  $('downloadOne').addEventListener('click', async () => {
    const it = cur(); if (!it) return;
    const r = await makeBlob(it);
    if (!r) { toast('Export failed. Try smaller dimensions.', 'error'); return; }
    const url = URL.createObjectURL(r.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = it.name.replace(/\.[^.]+$/, '') + `-edited.${extFor(r.mime)}`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2500);
    $('status').textContent = `Downloaded ${r.w}×${r.h} · ${fmtKB(r.blob.size)}`;
    toast(`Exported ${fmtKB(r.blob.size)}!`, 'success');
  });

  $('copyImgBtn').addEventListener('click', async () => {
    const it = cur(); if (!it) return;
    try {
      const off = document.createElement('canvas');
      const src = it.crop || { x: 0, y: 0, w: it.img.naturalWidth, h: it.img.naturalHeight };
      renderToCanvas(off, it, Number(it.outW) || src.w, Number(it.outH) || src.h, false);
      const blob = await new Promise(res => off.toBlob(res, 'image/png'));
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      toast('Image copied to clipboard!', 'success');
    } catch {
      toast('Clipboard image copy not supported here.', 'warning');
    }
  });

  $('downloadAll').addEventListener('click', async () => {
    if (!items.length) return;
    if (items.length === 1) { $('downloadOne').click(); return; }
    busy.progress(0, items.length, lang === 'ta' ? 'ZIP கோப்பு உருவாக்குகிறது…' : 'Preparing batch export…');
    try {
      if (typeof JSZip !== 'undefined') {
        const zip = new JSZip();
        let ok = 0;
        for (let i = 0; i < items.length; i++) {
          busy.progress(i + 1, items.length, lang === 'ta' ? 'படங்களை ZIP-ல் சேர்க்கிறது…' : 'Packing images into ZIP…');
          $('status').textContent = `Processing ${i + 1} / ${items.length}…`;
          const r = await makeBlob(items[i]);
          if (r) {
            zip.file(items[i].name.replace(/\.[^.]+$/, '') + `-edited.${extFor(r.mime)}`, r.blob);
            ok++;
          }
        }
        const zblob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(zblob);
        const a = document.createElement('a');
        a.href = url; a.download = `${(items[0]?.name || 'images').replace(/\.[^.]+$/, '')}-batch-JK.zip`;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 3000);
        $('status').textContent = `ZIP ready (${ok} images · ${fmtKB(zblob.size)})`;
        toast(`Downloaded ${ok} images as ZIP!`, 'success');
      } else {
        for (let i = 0; i < items.length; i++) {
          busy.progress(i + 1, items.length, lang === 'ta' ? 'படங்களைப் பதிவிறக்குகிறது…' : 'Exporting images…');
          const r = await makeBlob(items[i]);
          if (!r) continue;
          const url = URL.createObjectURL(r.blob);
          const a = document.createElement('a');
          a.href = url; a.download = items[i].name.replace(/\.[^.]+$/, '') + `-edited.${extFor(r.mime)}`;
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 2500);
          await new Promise(res => setTimeout(res, 260));
        }
        toast(`Exported ${items.length} images!`, 'success');
      }
    } finally {
      busy.hide();
    }
  });

  // Bilingual toggle
  function applyLang() {
    document.documentElement.lang = lang;
    $('langBtn').textContent = lang === 'en' ? 'தமிழ்' : 'English';
    document.querySelectorAll('[data-en]').forEach(el => {
      el.textContent = lang === 'ta' ? el.dataset.ta : el.dataset.en;
    });
    updateToolHeader();
    updateHubBadge();
  }
  $('langBtn').addEventListener('click', () => {
    lang = lang === 'en' ? 'ta' : 'en';
    try { localStorage.setItem(LANG_KEY, lang); } catch {}
    applyLang();
  });

  try { if (localStorage.getItem(LANG_KEY) === 'ta') lang = 'ta'; } catch {}
  $('yr').textContent = new Date().getFullYear();
  applyLang();
})();
