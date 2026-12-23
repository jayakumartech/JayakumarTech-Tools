(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const COBALT_KEY = 'jk-yt-cobalt-cfg';
  let mode = 'video';
  let currentId = '';
  let currentUrl = '';
  let lang = 'en';

  const notify = (msg, type = 'info') => {
    if (window.JK && typeof window.JK.toast === 'function') window.JK.toast(msg, type);
  };

  function parseYouTubeUrl(input) {
    const raw = String(input || '').trim();
    if (!raw) return null;
    try {
      const u = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw);
      const host = u.hostname.replace(/^www\./, '').toLowerCase();
      let id = '';
      if (host === 'youtu.be') {
        id = u.pathname.slice(1).split('/')[0];
      } else if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
        if (u.pathname === '/watch') id = u.searchParams.get('v') || '';
        else if (u.pathname.startsWith('/shorts/')) id = u.pathname.split('/')[2] || '';
        else if (u.pathname.startsWith('/embed/')) id = u.pathname.split('/')[2] || '';
        else if (u.pathname.startsWith('/live/')) id = u.pathname.split('/')[2] || '';
      }
      if (/^[a-zA-Z0-9_-]{11}$/.test(id)) {
        return { id, url: u.href, list: u.searchParams.get('list') || '' };
      }
      if (u.searchParams.get('list')) {
        return { id: '', url: u.href, list: u.searchParams.get('list') };
      }
    } catch {}
    return null;
  }

  function buildCommand() {
    const targetUrl = currentUrl || $('ytUrl').value.trim() || 'https://www.youtube.com/watch?v=VIDEO_ID';
    const parts = ['yt-dlp'];

    if (mode === 'audio') {
      const fmt = $('audFmt').value;
      const q = $('audQuality').value;
      parts.push('-x', '--audio-format', fmt, '--audio-quality', q);
    } else {
      const h = $('vidQuality').value;
      const fmt = $('vidFmt').value;
      if (h === 'best') parts.push('-f', '"bv*+ba/b"');
      else parts.push('-f', `"bv*[height<=${h}]+ba/b[height<=${h}]/b"`);
      parts.push('--merge-output-format', fmt);
    }

    if ($('optThumb').checked) parts.push('--embed-thumbnail');
    if ($('optMeta').checked) parts.push('--embed-metadata');
    if ($('optSponsor').checked) parts.push('--sponsorblock-remove', 'sponsor');

    const sub = $('subLang').value;
    if (sub) parts.push('--write-subs', '--write-auto-subs', '--sub-langs', sub, '--convert-subs', 'srt');

    const clip = $('clipRange').value.trim();
    if (clip && /^\d{1,2}:\d{2}(:\d{2})?-\d{1,2}:\d{2}(:\d{2})?$/.test(clip)) {
      parts.push('--download-sections', `"*${clip}"`);
    }

    if (!$('optPlaylist').checked) parts.push('--no-playlist');
    if ($('optTermux').checked) parts.push('-P', '~/storage/downloads');

    parts.push(`"${targetUrl.replace(/"/g, '')}"`);
    $('cmdOutput').textContent = parts.join(' ');
  }

  function renderThumbs(id) {
    const sizes = [
      ['maxresdefault', 'Max Res (1280×720)'],
      ['sddefault', 'SD (640×480)'],
      ['hqdefault', 'HQ (480×360)'],
      ['mqdefault', 'MQ (320×180)']
    ];
    $('thumbGrid').innerHTML = sizes.map(([key, label]) => {
      const url = `https://i.ytimg.com/vi/${id}/${key}.jpg`;
      return (
        `<a class="yt-thumb-card" href="${url}" target="_blank" rel="noopener noreferrer" download="${id}-${key}.jpg">` +
          `<img src="${url}" alt="${label} thumbnail" loading="lazy">` +
          `<span>${label} ↗</span>` +
        `</a>`
      );
    }).join('');
  }

  async function loadLink() {
    const parsed = parseYouTubeUrl($('ytUrl').value);
    if (!parsed) {
      notify('Enter a valid YouTube Video, Shorts, or Playlist URL.', 'warning');
      return;
    }
    currentId = parsed.id;
    currentUrl = parsed.url;
    buildCommand();

    if (!currentId) {
      $('previewSection').hidden = true;
      notify('Playlist URL loaded into yt-dlp Command Builder!', 'success');
      return;
    }

    $('previewSection').hidden = false;
    $('videoIdChip').textContent = currentId;
    $('ytFrame').src = `https://www.youtube-nocookie.com/embed/${currentId}`;
    $('openYtLink').href = `https://www.youtube.com/watch?v=${currentId}`;
    $('videoTitle').textContent = 'YouTube Video (' + currentId + ')';
    $('videoAuthor').textContent = 'Loading metadata…';
    renderThumbs(currentId);

    try {
      const res = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent('https://www.youtube.com/watch?v=' + currentId)}&format=json`);
      if (res.ok) {
        const info = await res.json();
        $('videoTitle').textContent = info.title || ('YouTube Video (' + currentId + ')');
        $('videoAuthor').textContent = info.author_name ? 'By ' + info.author_name : '';
      } else {
        $('videoAuthor').textContent = '';
      }
    } catch {
      $('videoAuthor').textContent = '';
    }
    notify('Video loaded! Grab HD thumbnails or copy yt-dlp command.', 'success');
  }

  $('inspectBtn').addEventListener('click', loadLink);
  $('ytUrl').addEventListener('keydown', e => { if (e.key === 'Enter') loadLink(); });
  $('ytUrl').addEventListener('input', buildCommand);

  $('pasteBtn').addEventListener('click', async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        $('ytUrl').value = text.trim();
        loadLink();
      }
    } catch {
      notify('Clipboard read unavailable. Paste manually with Ctrl+V.', 'warning');
    }
  });

  $('copyIdBtn').addEventListener('click', () => {
    if (currentId && window.JK?.copy) window.JK.copy(currentId, 'Video ID copied');
  });

  $('copyCmd').addEventListener('click', () => {
    const cmd = $('cmdOutput').textContent;
    if (window.JK?.copy) window.JK.copy(cmd, 'yt-dlp command copied!');
    else navigator.clipboard?.writeText(cmd);
  });

  $('modeTabs').addEventListener('click', e => {
    const b = e.target.closest('[data-mode]');
    if (!b) return;
    mode = b.dataset.mode;
    document.querySelectorAll('#modeTabs button').forEach(x => x.classList.toggle('active', x === b));
    $('videoOpts').hidden = mode !== 'video';
    $('audioOpts').hidden = mode !== 'audio';
    buildCommand();
  });

  ['vidQuality', 'vidFmt', 'audFmt', 'audQuality', 'clipRange', 'subLang', 'optThumb', 'optMeta', 'optSponsor', 'optPlaylist', 'optTermux'].forEach(id => {
    $(id).addEventListener('input', buildCommand);
    $(id).addEventListener('change', buildCommand);
  });

  // Self-hosted Cobalt API settings
  try {
    const saved = JSON.parse(localStorage.getItem(COBALT_KEY) || '{}');
    if (saved.url) $('cobaltUrl').value = saved.url;
    if (saved.key) $('cobaltKey').value = saved.key;
  } catch {}

  $('saveCobalt').addEventListener('click', () => {
    try {
      localStorage.setItem(COBALT_KEY, JSON.stringify({
        url: $('cobaltUrl').value.trim(),
        key: $('cobaltKey').value.trim()
      }));
      notify('Cobalt settings saved locally', 'success');
    } catch {
      notify('Could not save settings.', 'error');
    }
  });

  async function triggerCobalt(reqMode) {
    const endpoint = $('cobaltUrl').value.trim().replace(/\/+$/, '');
    const target = currentUrl || $('ytUrl').value.trim();
    if (!target) {
      notify('Enter a YouTube URL above first.', 'warning');
      return false;
    }
    if (!endpoint) {
      const msg = reqMode === 'audio'
        ? 'No Cobalt server configured. Copied YouTube URL — paste on cobalt.tools or copy the yt-dlp MP3 command below!'
        : 'No Cobalt server configured. Copied YouTube URL — paste on cobalt.tools or copy the yt-dlp MP4 command below!';
      $('dlFeedback').textContent = msg;
      $('cobaltStatus').textContent = 'Tip: Set a self-hosted Cobalt API URL here for 1-click direct downloads.';
      try { await navigator.clipboard.writeText(target); } catch {}
      notify('Link copied! Opening options below.', 'info');
      // Auto-switch the command builder to match the button clicked
      mode = reqMode;
      document.querySelectorAll('#modeTabs button').forEach(x => x.classList.toggle('active', x.dataset.mode === reqMode));
      $('videoOpts').hidden = reqMode !== 'video';
      $('audioOpts').hidden = reqMode !== 'audio';
      buildCommand();
      return false;
    }
    $('dlFeedback').textContent = 'Requesting ' + (reqMode === 'audio' ? 'MP3' : 'MP4') + ' from your Cobalt server…';
    $('cobaltStatus').textContent = 'Requesting from your Cobalt server…';
    try {
      const headers = { 'Accept': 'application/json', 'Content-Type': 'application/json' };
      const key = $('cobaltKey').value.trim();
      if (key) headers['Authorization'] = key.startsWith('Api-Key ') || key.startsWith('Bearer ') ? key : 'Api-Key ' + key;
      const body = reqMode === 'audio'
        ? { url: target, downloadMode: 'audio', audioFormat: $('audFmt').value }
        : { url: target, downloadMode: 'auto', videoQuality: $('vidQuality').value === 'best' ? 'max' : $('vidQuality').value };
      const res = await fetch(endpoint + '/', { method: 'POST', headers, body: JSON.stringify(body) });
      const data = await res.json();
      if (data.url) {
        window.open(data.url, '_blank', 'noopener,noreferrer');
        $('dlFeedback').textContent = 'Download link opened!';
        $('cobaltStatus').textContent = 'Download link opened!';
        notify('Download started via Cobalt!', 'success');
        return true;
      } else {
        const errText = data.error?.code || data.text || 'Unexpected response from Cobalt server.';
        $('dlFeedback').textContent = errText;
        $('cobaltStatus').textContent = errText;
        notify('Cobalt error: ' + errText, 'error');
        return false;
      }
    } catch {
      $('dlFeedback').textContent = 'Could not reach Cobalt server (check CORS / URL / HTTPS).';
      $('cobaltStatus').textContent = 'Could not reach Cobalt server (check CORS / URL / HTTPS).';
      notify('Could not connect to Cobalt endpoint.', 'error');
      return false;
    }
  }

  $('dlVideoBtn').addEventListener('click', () => triggerCobalt('video'));
  $('dlAudioBtn').addEventListener('click', () => triggerCobalt('audio'));
  $('openCobaltBtn').addEventListener('click', async () => {
    const target = currentUrl || $('ytUrl').value.trim();
    if (target) {
      try { await navigator.clipboard.writeText(target); } catch {}
      notify('YouTube link copied! Paste it in cobalt.tools.', 'success');
    }
    window.open('https://cobalt.tools/', '_blank', 'noopener,noreferrer');
  });

  $('cobaltDownload').addEventListener('click', () => triggerCobalt(mode));

  $('lang').addEventListener('click', () => {
    lang = lang === 'en' ? 'ta' : 'en';
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-en][data-ta]').forEach(el => { el.textContent = el.dataset[lang]; });
    $('lang').textContent = lang === 'en' ? 'தமிழ்' : 'English';
  });

  buildCommand();
})();
