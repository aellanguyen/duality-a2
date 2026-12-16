(() => {
  if (document.documentElement.classList.contains("technique-thumbnail")) return;
  const audio = new Audio('assets/bgm.mp3');
  audio.loop = true;
  if (document.body.classList.contains('resistance-page')) audio.volume = 0.68;
  audio.preload = 'none';

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'bgm-toggle';
  toggle.textContent = 'Background & UI sound';
  toggle.setAttribute('aria-pressed', 'false');
  document.body.append(toggle);

  const storageKey = 'duality-bgm';
  let resumeAt = 0;
  function restorePlayback() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      resumeAt = saved?.time || 0;
      if (audio.readyState > 0) seekToSavedTime();
      if (saved?.playing) audio.play().catch(syncToggle);
    } catch {
      // Playback controls also work when browser storage is unavailable.
    }
  }

  function savePlayback() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({
        playing: !audio.paused,
        time: audio.currentTime
      }));
    } catch {
      // The next page can still start playback from the beginning.
    }
  }

  function seekToSavedTime() {
    if (resumeAt >= 0 && resumeAt < audio.duration) audio.currentTime = resumeAt;
    resumeAt = 0;
  }

  audio.addEventListener('loadedmetadata', seekToSavedTime, { once: true });

  function syncToggle() {
    toggle.setAttribute('aria-pressed', String(!audio.paused));
  }

  toggle.addEventListener('click', () => {
    if (audio.paused) audio.play().catch(syncToggle);
    else audio.pause();
    syncToggle();
    document.dispatchEvent(new Event('duality:sound-toggle'));
  });
  audio.addEventListener('playing', syncToggle);
  audio.addEventListener('pause', syncToggle);
  audio.addEventListener('error', syncToggle);
  window.addEventListener('pagehide', () => {
    savePlayback();
    audio.pause();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) restorePlayback();
  });
  restorePlayback();
})();
