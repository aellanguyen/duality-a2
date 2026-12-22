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
  const TRANSITIONS = { toExplore: "assets/audio/bgm/trans-to-explore.wav?v=1" };
  const GREYZONE_MIX = { zone: "greyzone", spine: 0.36, panopticon: 0.0, greyzone: 0.10, harmony: 0.0 };
  const HARMONY_MIX = { zone: "harmony", spine: 0.24, panopticon: 0.0, greyzone: 0.0, harmony: 0.78 };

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

  function initEmbeddedProxy() {
    const proxyToggle = document.createElement("button");
    proxyToggle.type = "button";
    proxyToggle.className = "bgm-toggle";
    proxyToggle.hidden = true;
    proxyToggle.setAttribute("aria-pressed", String(readSavedPlaying()));
    document.body.append(proxyToggle);
    bindEmbeddedSync(proxyToggle);
    bindEmbeddedBackLink(proxyToggle);
  }

  function bindEmbeddedSync(proxyToggle) {
    window.addEventListener("message", (event) => {
      if (event.source !== window.parent || event.data?.type !== "duality:sync-sound") return;
      const next = String(Boolean(event.data.playing));
      if (proxyToggle.getAttribute("aria-pressed") === next) return;
      proxyToggle.setAttribute("aria-pressed", next);
      document.dispatchEvent(new Event("duality:sound-toggle"));
    });
  }

  function bindEmbeddedBackLink(proxyToggle) {
    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest("a[href]");
      if (!link) return;
      let dest;
      try { dest = new URL(link.href, window.location.href); } catch { return; }
      if (dest.origin !== window.location.origin || !/index\.html$/i.test(dest.pathname)) return;
      event.preventDefault();
      document.dispatchEvent(new Event("duality:page-exit"));
      proxyToggle.setAttribute("aria-pressed", "false");
      document.dispatchEvent(new Event("duality:sound-toggle"));
      window.parent.postMessage({ type: "duality:close-work", hash: dest.hash }, "*");
    });
  }

  if (isEmbeddedWork) {
    initEmbeddedProxy();
    return;
  }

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
  let lastZone = null;
  let lastExploreTransMs = 0;
  let fallbackAudio = null;
  let fallbackRaf = 0;
  let scrollRaf = 0;

  const stemGains = {};
  const stemBuffers = {};
  const stemSources = {};
  const loadingStems = {};
  const transBuffers = {};
  const loadingTrans = {};

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function currentMasterLevel() {
    return isWorkPage || isWorkOverlayOpen ? WORK_LEVEL : LANDING_LEVEL;
  }

  function initStemGainBus(ac) {
    for (const key of Object.keys(STEMS)) {
      const g = ac.createGain();
      g.gain.value = 0.0001;
      g.connect(duckGain);
      stemGains[key] = g;
    }
  }

  function buildMasterBus(ac) {
    masterGain = ac.createGain();
    masterGain.gain.value = 0.0001;
    duckGain = ac.createGain();
    duckGain.gain.value = 1.0;
    duckGain.connect(masterGain);
    masterGain.connect(ac.destination);
    initStemGainBus(ac);
  }

  function ensureContext() {
    if (useFallback) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      buildMasterBus(ctx);
    }
    return ctx;
  }

  async function fetchDecodedAudio(ac, url) {
    try {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      return await ac.decodeAudioData(await resp.arrayBuffer());
    } catch {
      return null;
    }
  }

  function loadStem(key) {
    if (stemBuffers[key]) return Promise.resolve(stemBuffers[key]);
    if (loadingStems[key]) return loadingStems[key];
    const ac = ensureContext();
    if (!ac) return Promise.resolve(null);
    loadingStems[key] = fetchDecodedAudio(ac, STEMS[key]).then((buf) => {
      if (!buf) return null;
      stemBuffers[key] = buf;
      if (desiredPlaying) startStemSource(key);
      return buf;
    });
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
    src.start(0, elapsedSec % Math.max(0.1, buf.duration));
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

  function computeIntroPanopticonLevel(hero) {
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
    return clamp01(openingFade * 0.60 + questionFade * 0.20);
  }

  function computeZoneTargets() {
    if (isWorkPage || isWorkOverlayOpen) return GREYZONE_MIX;
    const hero = document.querySelector("#progress");
    const explore = document.querySelector("#explore");
    const trans = document.querySelector("#transformation");
    if (!hero || !explore || !trans) return GREYZONE_MIX;
    const midY = window.innerHeight * 0.45;
    if (trans.getBoundingClientRect().top <= midY) return HARMONY_MIX;
    if (explore.getBoundingClientRect().top <= midY) return GREYZONE_MIX;
    return { zone: "intro", spine: 0.36, panopticon: computeIntroPanopticonLevel(hero), greyzone: 0.0, harmony: 0.0 };
  }

  function loadTransition(key) {
    if (transBuffers[key]) return Promise.resolve(transBuffers[key]);
    if (loadingTrans[key]) return loadingTrans[key];
    const ac = ensureContext();
    if (!ac) return Promise.resolve(null);
    loadingTrans[key] = fetchDecodedAudio(ac, TRANSITIONS[key]).then((buf) => {
      if (buf) transBuffers[key] = buf;
      return buf;
    });
    return loadingTrans[key];
  }

  function fireTransitionBuffer(buf, gainVal) {
    if (!buf || !desiredPlaying || !ctx) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = gainVal;
    src.connect(g);
    g.connect(masterGain);
    src.start(0);
  }

  function playTransition(key, gainVal = 0.56) {
    if (!ctx || !desiredPlaying || !masterGain || document.hidden) return;
    if (transBuffers[key]) fireTransitionBuffer(transBuffers[key], gainVal);
    else loadTransition(key).then((buf) => fireTransitionBuffer(buf, gainVal));
  }

  function maybePlayExploreTransition(nextZone) {
    const nowMs = performance.now();
    if (isWorkPage || isWorkOverlayOpen || lastZone !== "intro" || nextZone !== "greyzone") return;
    if (nowMs - lastExploreTransMs <= 4000) return;
    lastExploreTransMs = nowMs;
    playTransition("toExplore", 0.56);
  }

  function scheduleStemGains(targets, timeConstant) {
    const now = ctx.currentTime;
    for (const key of Object.keys(STEMS)) {
      if (stemGains[key]) stemGains[key].gain.setTargetAtTime(Math.max(0.0001, targets[key] || 0), now, timeConstant);
    }
  }

  function preloadPriorityStems(zone) {
    const order =
      zone === "harmony" ? ["spine", "harmony", "greyzone", "panopticon"] :
      zone === "greyzone" ? ["spine", "greyzone", "harmony", "panopticon"] :
      ["spine", "panopticon", "greyzone", "harmony"];
    for (const key of order) if (!stemBuffers[key] && !loadingStems[key]) loadStem(key);
    if (!isWorkPage && !transBuffers.toExplore && !loadingTrans.toExplore) loadTransition("toExplore");
  }

  function applyZoneMix(timeConstant = 0.48) {
    if (!ctx || !desiredPlaying) return;
    const targets = computeZoneTargets();
    maybePlayExploreTransition(targets.zone);
    lastZone = targets.zone;
    scheduleStemGains(targets, timeConstant);
    preloadPriorityStems(targets.zone);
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
    const step = (now) => {
      const p = clamp01((now - t0) / Math.max(1, ms));
      fallbackAudio.volume = clamp01(s + (goal - s) * (p * (2 - p)));
      if (p < 1) fallbackRaf = requestAnimationFrame(step);
      else if (onDone) onDone();
    };
    fallbackRaf = requestAnimationFrame(step);
  }

  function syncToggleUi() {
    toggle.setAttribute("aria-pressed", String(desiredPlaying));
    if (activeIframe?.contentWindow) {
      activeIframe.contentWindow.postMessage({ type: "duality:sync-sound", playing: desiredPlaying }, "*");
    }
  }

  async function startWebAudioPlayback() {
    const ac = ensureContext();
    if (!ac) return;
    if (ac.state === "suspended") {
      try { await ac.resume(); } catch {}
    }
    applyZoneMix(0.22);
    for (const key of Object.keys(stemBuffers)) startStemSource(key);
    glideMasterTo(currentMasterLevel(), 0.22);
  }

  function enableAudio() {
    desiredPlaying = true;
    syncToggleUi();
    saveState();
    if (useFallback) startFallback();
    else startWebAudioPlayback();
  }

  function disableAudio() {
    desiredPlaying = false;
    syncToggleUi();
    saveState();
    if (useFallback) {
      fadeFallback(0, 320, () => fallbackAudio && fallbackAudio.pause());
      return;
    }
    fadeMasterOut(0.32, () => { if (!desiredPlaying) stopAllSources(); });
  }

  function saveState() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ playing: desiredPlaying, anchorMs: navAnchorMs }));
    } catch {}
  }

  function restoreState() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
      if (saved?.anchorMs) navAnchorMs = saved.anchorMs;
      if (saved?.playing) enableAudio();
    } catch {}
  }

  function glideAmbientLevel(level, fallbackMs, timeConstant) {
    if (!desiredPlaying) return;
    if (useFallback) fadeFallback(level, fallbackMs);
    else {
      applyZoneMix(0.45);
      glideMasterTo(level, timeConstant);
    }
  }

  function createOverlayIframe(url) {
    const iframe = document.createElement("iframe");
    iframe.src = url;
    iframe.title = "Duality Artwork";
    iframe.allow = "autoplay; fullscreen";
    iframe.style.cssText = "width:100%;height:100%;border:0;display:block;background:#080808;";
    return iframe;
  }

  function createOverlayDom(url, reduced) {
    const overlay = document.createElement("div");
    overlay.className = "du-work-overlay";
    const trans = reduced ? "transition:none" : "transition:opacity 520ms cubic-bezier(0.22, 1, 0.36, 1)";
    overlay.style.cssText = `position:fixed;inset:0;z-index:950;background:#080808;opacity:0;${trans};will-change:opacity;`;
    const iframe = createOverlayIframe(url);
    overlay.append(iframe);
    return { overlay, iframe };
  }

  function attachOverlayReveal(overlay, iframe) {
    let revealed = false;
    const reveal = () => {
      if (revealed || activeOverlay !== overlay) return;
      revealed = true;
      iframe.contentWindow?.postMessage({ type: "duality:sync-sound", playing: desiredPlaying }, "*");
      requestAnimationFrame(() => { overlay.style.opacity = "1"; });
    };
    iframe.addEventListener("load", reveal, { once: true });
    setTimeout(reveal, 240);
  }

  function openWorkOverlay(url, pushHistory = true) {
    if (activeOverlay) closeWorkOverlay(false);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    isWorkOverlayOpen = true;
    saveState();
    glideAmbientLevel(WORK_LEVEL, 600, 0.30);
    const { overlay, iframe } = createOverlayDom(url, reduced);
    document.body.append(overlay);
    document.documentElement.style.overflow = "hidden";
    activeOverlay = overlay;
    activeIframe = iframe;
    attachOverlayReveal(overlay, iframe);
    if (pushHistory) { try { history.pushState({ dualityWork: url }, "", window.location.href); } catch {} }
  }

  function dismissOverlayDom(overlay) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      overlay.remove();
      return;
    }
    overlay.style.transition = "opacity 460ms cubic-bezier(0.22, 1, 0.36, 1)";
    overlay.style.opacity = "0";
    setTimeout(() => overlay.remove(), 480);
  }

  function closeWorkOverlay(popHistory = false) {
    if (!activeOverlay) return;
    const overlay = activeOverlay;
    activeOverlay = null;
    activeIframe = null;
    isWorkOverlayOpen = false;
    document.documentElement.style.overflow = "";
    glideAmbientLevel(LANDING_LEVEL, 650, 0.32);
    dismissOverlayDom(overlay);
    if (popHistory && history.state?.dualityWork) { try { history.back(); } catch {} }
  }

  function handleWorkLinkClick(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href]");
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
    let dest;
    try { dest = new URL(link.href, window.location.href); } catch { return; }
    if (dest.origin === window.location.origin && /\/work-[abc]\.html$/i.test(dest.pathname)) {
      event.preventDefault();
      openWorkOverlay(dest.href, true);
    }
  }

  function resumeIfNeeded() {
    if (!desiredPlaying || !ctx || ctx.state !== "suspended") return;
    ctx.resume().then(() => {
      applyZoneMix(0.28);
      for (const key of Object.keys(stemBuffers)) startStemSource(key);
      glideMasterTo(currentMasterLevel(), 0.25);
    }).catch(() => {});
  }

  function onScrollUpdate() {
    if (!desiredPlaying || useFallback || isWorkOverlayOpen || scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      applyZoneMix(0.45);
    });
  }

  function setDuckGain(target, timeConstant) {
    if (!ctx || !duckGain) return;
    const now = ctx.currentTime;
    duckGain.gain.cancelScheduledValues(now);
    duckGain.gain.setValueAtTime(duckGain.gain.value, now);
    duckGain.gain.setTargetAtTime(target, now, timeConstant);
  }

  function handleAudioDuck(event) {
    if (!ctx || !duckGain || !desiredPlaying) return;
    const { depth = 0.64, holdMs = 800, releaseMs = 1000 } = event.detail || {};
    clearTimeout(duckTimer);
    setDuckGain(clamp01(depth), 0.08);
    duckTimer = setTimeout(() => setDuckGain(1.0, releaseMs / 3000), holdMs + 140);
  }

  if (!isWorkPage) {
    document.addEventListener("click", handleWorkLinkClick);
    window.addEventListener("message", (e) => { if (e.data?.type === "duality:close-work") closeWorkOverlay(true); });
    window.addEventListener("popstate", () => { if (activeOverlay) closeWorkOverlay(false); });
  }

  window.addEventListener("pointerdown", resumeIfNeeded, { passive: true });
  window.addEventListener("keydown", resumeIfNeeded, { passive: true });
  window.addEventListener("scroll", onScrollUpdate, { passive: true });
  window.addEventListener("resize", onScrollUpdate, { passive: true });
  document.addEventListener("duality:audio-duck", handleAudioDuck);

  toggle.addEventListener("click", () => {
    if (desiredPlaying) disableAudio();
    else enableAudio();
    document.dispatchEvent(new Event("duality:sound-toggle"));
  });

  document.addEventListener("visibilitychange", () => {
    if (!desiredPlaying || !ctx) return;
    glideMasterTo(document.hidden ? 0.0001 : currentMasterLevel(), document.hidden ? 0.12 : 0.24);
  });

  window.addEventListener("pagehide", () => {
    saveState();
    if (ctx && masterGain) masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    stopAllSources();
    if (fallbackAudio) fallbackAudio.pause();
  });

  window.addEventListener("pageshow", (e) => { if (e.persisted) restoreState(); });
  restoreState();
})();
