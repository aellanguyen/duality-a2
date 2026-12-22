/**
 * DUALITY — Adaptive 3-Zone Web Audio Soundscape & Continuous-Ambient Work Overlay
 * Author & Sound Designer: Doan Nguyen Ngoc Khanh (s4135658) — Group HelloWorld.
 *   Recorded, edited, and mixed 100% original foley/acoustic stems (Spine Air, BG1 Panopticon,
 *   Intro-to-Explore Transition, BG2 Greyzone -20dB, BG3 Harmony) and directed the scroll-driven
 *   emotional sound map and continuous-ambient transitions.
 * Group Framework Citation:
 *   Overlay transition timing and easing curves (cubic-bezier(0.22, 1, 0.36, 1)) and
 *   prefers-reduced-motion rules follow "DUALITY — Animation & Visual Framework v1.0"
 *   (Group HelloWorld: Hoang Minh Y Nguyen - s4087494, To Pham Chau Bao - s3891976,
 *   Doan Nguyen Ngoc Khanh - s4135658, 11 Dec 2026; see DUALITY_Animation_Framework_v1.md).
 * AI-Generated Code Citation:
 *   Web Audio API multi-stem crossfade scheduler, scroll-zone gain mapper, auto-ducking bus,
 *   and seamless embedded work overlay controller co-developed with Google Gemini (2026) and
 *   iteratively refined/tested by the author.
 * License: GNU General Public License v3.0 (GPL-3.0). Uses standard browser Web Audio API.
 */
(() => {
  if (document.documentElement.classList.contains("technique-thumbnail") || window.dualityEmbed) return;

  const STORAGE_KEY = "duality-bgm";
  const STEMS = {
    spine: "assets/audio/bgm/spine-air.wav?v=3",
    panopticon: "assets/audio/bgm/bg1-panopticon.wav?v=3",
    greyzone: "assets/audio/bgm/bg2-greyzone.wav?v=3",
    harmony: "assets/audio/bgm/bg3-harmony.wav?v=3",
  };
  const TRANSITIONS = {
    toExplore: "assets/audio/bgm/trans-to-explore.wav?v=1",
  };

  const isEmbeddedWork = window.self !== window.top;
  const isWorkPage =
    document.body.classList.contains("resistance-page") ||
    document.body.classList.contains("creation-page") ||
    Boolean(document.getElementById("technique-stage"));

  const LANDING_LEVEL = 0.72;
  const WORK_LEVEL = 0.48;
  const useFallback = window.location.protocol === "file:";

  function readSavedPlaying() {
    try {
      return Boolean(JSON.parse(sessionStorage.getItem(STORAGE_KEY))?.playing);
    } catch {
      return false;
    }
  }

  // ---------------------------------------------------------------------------
  // MODE 1: Embedded Work inside parent index.html overlay
  // Parent owns the continuous ambient BGM (zero interruption / zero cut!).
  // We keep a hidden .bgm-toggle proxy synced with parent so Work A/B/C SFX
  // obey the single global sound toggle in real time.
  // ---------------------------------------------------------------------------
  if (isEmbeddedWork) {
    const proxyToggle = document.createElement("button");
    proxyToggle.type = "button";
    proxyToggle.className = "bgm-toggle";
    proxyToggle.hidden = true;
    proxyToggle.setAttribute("aria-pressed", String(readSavedPlaying()));
    document.body.append(proxyToggle);

    window.addEventListener("message", (event) => {
      if (event.source !== window.parent) return;
      if (event.data?.type === "duality:sync-sound") {
        const next = String(Boolean(event.data.playing));
        if (proxyToggle.getAttribute("aria-pressed") !== next) {
          proxyToggle.setAttribute("aria-pressed", next);
          document.dispatchEvent(new Event("duality:sound-toggle"));
        }
      }
    });

    // Intercept "<- Back to works" link to smoothly close the overlay without reloading parent
    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest("a[href]");
      if (!link) return;
      let dest;
      try {
        dest = new URL(link.href, window.location.href);
      } catch {
        return;
      }
      if (dest.origin === window.location.origin && /index\.html$/i.test(dest.pathname)) {
        event.preventDefault();
        document.dispatchEvent(new Event("duality:page-exit"));
        proxyToggle.setAttribute("aria-pressed", "false");
        document.dispatchEvent(new Event("duality:sound-toggle"));
        window.parent.postMessage({ type: "duality:close-work", hash: dest.hash }, "*");
      }
    });
    return;
  }

  // ---------------------------------------------------------------------------
  // MODE 2: Top-level page (index.html or direct visit to work-a/b/c.html)
  // ---------------------------------------------------------------------------
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "bgm-toggle";
  toggle.textContent = "Background & UI sound";
  toggle.setAttribute("aria-pressed", "false");
  toggle.style.zIndex = "1100";
  document.body.append(toggle);

  let desiredPlaying = false;
  let activeOverlay = null;
  let activeIframe = null;
  let isWorkOverlayOpen = false;

  let ctx = null;
  let masterGain = null;
  let duckGain = null;
  let duckTimer = 0;
  let navAnchorMs = Date.now();

  const stemGains = {};
  const stemBuffers = {};
  const stemSources = {};
  const loadingStems = {};
  const transBuffers = {};
  const loadingTrans = {};
  let lastZone = null;
  let lastExploreTransMs = 0;

  let fallbackAudio = null;
  let fallbackRaf = 0;

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function currentMasterLevel() {
    return isWorkPage || isWorkOverlayOpen ? WORK_LEVEL : LANDING_LEVEL;
  }

  function ensureContext() {
    if (useFallback) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;
      duckGain = ctx.createGain();
      duckGain.gain.value = 1.0;
      duckGain.connect(masterGain);
      masterGain.connect(ctx.destination);
      for (const key of Object.keys(STEMS)) {
        const g = ctx.createGain();
        g.gain.value = 0.0001;
        g.connect(duckGain);
        stemGains[key] = g;
      }
    }
    return ctx;
  }

  async function loadStem(key) {
    if (stemBuffers[key]) return stemBuffers[key];
    if (loadingStems[key]) return loadingStems[key];
    const ac = ensureContext();
    if (!ac) return null;
    loadingStems[key] = fetch(STEMS[key])
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.arrayBuffer();
      })
      .then((ab) => ac.decodeAudioData(ab))
      .then((buf) => {
        stemBuffers[key] = buf;
        if (desiredPlaying) startStemSource(key);
        return buf;
      })
      .catch(() => null);
    return loadingStems[key];
  }

  function startStemSource(key) {
    const ac = ensureContext();
    const buf = stemBuffers[key];
    if (!ac || !buf || stemSources[key]) return;
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(stemGains[key]);
    const elapsedSec = Math.max(0, (Date.now() - navAnchorMs) / 1000);
    const offset = elapsedSec % Math.max(0.1, buf.duration);
    src.start(0, offset);
    stemSources[key] = src;
  }

  function stopAllSources() {
    for (const key of Object.keys(stemSources)) {
      try {
        stemSources[key].stop();
        stemSources[key].disconnect();
      } catch {}
      delete stemSources[key];
    }
  }

  function computeZoneTargets() {
    if (isWorkPage || isWorkOverlayOpen) {
      // Exact Audacity Greyzone balance: Spine Air continuous + BG2 Greyzone Fluid Bed at -20dB (0.10), no Organic
      return { zone: "greyzone", spine: 0.36, panopticon: 0.0, greyzone: 0.10, harmony: 0.0 };
    }
    const hero = document.querySelector("#progress");
    const explore = document.querySelector("#explore");
    const trans = document.querySelector("#transformation");
    if (!hero || !explore || !trans) {
      return { zone: "greyzone", spine: 0.36, panopticon: 0.0, greyzone: 0.10, harmony: 0.0 };
    }

    const midY = window.innerHeight * 0.45;
    const transTop = trans.getBoundingClientRect().top;
    const exploreTop = explore.getBoundingClientRect().top;

    if (transTop <= midY) {
      return { zone: "harmony", spine: 0.24, panopticon: 0.0, greyzone: 0.0, harmony: 0.78 };
    }
    if (exploreTop <= midY) {
      // Exact Audacity Greyzone balance: Spine Air continuous + BG2 Greyzone Fluid Bed at -20dB (0.10), no Organic
      return { zone: "greyzone", spine: 0.36, panopticon: 0.0, greyzone: 0.10, harmony: 0.0 };
    }

    const bounds = hero.getBoundingClientRect();
    const header = document.querySelector("header");
    const titleCard = document.querySelector(".title-card");
    const inset = header ? header.offsetHeight : 0;
    const distance = Math.max(1, bounds.height - window.innerHeight + inset);
    const scrolled = Math.max(0, inset - bounds.top);
    const quoteDist = ((titleCard ? titleCard.offsetHeight : window.innerHeight) + inset) * 0.65;
    const progress = clamp01((scrolled - quoteDist) / Math.max(1, distance - quoteDist));
    const openingFade = clamp01(progress / 0.09) * (1 - clamp01((progress - 0.56) / 0.12));
    const questionFade = clamp01((progress - 0.66) / 0.10);
    const panLevel = clamp01(openingFade * 0.60 + questionFade * 0.20);

    return { zone: "intro", spine: 0.36, panopticon: panLevel, greyzone: 0.0, harmony: 0.0 };
  }

  async function loadTransition(key) {
    if (transBuffers[key]) return transBuffers[key];
    if (loadingTrans[key]) return loadingTrans[key];
    const ac = ensureContext();
    if (!ac) return null;
    loadingTrans[key] = fetch(TRANSITIONS[key])
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.arrayBuffer();
      })
      .then((ab) => ac.decodeAudioData(ab))
      .then((buf) => {
        transBuffers[key] = buf;
        return buf;
      })
      .catch(() => null);
    return loadingTrans[key];
  }

  function playTransition(key, gainVal = 0.56) {
    if (!ctx || !desiredPlaying || !masterGain || document.hidden) return;
    const fire = (buf) => {
      if (!buf || !desiredPlaying || !ctx) return;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const g = ctx.createGain();
      g.gain.value = gainVal;
      src.connect(g);
      g.connect(masterGain);
      src.start(0);
    };
    if (transBuffers[key]) fire(transBuffers[key]);
    else loadTransition(key).then(fire);
  }

  function applyZoneMix(timeConstant = 0.48) {
    if (!ctx || !desiredPlaying) return;
    const targets = computeZoneTargets();
    const nowMs = performance.now();
    // Play smooth Organic Blob transition when crossing from Introduction (#progress) into Explore (#explore)
    if (
      !isWorkPage &&
      !isWorkOverlayOpen &&
      lastZone === "intro" &&
      targets.zone === "greyzone" &&
      nowMs - lastExploreTransMs > 4000
    ) {
      lastExploreTransMs = nowMs;
      playTransition("toExplore", 0.56);
    }
    lastZone = targets.zone;

    const now = ctx.currentTime;
    for (const key of Object.keys(STEMS)) {
      const g = stemGains[key];
      if (!g) continue;
      const targetVal = Math.max(0.0001, targets[key] || 0);
      g.gain.setTargetAtTime(targetVal, now, timeConstant);
    }
    const priority =
      targets.zone === "harmony"
        ? ["spine", "harmony", "greyzone", "panopticon"]
        : targets.zone === "greyzone"
          ? ["spine", "greyzone", "harmony", "panopticon"]
          : ["spine", "panopticon", "greyzone", "harmony"];
    for (const key of priority) {
      if (!stemBuffers[key] && !loadingStems[key]) loadStem(key);
    }
    if (!isWorkPage && !transBuffers.toExplore && !loadingTrans.toExplore) {
      loadTransition("toExplore");
    }
  }

  function glideMasterTo(target, timeConstant = 0.26) {
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
    masterGain.gain.setTargetAtTime(Math.max(0.0001, target), now, timeConstant);
  }

  function fadeMasterOut(durationSec, onDone) {
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    if (onDone) setTimeout(onDone, Math.round(durationSec * 1000) + 40);
  }

  function startFallback() {
    if (!fallbackAudio) {
      fallbackAudio = new Audio("assets/bgm.mp3");
      fallbackAudio.loop = true;
      fallbackAudio.volume = 0;
    }
    fallbackAudio.play().then(() => fadeFallback(currentMasterLevel(), 450)).catch(syncToggleUi);
  }

  function fadeFallback(goal, ms, onDone) {
    if (!fallbackAudio) return;
    cancelAnimationFrame(fallbackRaf);
    const s = fallbackAudio.volume;
    const t0 = performance.now();
    function step(now) {
      const p = clamp01((now - t0) / Math.max(1, ms));
      const eased = p * (2 - p);
      fallbackAudio.volume = clamp01(s + (goal - s) * eased);
      if (p < 1) fallbackRaf = requestAnimationFrame(step);
      else if (onDone) onDone();
    }
    fallbackRaf = requestAnimationFrame(step);
  }

  function syncToggleUi() {
    toggle.setAttribute("aria-pressed", String(desiredPlaying));
    if (activeIframe?.contentWindow) {
      activeIframe.contentWindow.postMessage({ type: "duality:sync-sound", playing: desiredPlaying }, "*");
    }
  }

  async function enableAudio() {
    desiredPlaying = true;
    syncToggleUi();
    saveState();

    if (useFallback) {
      startFallback();
      return;
    }

    const ac = ensureContext();
    if (!ac) return;
    if (ac.state === "suspended") {
      try {
        await ac.resume();
      } catch {}
    }
    applyZoneMix(0.22);
    for (const key of Object.keys(stemBuffers)) startStemSource(key);
    glideMasterTo(currentMasterLevel(), 0.22);
  }

  function disableAudio() {
    desiredPlaying = false;
    syncToggleUi();
    saveState();

    if (useFallback) {
      fadeFallback(0, 320, () => fallbackAudio && fallbackAudio.pause());
      return;
    }
    fadeMasterOut(0.32, () => {
      if (!desiredPlaying) stopAllSources();
    });
  }

  function saveState() {
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ playing: desiredPlaying, anchorMs: navAnchorMs })
      );
    } catch {}
  }

  function restoreState() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
      if (saved?.anchorMs) navAnchorMs = saved.anchorMs;
      if (saved?.playing) enableAudio();
    } catch {}
  }

  // ---------------------------------------------------------------------------
  // SEAMLESS WORK OVERLAY (index.html -> work-a/b/c.html and back)
  // Keeps ambient playing 100% continuously (zero stop, zero silence gap!),
  // only softly gliding volume (0.72 <-> 0.48) with a gentle 520ms visual fade.
  // ---------------------------------------------------------------------------
  function openWorkOverlay(url, pushHistory = true) {
    if (activeOverlay) closeWorkOverlay(false);

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    isWorkOverlayOpen = true;
    saveState();

    // Keep ambient running continuously — just smoothly soften to work-page bed level
    if (desiredPlaying) {
      if (useFallback) fadeFallback(WORK_LEVEL, 600);
      else {
        applyZoneMix(0.45);
        glideMasterTo(WORK_LEVEL, 0.30);
      }
    }

    const overlay = document.createElement("div");
    overlay.className = "du-work-overlay";
    overlay.style.cssText = [
      "position:fixed",
      "inset:0",
      "z-index:950",
      "background:#080808",
      "opacity:0",
      reduced ? "transition:none" : "transition:opacity 520ms cubic-bezier(0.22, 1, 0.36, 1)",
      "will-change:opacity",
    ].join(";");

    const iframe = document.createElement("iframe");
    iframe.src = url;
    iframe.title = "Duality Artwork";
    iframe.allow = "autoplay; fullscreen";
    iframe.style.cssText = "width:100%;height:100%;border:0;display:block;background:#080808;";
    overlay.append(iframe);
    document.body.append(overlay);
    document.documentElement.style.overflow = "hidden";

    activeOverlay = overlay;
    activeIframe = iframe;

    let revealed = false;
    const reveal = () => {
      if (revealed || activeOverlay !== overlay) return;
      revealed = true;
      if (iframe.contentWindow) {
        iframe.contentWindow.postMessage({ type: "duality:sync-sound", playing: desiredPlaying }, "*");
      }
      requestAnimationFrame(() => {
        overlay.style.opacity = "1";
      });
    };

    iframe.addEventListener("load", reveal, { once: true });
    setTimeout(reveal, 240);

    if (pushHistory) {
      try {
        history.pushState({ dualityWork: url }, "", window.location.href);
      } catch {}
    }
  }

  function closeWorkOverlay(popHistory = false) {
    if (!activeOverlay) return;
    const overlay = activeOverlay;
    activeOverlay = null;
    activeIframe = null;
    isWorkOverlayOpen = false;
    document.documentElement.style.overflow = "";

    // Gently glide continuous ambient back up to landing level (zero cut!)
    if (desiredPlaying) {
      if (useFallback) fadeFallback(LANDING_LEVEL, 650);
      else {
        applyZoneMix(0.45);
        glideMasterTo(LANDING_LEVEL, 0.32);
      }
    }

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      overlay.remove();
    } else {
      overlay.style.transition = "opacity 460ms cubic-bezier(0.22, 1, 0.36, 1)";
      overlay.style.opacity = "0";
      setTimeout(() => overlay.remove(), 480);
    }

    if (popHistory && history.state?.dualityWork) {
      try {
        history.back();
      } catch {}
    }
  }

  // Intercept clicking into work-a.html / work-b.html / work-c.html from index.html
  if (!isWorkPage) {
    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest("a[href]");
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;

      let dest;
      try {
        dest = new URL(link.href, window.location.href);
      } catch {
        return;
      }
      if (dest.origin !== window.location.origin) return;
      if (/\/work-[abc]\.html$/i.test(dest.pathname)) {
        event.preventDefault();
        openWorkOverlay(dest.href, true);
      }
    });

    window.addEventListener("message", (event) => {
      if (event.data?.type === "duality:close-work") {
        closeWorkOverlay(true);
      }
    });

    window.addEventListener("popstate", () => {
      if (activeOverlay) closeWorkOverlay(false);
    });
  }

  function resumeIfNeeded() {
    if (desiredPlaying && ctx && ctx.state === "suspended") {
      ctx.resume().then(() => {
        applyZoneMix(0.28);
        for (const key of Object.keys(stemBuffers)) startStemSource(key);
        glideMasterTo(currentMasterLevel(), 0.25);
      }).catch(() => {});
    }
  }
  window.addEventListener("pointerdown", resumeIfNeeded, { passive: true });
  window.addEventListener("keydown", resumeIfNeeded, { passive: true });

  let scrollRaf = 0;
  function onScrollUpdate() {
    if (!desiredPlaying || useFallback || isWorkOverlayOpen || scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      applyZoneMix(0.45);
    });
  }
  window.addEventListener("scroll", onScrollUpdate, { passive: true });
  window.addEventListener("resize", onScrollUpdate, { passive: true });

  document.addEventListener("duality:audio-duck", (event) => {
    if (!ctx || !duckGain || !desiredPlaying) return;
    const { depth = 0.64, holdMs = 800, releaseMs = 1000 } = event.detail || {};
    clearTimeout(duckTimer);
    const now = ctx.currentTime;
    duckGain.gain.cancelScheduledValues(now);
    duckGain.gain.setValueAtTime(duckGain.gain.value, now);
    duckGain.gain.setTargetAtTime(clamp01(depth), now, 0.08);
    duckTimer = setTimeout(() => {
      if (!ctx || !duckGain) return;
      const t = ctx.currentTime;
      duckGain.gain.cancelScheduledValues(t);
      duckGain.gain.setValueAtTime(duckGain.gain.value, t);
      duckGain.gain.setTargetAtTime(1.0, t, releaseMs / 3000);
    }, holdMs + 140);
  });

  toggle.addEventListener("click", () => {
    if (desiredPlaying) disableAudio();
    else enableAudio();
    document.dispatchEvent(new Event("duality:sound-toggle"));
  });

  document.addEventListener("visibilitychange", () => {
    if (!desiredPlaying || !ctx) return;
    if (document.hidden) glideMasterTo(0.0001, 0.12);
    else glideMasterTo(currentMasterLevel(), 0.24);
  });

  window.addEventListener("pagehide", () => {
    saveState();
    if (ctx && masterGain) {
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    }
    stopAllSources();
    if (fallbackAudio) fallbackAudio.pause();
  });

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) restoreState();
  });

  restoreState();
})();
