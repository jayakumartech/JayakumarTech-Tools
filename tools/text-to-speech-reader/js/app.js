(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const synth = window.speechSynthesis;
  let voices = [];

  function loadVoices(){
    if (!synth) return;
    voices = synth.getVoices();
    $('voice').innerHTML = voices.map((v,i) => `<option value="${i}">${v.name} (${v.lang})</option>`).join('') || '<option value="">Default Voice</option>';
  }
  loadVoices();
  if (synth && synth.onvoiceschanged !== undefined) synth.onvoiceschanged = loadVoices;
  $('rate').addEventListener('input', () => $('rateLbl').textContent = Number($('rate').value).toFixed(1) + '×');
  $('speakBtn').addEventListener('click', () => {
    if (!synth) return window.JK?.toast?.('Speech synthesis not supported');
    synth.cancel();
    const u = new SpeechSynthesisUtterance($('txt').value.trim());
    const idx = Number($('voice').value);
    if (voices[idx]) u.voice = voices[idx];
    u.rate = Number($('rate').value) || 1;
    synth.speak(u);
  });
  $('pauseBtn').addEventListener('click', () => {
    if (!synth) return;
    if (synth.paused) synth.resume(); else synth.pause();
  });
  $('stopBtn').addEventListener('click', () => synth?.cancel());
})();
