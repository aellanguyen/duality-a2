// Runs a work inside the main page (work-x.html?embed).
// The main page reports when the work is on screen and whether site sound is on.
(() => {
  if (!new URLSearchParams(location.search).has('embed') || window.parent === window) return;
  document.documentElement.classList.add('embedded');
  const state = window.dualityEmbed = { active: false, sound: false };

  // The works read sound state from the site's toggle, so mirror it here.
  const toggle = document.createElement('button');
  toggle.className = 'bgm-toggle';
  toggle.hidden = true;
  toggle.setAttribute('aria-pressed', 'false');
  document.addEventListener('DOMContentLoaded', () => document.body.append(toggle));

  window.addEventListener('message', event => {
    if (event.source !== window.parent || event.origin !== location.origin || event.data?.type !== 'duality:embed') return;
    const active = Boolean(event.data.active);
    const sound = active && Boolean(event.data.sound);
    const activeChanged = active !== state.active;
    const soundChanged = sound !== state.sound;
    Object.assign(state, { active, sound });
    toggle.setAttribute('aria-pressed', String(sound));
    if (activeChanged) document.dispatchEvent(new Event('duality:embed-active'));
    if (soundChanged) document.dispatchEvent(new Event('duality:sound-toggle'));
  });
})();
