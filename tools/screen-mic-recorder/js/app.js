(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  let mode = 'screen', recorder = null, stream = null, chunks = [], startTs = 0, tick = null;

  document.querySelectorAll('[data-src]').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.src;
    document.querySelectorAll('[data-src]').forEach(x => x.classList.toggle('active', x === b));
  }));

  function stopAll(){
    if (tick) clearInterval(tick);
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    if (stream) stream.getTracks().forEach(t => t.stop());
    $('startBtn').disabled = false; $('stopBtn').disabled = true;
  }

  $('startBtn').addEventListener('click', async () => {
    if (!navigator.mediaDevices) return $('status').textContent = 'Recording API not supported in this browser.';
    try {
      chunks = [];
      if (mode === 'screen') {
        stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      } else {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      const mime = mode === 'screen' ? (MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm') : 'audio/webm';
      recorder = new MediaRecorder(stream, { mimeType: mime });
      recorder.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mime });
        const url = URL.createObjectURL(blob);
        $('dlBtn').href = url;
        $('dlBtn').download = (mode === 'screen' ? 'screen-recording-' : 'mic-recording-') + new Date().toISOString().slice(0,19).replace(/[:T]/g,'-') + '.webm';
        $('dlBtn').hidden = false;
        if (mode === 'screen') { $('recPreview').hidden = false; $('audPreview').hidden = true; $('recPreview').srcObject = null; $('recPreview').src = url; $('recPreview').muted = false; }
        else { $('recPreview').hidden = true; $('audPreview').hidden = false; $('audPreview').src = url; }
        $('status').textContent = 'Recording saved locally (' + (blob.size/1024/1024).toFixed(2) + ' MB).';
        window.JK?.toast?.('Recording ready to download');
      };
      if (mode === 'screen') { $('recPreview').srcObject = stream; $('recPreview').muted = true; $('recPreview').play().catch(()=>{}); }
      stream.getTracks().forEach(t => t.addEventListener('ended', stopAll));
      recorder.start();
      startTs = Date.now();
      tick = setInterval(() => {
        const s = Math.floor((Date.now() - startTs) / 1000);
        $('status').innerHTML = '<span class="rec-dot"></span>Recording ' + String(Math.floor(s/60)).padStart(2,'0') + ':' + String(s%60).padStart(2,'0');
      }, 500);
      $('startBtn').disabled = true; $('stopBtn').disabled = false; $('dlBtn').hidden = true;
    } catch (e) {
      $('status').textContent = 'Cancelled or permission denied: ' + (e?.message || e);
      window.JK?.showPermissionNotice?.(mode === 'screen' ? 'screen' : 'microphone');
    }
  });
  $('stopBtn').addEventListener('click', stopAll);
})();
