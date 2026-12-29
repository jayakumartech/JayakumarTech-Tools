(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  let files = [];
  let mode = 'compress';
  let resultUrls = [];

  function revokeResultUrls() {
    while (resultUrls.length) {
      try { URL.revokeObjectURL(resultUrls.pop()); } catch {}
    }
  }
  function clearResults() {
    revokeResultUrls();
    $('resultBox').innerHTML = '';
  }

  const fmtBytes = b => {
    if (!b || b <= 0) return '0 B';
    const u = ['B', 'KB', 'MB', 'GB'];
    const i = Math.min(u.length - 1, Math.floor(Math.log(b) / Math.log(1024)));
    return (b / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 2) + ' ' + u[i];
  };
  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const baseName = name => (name || 'archive').replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'archive';
  const levelLabel = l => l === 0 ? '0 (Store / No Compression)' : l <= 3 ? `${l} (Fast)` : l <= 6 ? `${l} (Balanced)` : l < 9 ? `${l} (Strong)` : '9 (Maximum)';

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function addResultItem(label, meta, blob, filename) {
    const url = URL.createObjectURL(blob);
    resultUrls.push(url);
    const div = document.createElement('div');
    div.className = 'uz-part';
    const info = document.createElement('div');
    info.className = 'uz-part-info';
    const nameEl = document.createElement('span');
    nameEl.className = 'uz-part-name';
    nameEl.title = String(label || '');
    nameEl.textContent = String(label || '');
    const metaEl = document.createElement('small');
    metaEl.className = 'uz-part-meta';
    metaEl.textContent = String(meta || '');
    info.appendChild(nameEl);
    info.appendChild(metaEl);

    const link = document.createElement('a');
    link.className = 'uz-dl-btn';
    link.href = url;
    link.download = filename;
    link.setAttribute('aria-label', `Download ${filename}`);
    link.textContent = 'Download ↓';

    div.appendChild(info);
    div.appendChild(link);
    $('resultBox').appendChild(div);
  }

  function getChunkBytes() {
    const val = Math.max(0.1, Number($('partSize').value) || 5);
    return Math.max(64 * 1024, Math.round(val * ($('partUnit').value === 'KB' ? 1024 : 1024 * 1024)));
  }

  function updateSummary() {
    const total = files.reduce((s, f) => s + f.size, 0);
    $('origOut').textContent = fmtBytes(total);
    $('countOut').textContent = String(files.length);
    if (files.length && mode === 'split') {
      const target = files[0];
      $('partsOut').textContent = String(Math.ceil(target.size / getChunkBytes()));
    } else {
      $('partsOut').textContent = files.length ? '1' : '—';
    }
    if (files.length && !$('zipName').value.trim()) {
      $('zipName').placeholder = baseName(files[0].name) + '-JK.zip';
    }
    $('fileList').innerHTML = files.map((f, i) =>
      `<div class="uz-file"><span class="uz-file-name" title="${esc(f.name)}">${esc(f.name)}</span><span class="uz-file-meta"><span class="uz-file-size">${fmtBytes(f.size)}</span><button type="button" class="uz-del" data-i="${i}" aria-label="Remove ${esc(f.name)}">×</button></span></div>`
    ).join('');
    $('fileList').querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => {
      files.splice(Number(b.dataset.i), 1);
      updateSummary();
    }));
  }

  function clearAll() {
    files = [];
    $('fileInput').value = '';
    clearResults();
    $('newOut').textContent = '—';
    $('savedOut').textContent = '—';
    updateSummary();
  }

  function addFiles(list) {
    const incoming = [...(list || [])];
    if (!incoming.length) return;
    files.push(...incoming);
    updateSummary();
    window.JK?.toast?.(`${incoming.length} file(s) added`);
  }

  // Tabs
  document.querySelectorAll('[data-tab]').forEach(btn => btn.addEventListener('click', () => {
    mode = btn.dataset.tab;
    document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b === btn));
    $('panelCompress').hidden = mode !== 'compress';
    $('panelSplit').hidden = mode !== 'split';
    $('panelExtract').hidden = mode !== 'extract';
    clearResults();
    updateSummary();
  }));

  // Dropzone
  const dz = $('dropZone'), fi = $('fileInput');
  dz.addEventListener('click', () => fi.click());
  dz.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fi.click(); } });
  dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('is-drag'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('is-drag'));
  dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('is-drag'); addFiles(e.dataTransfer?.files); });
  fi.addEventListener('change', e => { addFiles(e.target.files); fi.value = ''; });

  $('levelRange').addEventListener('input', () => { $('levelLbl').textContent = levelLabel(Number($('levelRange').value)); });
  $('optImg').addEventListener('change', () => { $('imgOpts').hidden = !$('optImg').checked; });
  ['partSize', 'partUnit'].forEach(id => $(id).addEventListener('input', updateSummary));
  document.querySelectorAll('[data-mb]').forEach(b => b.addEventListener('click', () => {
    $('partSize').value = b.dataset.mb;
    $('partUnit').value = 'MB';
    document.querySelectorAll('[data-mb]').forEach(x => x.classList.toggle('active', x === b));
    updateSummary();
  }));
  ['clearBtn', 'clearBtn2', 'clearBtn3'].forEach(id => $(id).addEventListener('click', clearAll));

  async function maybeOptimizeImage(file) {
    if (!$('optImg').checked || !/^image\/(jpeg|png|webp)$/i.test(file.type)) return { name: file.name, data: file };
    try {
      const q = Math.max(0.1, Math.min(0.95, (Number($('imgQuality').value) || 72) / 100));
      const maxW = Number($('imgMaxW').value) || 0;
      const bmp = await createImageBitmap(file);
      const scale = maxW > 0 && bmp.width > maxW ? maxW / bmp.width : 1;
      const cw = Math.max(1, Math.round(bmp.width * scale));
      const ch = Math.max(1, Math.round(bmp.height * scale));
      const cv = document.createElement('canvas');
      cv.width = cw; cv.height = ch;
      cv.getContext('2d').drawImage(bmp, 0, 0, cw, ch);
      if (typeof bmp.close === 'function') bmp.close();
      const outType = file.type === 'image/png' ? 'image/webp' : file.type;
      const blob = await new Promise(r => cv.toBlob(r, outType, q));
      if (blob && blob.size < file.size) {
        const ext = outType === 'image/webp' ? '.webp' : file.name.match(/\.[^.]+$/)?.[0] || '.jpg';
        return { name: file.name.replace(/\.[^.]+$/, '') + ext, data: blob };
      }
    } catch {}
    return { name: file.name, data: file };
  }

  // Mode 1: Compress -> Single ZIP
  $('compressBtn').addEventListener('click', async () => {
    if (!files.length) return window.JK?.toast?.('Please add at least one file', 'error');
    if (!window.JSZip) return window.JK?.toast?.('ZIP engine still loading — check connection', 'error');
    clearResults();
    const level = Number($('levelRange').value);
    const origTotal = files.reduce((s, f) => s + f.size, 0);
    let busyDone = false;
    window.JK?.busy?.show?.('Compressing files into ZIP…', 5);
    try {
      const zip = new window.JSZip();
      for (let i = 0; i < files.length; i++) {
        window.JK?.busy?.progress?.(i + 1, files.length + 1, `Adding ${files[i].name}…`);
        const item = await maybeOptimizeImage(files[i]);
        zip.file(item.name, item.data, {
          compression: level === 0 ? 'STORE' : 'DEFLATE',
          compressionOptions: { level: level || 1 }
        });
      }
      const blob = await zip.generateAsync({
        type: 'blob',
        compression: level === 0 ? 'STORE' : 'DEFLATE',
        compressionOptions: { level: level || 1 }
      }, meta => {
        if (!busyDone) window.JK?.busy?.show?.('Generating ZIP archive…', Math.round(meta.percent));
      });
      const rawName = $('zipName').value.trim();
      const outName = rawName
        ? (rawName.toLowerCase().endsWith('.zip') ? rawName : rawName + '.zip')
        : baseName(files[0].name) + (files.length > 1 ? `-${files.length}files` : '') + '-JK.zip';
      const savedPct = origTotal > 0 ? ((1 - blob.size / origTotal) * 100) : 0;
      $('newOut').textContent = fmtBytes(blob.size);
      $('savedOut').textContent = savedPct >= 0 ? `${savedPct.toFixed(1)}% smaller` : `+${Math.abs(savedPct).toFixed(1)}% (ZIP header)`;
      addResultItem(outName, `${fmtBytes(blob.size)} · ${files.length} file(s)`, blob, outName);
      busyDone = true;
      window.JK?.busy?.hide?.();
      downloadBlob(blob, outName);
      window.JK?.toast?.('ZIP ready & downloaded!', 'success');
    } catch (e) {
      window.JK?.toast?.('Compression failed: ' + (e?.message || e), 'error');
    } finally {
      busyDone = true;
      window.JK?.busy?.hide?.();
    }
  });

  // Mode 2: Custom-Size Split ZIP
  $('splitBtn').addEventListener('click', async () => {
    if (!files.length) return window.JK?.toast?.('Please upload a file to split', 'error');
    if (!window.JSZip) return window.JK?.toast?.('ZIP engine still loading', 'error');
    const file = files[0];
    const chunkBytes = getChunkBytes();
    const totalParts = Math.ceil(file.size / chunkBytes);
    if (totalParts > 50) return window.JK?.toast?.(`Too many parts (${totalParts}). Increase part size.`, 'error');
    clearResults();
    const level = Number($('splitLevel').value);
    const bname = baseName(file.name);
    let outTotal = 0;

    window.JK?.busy?.show?.(`Splitting into ${totalParts} ZIP part(s)…`, 5);
    try {
      for (let i = 0; i < totalParts; i++) {
        const start = i * chunkBytes;
        const slice = file.slice(start, Math.min(file.size, start + chunkBytes));
        const partNo = String(i + 1).padStart(2, '0');
        const zip = new window.JSZip();
        zip.file(`${file.name}.part${partNo}`, slice, {
          compression: level === 0 ? 'STORE' : 'DEFLATE',
          compressionOptions: { level: level || 1 }
        });
        zip.file('jk-split-manifest.json', JSON.stringify({
          originalName: file.name,
          mimeType: file.type || 'application/octet-stream',
          totalSize: file.size,
          partIndex: i + 1,
          totalParts
        }));
        const blob = await zip.generateAsync({
          type: 'blob',
          compression: level === 0 ? 'STORE' : 'DEFLATE',
          compressionOptions: { level: level || 1 }
        });
        outTotal += blob.size;
        const partFile = `${bname}.part${partNo}-JK.zip`;
        addResultItem(partFile, `Part ${i + 1}/${totalParts} · ${fmtBytes(blob.size)}`, blob, partFile);
        window.JK?.busy?.progress?.(i + 1, totalParts, `Created part ${i + 1} / ${totalParts}`);
      }
      $('newOut').textContent = fmtBytes(outTotal);
      $('partsOut').textContent = String(totalParts);
      const savedPct = file.size > 0 ? ((1 - outTotal / file.size) * 100) : 0;
      $('savedOut').textContent = savedPct >= 0 ? `${savedPct.toFixed(1)}% smaller` : `+${Math.abs(savedPct).toFixed(1)}%`;
      window.JK?.toast?.(`Created ${totalParts} ZIP part(s)! Tap Download on each part.`, 'success');
    } catch (e) {
      window.JK?.toast?.('Split failed: ' + (e?.message || e), 'error');
    } finally {
      window.JK?.busy?.hide?.();
    }
  });

  // Mode 3: Join Split Parts OR Extract Standard ZIP
  $('extractBtn').addEventListener('click', async () => {
    if (!files.length) return window.JK?.toast?.('Upload split .zip parts or a .zip file', 'error');
    if (!window.JSZip) return window.JK?.toast?.('ZIP engine still loading', 'error');
    clearResults();
    window.JK?.busy?.show?.('Reading ZIP archive(s)…', 10);
    try {
      // Check if these are JK split-zip parts
      const parts = [];
      let meta = null;
      for (let i = 0; i < files.length; i++) {
        window.JK?.busy?.progress?.(i + 1, files.length, `Inspecting ${files[i].name}…`);
        const z = await window.JSZip.loadAsync(files[i]);
        const mf = z.file('jk-split-manifest.json');
        if (mf) {
          const m = JSON.parse(await mf.async('string'));
          meta = m;
          const payloadName = Object.keys(z.files).find(k => k !== 'jk-split-manifest.json' && !z.files[k].dir);
          if (payloadName) {
            parts.push({ index: m.partIndex, data: await z.files[payloadName].async('uint8array') });
          }
        }
      }
      if (meta && parts.length) {
        parts.sort((a, b) => a.index - b.index);
        const merged = new Blob(parts.map(p => p.data), { type: meta.mimeType || 'application/octet-stream' });
        $('newOut').textContent = fmtBytes(merged.size);
        $('savedOut').textContent = `${parts.length}/${meta.totalParts} parts joined`;
        addResultItem(meta.originalName, `Rejoined · ${fmtBytes(merged.size)}`, merged, meta.originalName);
        downloadBlob(merged, meta.originalName);
        window.JK?.toast?.(parts.length === meta.totalParts ? 'Original file rejoined!' : `Warning: ${parts.length}/${meta.totalParts} parts present`, parts.length === meta.totalParts ? 'success' : 'info');
        return;
      }
      // Otherwise extract standard ZIP(s)
      let extracted = 0, outSize = 0;
      for (const f of files) {
        const z = await window.JSZip.loadAsync(f);
        for (const name of Object.keys(z.files)) {
          const entry = z.files[name];
          if (entry.dir) continue;
          const blob = await entry.async('blob');
          outSize += blob.size;
          extracted++;
          addResultItem(name, fmtBytes(blob.size), blob, name.split('/').pop() || name);
        }
      }
      $('newOut').textContent = fmtBytes(outSize);
      $('savedOut').textContent = `${extracted} extracted`;
      window.JK?.toast?.(`Extracted ${extracted} file(s)!`, 'success');
    } catch (e) {
      window.JK?.toast?.('Failed to read ZIP: ' + (e?.message || e), 'error');
    } finally {
      window.JK?.busy?.hide?.();
    }
  });

  updateSummary();
})();
