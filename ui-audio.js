(() => {
  if (document.documentElement.classList.contains("technique-thumbnail")) return;
  const clips = new Map();

  function playCue(name) {
    const toggle = document.querySelector('.bgm-toggle');
    if (name !== 'sound-toggle' && toggle?.getAttribute('aria-pressed') !== 'true') return false;

    let clip = clips.get(name);
    if (!clip) {
      clip = new Audio(`assets/audio/ui/${name}.wav`);
      clips.set(name, clip);
    }
    if (!clip.paused) return false;
    clip.currentTime = 0;
    clip.play().catch(() => {});
    return true;
  }

  document.addEventListener('duality:sound-toggle', () => {
    for (const [name, clip] of clips) {
      if (name !== 'sound-toggle') clip.pause();
    }
    playCue('sound-toggle');
  });

  const intro = document.querySelector('.hero');
  if (!intro) return;

  let introPlayed = false;
  addEventListener('scroll', () => {
    if (!introPlayed && scrollY > 0 && scrollY < innerHeight * 0.65) {
      introPlayed = playCue('intro-scroll');
    }
  }, { passive: true });

  const clickCues = [
    ['.create-cta', 'create-now'],
    ['.closing-cta', 'closing-cta'],
    ['header nav a, header .brand, .work-controls button, .closing-meta a', 'nav-click']
  ];
  for (const [selector, cue] of clickCues) {
    document.querySelectorAll(selector).forEach(control => {
      control.addEventListener('click', () => playCue(cue));
    });
  }

  document.querySelectorAll('.work-object').forEach(work => {
    work.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') playCue('work-hover');
    });
  });

  const quoteObserver = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio >= 0.55 && playCue('quote-reveal')) quoteObserver.disconnect();
  }, { threshold: 0.55 });
  quoteObserver.observe(document.querySelector('.closing-quote'));
})();
