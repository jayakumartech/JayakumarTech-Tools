(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  let currentFile = null, baseName = 'extracted-text';

  $('ocrFile').addEventListener('change', e => {
    const f = e.target.files?.[0]; if (!f) return;
    currentFile = f;
    baseName = f.name.replace(/\.[^.]+$/, '') || 'extracted-text';
    const url = URL.createObjectURL(f);
    $('previewBox').innerHTML = '<img class="ocr-prev" src="'+url+'" alt="Preview">';
    $('runBtn').disabled = false;
    $('ocrStatus').textContent = 'Ready: ' + f.name + ' (' + Math.round(f.size/1024) + ' KB)';
  });

  $('runBtn').addEventListener('click', async () => {
    if (!currentFile) return;
    if (!window.Tesseract) { $('ocrStatus').textContent = 'OCR engine still loading or offline. Please retry.'; return; }
    $('runBtn').disabled = true;
    $('ocrProg').hidden = false;
    const bar = $('ocrProg').querySelector('span');
    bar.style.width = '5%';
    window.JK?.busy?.show?.('Reading text from image…');
    try {
      const res = await window.Tesseract.recognize(currentFile, $('ocrLang').value, {
        logger: m => {
          if (typeof m.progress === 'number') {
            const pct = Math.max(5, Math.round(m.progress * 100));
            bar.style.width = pct + '%';
            $('ocrStatus').textContent = (m.status || 'Processing') + ' · ' + pct + '%';
          }
        }
      });
      $('ocrOut').value = (res.data?.text || '').trim();
      $('ocrStatus').textContent = 'Done! Extracted ' + $('ocrOut').value.length + ' characters.';
      window.JK?.toast?.('OCR complete');
    } catch (err) {
      $('ocrStatus').textContent = 'OCR failed: ' + (err?.message || err);
    } finally {
      window.JK?.busy?.hide?.();
      $('runBtn').disabled = false;
    }
  });

  $('clearBtn').addEventListener('click', () => {
    currentFile = null; $('ocrFile').value = ''; $('ocrOut').value = '';
    $('previewBox').textContent = 'Choose an image to preview & scan text';
    $('ocrProg').hidden = true; $('runBtn').disabled = true;
  });
  $('copyBtn').addEventListener('click', () => {
    const t = $('ocrOut').value;
    if (!t) return window.JK?.toast?.('Nothing to copy');
    window.JK?.copy ? window.JK.copy(t) : navigator.clipboard?.writeText(t);
  });
  $('dlTxt').addEventListener('click', () => {
    const t = $('ocrOut').value; if (!t) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([t], {type:'text/plain'}));
    a.download = baseName + '-ocr.txt'; a.click();
  });
})();
