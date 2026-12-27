(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, listening = false, finalTxt = '';

  $('startBtn').addEventListener('click', () => {
    if (!SR) { $('status').textContent = 'Speech recognition requires Chrome, Edge, or a browser supporting Web Speech API.'; return; }
    rec = new SR();
    rec.lang = $('sttLang').value;
    rec.continuous = true;
    rec.interimResults = true;
    finalTxt = $('out').value ? $('out').value + ' ' : '';
    rec.onstart = () => { listening = true; $('startBtn').disabled = true; $('stopBtn').disabled = false; $('status').textContent = 'Listening… speak now!'; };
    rec.onresult = e => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) finalTxt += e.results[i][0].transcript + ' ';
        else interim += e.results[i][0].transcript;
      }
      $('out').value = finalTxt + interim;
    };
    rec.onerror = e => {
      $('status').textContent = 'Error: ' + e.error;
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') window.JK?.showPermissionNotice?.('microphone');
    };
    rec.onend = () => { listening = false; $('startBtn').disabled = false; $('stopBtn').disabled = true; $('status').textContent = 'Stopped listening.'; };
    rec.start();
  });
  $('stopBtn').addEventListener('click', () => { if (rec && listening) rec.stop(); });
  $('copyBtn').addEventListener('click', () => window.JK?.copy ? window.JK.copy($('out').value) : navigator.clipboard?.writeText($('out').value));
  $('dlBtn').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([$('out').value], {type:'text/plain'}));
    a.download = 'voice-transcript.txt'; a.click();
  });
  $('clearBtn').addEventListener('click', () => { $('out').value = ''; finalTxt = ''; });
})();
