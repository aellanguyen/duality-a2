/**
 * DUALITY — Web Audio UI Micro-Interaction Sound Controller
 * Author & Sound Designer: Doan Nguyen Ngoc Khanh (s4135658) — Group HelloWorld.
 *   Recorded and designed 100% original foley UI cues (sound-toggle, soft Spine Air nav-click,
 *   intro-scroll, create-now, quote-reveal, closing-cta) and calibrated the gain
 *   hierarchy and crossmodal audio-visual mappings.
 * AI-Generated Code Citation:
 *   Web Audio API polyphonic cue player, anti-spam cooldown, organic pitch/gain variation,
 *   and BGM auto-ducking trigger co-developed with Google Gemini (2026) and edited/tuned by
 *   the author.
 * License: GNU General Public License v3.0 (GPL-3.0). Uses standard browser Web Audio API.
 */
(() => {
  if (document.documentElement.classList.contains("technique-thumbnail") || window.dualityEmbed) return;

  const CUE_GAINS = {
    "sound-toggle": 0.62,
    "nav-click": 0.34,
    "intro-scroll": 0.64,
    "create-now": 0.72,
    "quote-reveal": 0.82,
    "closing-cta": 0.82,
  };

  const DUCK_CUES = {
    "quote-reveal": { depth: 0.62, holdMs: 900, releaseMs: 1100 },
    "closing-cta": { depth: 0.66, holdMs: 700, releaseMs: 900 },
  };

  const useFallback = window.location.protocol === "file:";
  let ctx = null;
  let cueMaster = null;
  const buffers = new Map();
  const loading = new Map();
  const htmlPools = new Map();
  const lastPlayed = new Map();

  function isSoundOn() {
    return document.querySelector(".bgm-toggle")?.getAttribute("aria-pressed") === "true";
  }

  function ensureContext() {
    if (useFallback) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      cueMaster = ctx.createGain();
      cueMaster.gain.value = 1.0;
      cueMaster.connect(ctx.destination);
    }
    return ctx;
  }

  async function fetchCueBuffer(ac, name) {
    try {
      const resp = await fetch(`assets/audio/ui/${name}.wav?v=navA3`);
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      const buf = await ac.decodeAudioData(await resp.arrayBuffer());
      buffers.set(name, buf);
      return buf;
    } catch {
      return null;
    }
  }

  function loadCue(name) {
    if (buffers.has(name)) return Promise.resolve(buffers.get(name));
    if (loading.has(name)) return loading.get(name);
    const ac = ensureContext();
    if (!ac) return Promise.resolve(null);
    const req = fetchCueBuffer(ac, name);
    loading.set(name, req);
    return req;
  }

  function preloadAllCues() {
    if (useFallback) return;
    for (const name of Object.keys(CUE_GAINS)) loadCue(name);
  }

  function createAudioVoice(name) {
    const a = new Audio(`assets/audio/ui/${name}.wav?v=navA3`);
    a.preload = "auto";
    a.preservesPitch = false;
    return a;
  }

  function getHtmlPool(name) {
    if (!htmlPools.has(name)) {
      htmlPools.set(name, Array.from({ length: 3 }, () => createAudioVoice(name)));
    }
    return htmlPools.get(name);
  }

  function playHtmlFallback(name, gain, rate) {
    const pool = getHtmlPool(name);
    const voice = pool.find((v) => v.paused) || pool[0];
    voice.volume = gain;
    voice.playbackRate = rate;
    voice.currentTime = 0;
    voice.play().catch(() => {});
  }

  function triggerDuck(name) {
    const cfg = DUCK_CUES[name];
    if (!cfg) return;
    document.dispatchEvent(new CustomEvent("duality:audio-duck", { detail: cfg }));
  }

  function passCooldown(name) {
    const now = performance.now();
    const cooldown = name === "nav-click" ? 95 : 65;
    if (now - (lastPlayed.get(name) || 0) < cooldown) return false;
    lastPlayed.set(name, now);
    return true;
  }

  function computeCueParams(name) {
    const baseGain = CUE_GAINS[name] ?? 0.62;
    const gainVal = name === "nav-click" ? baseGain * (0.88 + Math.random() * 0.14) : baseGain;
    const rate = name === "nav-click" ? 0.95 + Math.random() * 0.10 : 1.0;
    return { gainVal, rate };
  }

  function fireCueBuffer(ac, name, buf, gainVal, rate) {
    if (!buf || (name !== "sound-toggle" && !isSoundOn())) return;
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const g = ac.createGain();
    g.gain.value = gainVal;
    src.connect(g);
    g.connect(name === "sound-toggle" ? ac.destination : cueMaster);
    src.start(0);
    triggerDuck(name);
  }

  function playWebAudioCue(name, gainVal, rate) {
    const ac = ensureContext();
    if (!ac) return false;
    const ready = ac.state === "suspended" ? ac.resume().catch(() => {}) : Promise.resolve();
    const cached = buffers.get(name);
    if (cached && ac.state === "running") fireCueBuffer(ac, name, cached, gainVal, rate);
    else Promise.all([ready, cached ? Promise.resolve(cached) : loadCue(name)]).then(([, buf]) => fireCueBuffer(ac, name, buf, gainVal, rate));
    return true;
  }

  function playCue(name) {
    if (name !== "sound-toggle" && !isSoundOn()) return false;
    if (!passCooldown(name)) return false;
    const { gainVal, rate } = computeCueParams(name);
    if (useFallback) {
      triggerDuck(name);
      playHtmlFallback(name, gainVal, rate);
      return true;
    }
    return playWebAudioCue(name, gainVal, rate);
  }

  function rampCueMaster(target, durSec) {
    if (!ctx || !cueMaster) return;
    const now = ctx.currentTime;
    cueMaster.gain.cancelScheduledValues(now);
    cueMaster.gain.setValueAtTime(cueMaster.gain.value, now);
    cueMaster.gain.linearRampToValueAtTime(target, now + durSec);
  }

  function bindClickCues() {
    const clickCues = [
      [".create-cta", "create-now"],
      [".closing-cta", "closing-cta"],
      ["header nav a, header .brand, .work-controls button, .closing-meta a", "nav-click"],
    ];
    for (const [selector, cue] of clickCues) {
      document.querySelectorAll(selector).forEach((el) => el.addEventListener("click", () => playCue(cue)));
    }
  }

  function bindQuoteReveal() {
    const closingQuote = document.querySelector(".closing-quote");
    if (!closingQuote) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.55 && playCue("quote-reveal")) observer.disconnect();
      },
      { threshold: 0.55 }
    );
    observer.observe(closingQuote);
  }

  document.addEventListener("duality:sound-toggle", () => {
    const on = isSoundOn();
    rampCueMaster(on ? 1.0 : 0.0001, 0.12);
    if (on) preloadAllCues();
    playCue("sound-toggle");
  });

  document.addEventListener("duality:page-exit", () => rampCueMaster(0.0001, 0.24));

  if (isSoundOn()) preloadAllCues();
  if (!document.querySelector(".hero")) return;

  let introPlayed = false;
  addEventListener(
    "scroll",
    () => {
      if (!introPlayed && scrollY > 0 && scrollY < innerHeight * 0.75) introPlayed = playCue("intro-scroll");
    },
    { passive: true }
  );
  bindClickCues();
  bindQuoteReveal();
})();
