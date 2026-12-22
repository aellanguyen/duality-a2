/**
 * DUALITY — Experiment 3 (Echo of Erasure) Artwork Sound Engine
 * Strictly plays the 3 core artwork sounds only (no ambient bed, ready for main site integration):
 *   1. pull-from-monolith.wav          — pulling/carving a slice out of the monolith (Displacement)
 *   2. new-pattern.wav   — new circular monolith pattern & 3 staggered circles flying out (Reload / [R])
 *   3. connect-*.wav  — 7 warm velvet pentatonic notes (G3 A3 C4 D4 E4 G4 A4) for flowing Creation melody
 *
 * Flowing Generative Melody Theory (Connect — 7-Note Warm Pentatonic):
 *   - Scale: G3, A3, C4, D4, E4, G4, A4 (full warm A-minor / C-major pentatonic, zero dissonance on overlap)
 *   - Wave Momentum (Melodic Arcs): moves smoothly in rising/falling phrases (2-3 notes) instead of jittering
 *   - Gap-Fill Counterpoint: after any wide leap (>= 3 steps), gracefully steps back inward
 *   - 3-Note Freshness Memory: prevents repeats and suppresses recent 3-note loops so it never feels stiff
 *   - Gentle Phrase Cadence + Occasional Whisper Harmony: settles softly toward A3/C4/E4 on beat 4,
 *     with an occasional delayed soft harmonic shadow (5th/octave bloom) for human warmth
 *
 * Authorship, AI-Generated Code Citation & License (COMM2754):
 *   - Author & Sound Designer: Doan Nguyen Ngoc Khanh (s4135658) — recorded and designed 100%
 *     of the original foley/acoustic audio samples (exp3_pull, exp3_new_pattern, exp3_connect_1..7)
 *     and directed the pentatonic voice-leading, global mute sync, and interaction mapping.
 *   - AI-Generated Code Citation: Web Audio API buffer loader, Markov melodic-arc scheduler,
 *     and global .bgm-toggle masterGain sync co-developed with Google Gemini (2026) and edited
 *     and verified by the author.
 *   - License: Released under GNU GPL-3.0 (see LICENSE file). Uses standard browser Web Audio API.
 */
(function initExp3SoundEngine() {
  const SFX_VOLUME = 0.88;

  const FILES = {
    pull: "./assets/audio/work-c/pull-from-monolith.wav",
    newPattern: "./assets/audio/work-c/new-pattern.wav",
    connect1: "./assets/audio/work-c/connect-g3.wav",
    connect2: "./assets/audio/work-c/connect-a3.wav",
    connect3: "./assets/audio/work-c/connect-c4.wav",
    connect4: "./assets/audio/work-c/connect-d4.wav",
    connect5: "./assets/audio/work-c/connect-e4.wav",
    connect6: "./assets/audio/work-c/connect-g4.wav",
    connect7: "./assets/audio/work-c/connect-a4.wav",
  };

  // Smooth voice-leading base weights across 0..6 (G3, A3, C4, D4, E4, G4, A4)
  const MARKOV_WEIGHTS = [
    [0.00, 0.36, 0.38, 0.18, 0.08, 0.00, 0.00],
    [0.20, 0.00, 0.36, 0.24, 0.16, 0.04, 0.00],
    [0.10, 0.24, 0.00, 0.32, 0.24, 0.10, 0.00],
    [0.04, 0.14, 0.28, 0.00, 0.32, 0.18, 0.04],
    [0.00, 0.10, 0.22, 0.28, 0.00, 0.28, 0.12],
    [0.00, 0.04, 0.10, 0.22, 0.38, 0.00, 0.26],
    [0.00, 0.00, 0.08, 0.18, 0.34, 0.40, 0.00],
  ];

  const HARMONY_SHADOW = { 0: 4, 1: 4, 2: 5, 3: 1, 4: 1, 5: 2, 6: 4 };
  const CADENCE_ANCHORS = new Set([1, 2, 4]);
  const PHRASE_DYNAMICS = [0.88, 0.78, 0.84, 0.74];

  let useHtmlFallback = window.location.protocol === "file:";
  let ctx = null;
  let masterGain = null;
  const buffers = {};
  let preloadPromise = null;
  let unlocked = false;

  let lastPullMs = 0;
  let lastPatternMs = 0;
  let lastConnectMs = 0;

  let curNote = -1;
  let history = [];
  let lastJump = 0;
  let trend = 1;
  let trendSteps = 0;
  let phraseBeat = 0;

  function isSiteAudioEnabled() {
    const toggle = document.querySelector(".bgm-toggle");
    return !toggle || toggle.getAttribute("aria-pressed") === "true";
  }

  function syncMasterGain(fadeSec = 0.12) {
    if (!ctx || !masterGain) return;
    const target = isSiteAudioEnabled() ? 1.0 : 0.0001;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
    masterGain.gain.linearRampToValueAtTime(target, now + fadeSec);
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function pickWeighted(weights) {
    let total = weights.reduce((a, b) => a + b, 0);
    if (total <= 0) return 2;
    let r = Math.random() * total;
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i];
      if (r <= 0) return i;
    }
    return weights.length - 1;
  }

  function resetMelodyState() {
    curNote = -1;
    history = [];
    lastJump = 0;
    trend = Math.random() < 0.5 ? 1 : -1;
    trendSteps = 0;
    phraseBeat = 0;
  }

  function pickOpeningNote() {
    const openings = [1, 2, 3, 4];
    const start = openings[Math.floor(Math.random() * openings.length)];
    curNote = start;
    history = [start];
    lastJump = 0;
    trend = start <= 2 ? 1 : -1;
    trendSteps = 0;
    phraseBeat = 0;
    return { idx: curNote, vol: PHRASE_DYNAMICS[0], bloomHarmony: false };
  }

  function updateWaveTrend() {
    if (curNote <= 1) {
      trend = 1;
      trendSteps = 0;
    } else if (curNote >= 5) {
      trend = -1;
      trendSteps = 0;
    } else if (trendSteps >= 3 || (trendSteps >= 2 && Math.random() < 0.45)) {
      trend = -trend;
      trendSteps = 0;
    }
  }

  function applyWaveWeights(w) {
    updateWaveTrend();
    for (let i = 0; i < 7; i++) {
      const diff = i - curNote;
      if (diff * trend > 0) w[i] *= 1.85;
      else if (diff * trend < 0) w[i] *= 0.65;
    }
  }

  function applyGapFillWeights(w) {
    if (Math.abs(lastJump) < 3) return;
    const backDir = lastJump > 0 ? -1 : 1;
    for (let i = 0; i < 7; i++) {
      const step = (i - curNote) * backDir;
      if (step === 1 || step === 2) w[i] *= 3.0;
      else if (step <= 0) w[i] *= 0.2;
    }
  }

  function applyFreshnessAndCadence(w, beat) {
    const n = history.length;
    if (n >= 1) w[history[n - 1]] = 0;
    if (n >= 2) w[history[n - 2]] *= 0.14;
    if (n >= 3) w[history[n - 3]] *= 0.42;
    if (beat === 3) {
      for (let i = 0; i < 7; i++) if (CADENCE_ANCHORS.has(i)) w[i] *= 1.9;
    }
  }

  function commitChosenNote(chosen, beat) {
    const jump = chosen - curNote;
    if (jump * trend > 0) trendSteps += 1;
    else {
      trend = jump > 0 ? 1 : -1;
      trendSteps = 1;
    }
    lastJump = jump;
    curNote = chosen;
    history.push(chosen);
    if (history.length > 3) history.shift();
    phraseBeat = beat;
  }

  function nextMelodicNote(nowMs) {
    if (curNote < 0 || (lastConnectMs > 0 && nowMs - lastConnectMs > 7000)) {
      return pickOpeningNote();
    }
    const w = MARKOV_WEIGHTS[curNote].slice();
    const beat = (phraseBeat + 1) % 4;
    applyWaveWeights(w);
    applyGapFillWeights(w);
    applyFreshnessAndCadence(w, beat);
    commitChosenNote(pickWeighted(w), beat);
    const vol = PHRASE_DYNAMICS[beat] * (0.95 + Math.random() * 0.10);
    return { idx: curNote, vol, bloomHarmony: beat === 3 && Math.random() < 0.35 };
  }

  function ensureWebAudio() {
    if (useHtmlFallback) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) {
        useHtmlFallback = true;
        return null;
      }
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = isSiteAudioEnabled() ? 1.0 : 0.0001;
      masterGain.connect(ctx.destination);
    }
    return ctx;
  }

  async function decodeFileBuffer(ac, key, url) {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error("HTTP " + resp.status);
    buffers[key] = await ac.decodeAudioData(await resp.arrayBuffer());
  }

  function preloadBuffers() {
    if (useHtmlFallback) return Promise.resolve();
    if (preloadPromise) return preloadPromise;
    const ac = ensureWebAudio();
    if (!ac) return Promise.resolve();
    const jobs = Object.entries(FILES).map(([k, u]) => decodeFileBuffer(ac, k, u));
    preloadPromise = Promise.all(jobs).catch(() => { useHtmlFallback = true; });
    return preloadPromise;
  }

  function playHtmlOneShot(key, vol, rate) {
    try {
      const a = new Audio(FILES[key]);
      a.volume = vol;
      a.playbackRate = rate;
      a.preservesPitch = false;
      a.play().catch(() => {});
    } catch (_) {}
  }

  function playWebAudioOneShot(ac, buf, vol, rate) {
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const g = ac.createGain();
    g.gain.value = vol;
    src.connect(g);
    g.connect(masterGain);
    src.start(0);
  }

  function playOneShot(key, { volume = 1.0, rate = 1.0, allowBeforeGesture = false } = {}) {
    if (!isSiteAudioEnabled() || (!unlocked && !allowBeforeGesture) || document.hidden) return;
    if (window.dualityEmbed && !window.dualityEmbed.sound) return;
    const finalVol = clamp(volume * SFX_VOLUME, 0.0, 1.0);
    const finalRate = clamp(rate, 0.70, 1.40);
    if (useHtmlFallback) return playHtmlOneShot(key, finalVol, finalRate);
    const ac = ensureWebAudio();
    const buf = buffers[key];
    if (!ac || !buf || !masterGain) return;
    if (ac.state === "suspended") {
      ac.resume().catch(() => {});
      if (!unlocked) return;
    }
    playWebAudioOneShot(ac, buf, finalVol, finalRate);
  }

  function unlock() {
    if (unlocked) {
      if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
      return;
    }
    unlocked = true;
    if (!useHtmlFallback) {
      const ac = ensureWebAudio();
      if (ac && ac.state === "suspended") ac.resume().catch(() => {});
      preloadBuffers();
    }
  }

  function fadeMasterOnExit() {
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
    masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.24);
  }

  function onFirstGesture() {
    unlock();
    window.removeEventListener("pointerdown", onFirstGesture, true);
    window.removeEventListener("keydown", onFirstGesture, true);
  }

  function playPull(radiusRatio = 0.16, vol = 0.92) {
    const now = performance.now();
    if (now - lastPullMs < 90) return;
    lastPullMs = now;
    const sizeNorm = clamp((radiusRatio - 0.08) / 0.22, 0, 1);
    const sizeRate = 1.10 - 0.22 * sizeNorm;
    const jitter = 1.0 + (Math.random() - 0.5) * 0.05;
    playOneShot("pull", { volume: vol, rate: sizeRate * jitter });
  }

  function playNewPattern() {
    const now = performance.now();
    if (now - lastPatternMs < 350) return;
    lastPatternMs = now;
    resetMelodyState();
    const rate = 0.985 + Math.random() * 0.03;
    if (!useHtmlFallback && !buffers.newPattern) {
      preloadBuffers().then(() => {
        if (performance.now() - now < 350) playOneShot("newPattern", { volume: 0.92, rate, allowBeforeGesture: true });
      });
      return;
    }
    playOneShot("newPattern", { volume: 0.92, rate, allowBeforeGesture: true });
  }

  function playConnect() {
    const now = performance.now();
    if (now - lastConnectMs < 220) return;
    const { idx, vol, bloomHarmony } = nextMelodicNote(now);
    lastConnectMs = now;
    playOneShot("connect" + (idx + 1), { volume: vol, rate: 1.0 });
    if (bloomHarmony && HARMONY_SHADOW[idx] !== undefined) {
      const compIdx = HARMONY_SHADOW[idx];
      setTimeout(() => playOneShot("connect" + (compIdx + 1), { volume: vol * 0.42, rate: 1.0 }), 125);
    }
  }

  window.addEventListener("pointerdown", onFirstGesture, true);
  window.addEventListener("keydown", onFirstGesture, true);
  document.addEventListener("duality:sound-toggle", () => {
    if (isSiteAudioEnabled()) unlock();
    syncMasterGain(0.14);
  });
  document.addEventListener("duality:page-exit", fadeMasterOnExit);
  window.addEventListener("DOMContentLoaded", () => {
    if (!useHtmlFallback) preloadBuffers();
    if (isSiteAudioEnabled()) unlock();
  });

  window.Exp3Sound = { unlock, playPull, playNewPattern, playConnect };
})();
