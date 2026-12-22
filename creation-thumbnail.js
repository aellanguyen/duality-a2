/**
 * DUALITY — Creation & Displacement Interactive Thumbnail Preview (Frame 10)
 * Author & Visual Designer: Doan Nguyen Ngoc Khanh (s4135658) — Group HelloWorld.
 *   Designed the original 11-ellipse monochrome Figma Frame 10 artwork and hover choreography.
 * Group Framework Citation:
 *   Motion tokens, <= 32 CSS px secondary budget, +-2 deg tilt cap, and monochrome palette
 *   follow "DUALITY — Animation & Visual Framework v1.0" (Group HelloWorld: Hoang Minh Y
 *   Nguyen - s4087494, To Pham Chau Bao - s3891976, Doan Nguyen Ngoc Khanh - s4135658,
 *   11 Dec 2026; see DUALITY_Animation_Framework_v1.md).
 * AI-Generated Code Citation:
 *   Canvas2D angular/radial gradient renderer and spring-damped hover parallax loop
 *   co-developed with Google Gemini (2026) and edited/tuned by the author.
 * License: GNU General Public License v3.0 (GPL-3.0).
 */
(function attachDualityFrame10() {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const DEG = Math.PI / 180;
  const MASTER_R = 411.5;

  const DU = {
    LIFT_Y_PX: -12,
    LIFT_SCALE: 1.038,
    TILT_MAX_DEG: 2.0,         // Framework +-2 deg max
    SECONDARY_BUDGET_PX: 28,   // strictly within <= 32 CSS px budget
    TAU_LIFT_IN_MS: 130,
    TAU_LIFT_OUT_MS: 185,
  };

  // Exact Figma Frame 10 (173:36) 11-Ellipse Dataset + per-layer spring personality
  const FRAME10_LAYERS = [
    // 0: Ellipse 3 (173:37) — Master angular circle (anchored rim, tiny seam sway)
    {
      kind: "angular",
      dx: 0.0,
      dy: 0.0,
      r: 411.5,
      opacity: 0.92,
      startRad: 181.59 * DEG,
      stops: [
        [0.0, "rgb(227,227,227)"],
        [0.5, "rgb(139,139,139)"],
        [1.0, "rgb(50,50,50)"],
      ],
      depth: 0.0,
      rotSway: 0.10,
      k: 34,
      c: 7.4,
      phase: 0.0,
    },
    // 1: Ellipse 10 (173:39) — Bottom angular crescent orb
    {
      kind: "angular",
      dx: 948.63 - 959.5,
      dy: 742.63 - 539.5,
      r: 206.16,
      opacity: 0.78,
      startRad: 21.21 * DEG,
      stops: [
        [0.0, "rgb(227,227,227)"],
        [0.5, "rgb(139,139,139)"],
        [1.0, "rgb(50,50,50)"],
      ],
      depth: 0.34,
      rotSway: -0.22,
      k: 30,
      c: 6.4,
      phase: 0.7,
    },
    // 2: Ellipse 11 (173:40) — Upper-right angular eclipse orb
    {
      kind: "angular",
      dx: 1101.62 - 959.5,
      dy: 385.63 - 539.5,
      r: 206.16,
      opacity: 0.86,
      startRad: 307.48 * DEG,
      stops: [
        [0.0, "rgb(227,227,227)"],
        [0.5, "rgb(139,139,139)"],
        [1.0, "rgb(50,50,50)"],
      ],
      depth: 0.40,
      rotSway: 0.20,
      k: 32,
      c: 6.6,
      phase: 1.5,
    },
    // 3: Ellipse 9 (173:41) — Center translucent radial lens
    {
      kind: "radial",
      dx: 960 - 959.5,
      dy: 539 - 539.5,
      r: 204,
      opacity: 0.63,
      fx: 0,
      fy: 0,
      gradR: 1.0,
      stops: [
        [0.0, "rgb(0,0,0)"],
        [1.0, "rgb(217,217,217)"],
      ],
      depth: -0.26, // counter-sway for tactile depth
      rotSway: 0,
      k: 26,
      c: 6.2,
      phase: 2.1,
    },
    // 4: Ellipse 12 (173:42) — Upper-left soft radial mist
    {
      kind: "radial",
      dx: 829.5 - 959.5,
      dy: 460.5 - 539.5,
      r: 259.5,
      opacity: 0.13,
      fx: 0,
      fy: 0,
      gradR: 1.0,
      stops: [
        [0.0, "rgb(0,0,0)"],
        [1.0, "rgb(255,255,255)"],
      ],
      depth: -0.22,
      rotSway: 0,
      k: 24,
      c: 6.0,
      phase: 2.9,
    },
    // 5: Ellipse 13 (173:43) — Right sweeping radial lens
    {
      kind: "radial",
      dx: 1079.5 - 959.5,
      dy: 532.5 - 539.5,
      r: 291.5,
      opacity: 0.40,
      fx: 0,
      fy: 0,
      gradR: 1.0,
      stops: [
        [0.0, "rgb(0,0,0)"],
        [1.0, "rgb(217,217,217)"],
      ],
      depth: -0.28,
      rotSway: 0,
      k: 25,
      c: 6.1,
      phase: 3.6,
    },
    // 6: Ellipse 9 (173:44) — Lower-center soft core orb
    {
      kind: "radial",
      dx: 959.5 - 959.5,
      dy: 640.5 - 539.5,
      r: 101.5,
      opacity: 0.30,
      fx: 0,
      fy: 0,
      gradR: 1.0,
      stops: [
        [0.0, "rgb(131,131,131)"],
        [1.0, "rgb(15,15,15)"],
      ],
      depth: 0.52,
      rotSway: 0,
      k: 34,
      c: 6.3,
      phase: 4.2,
    },
    // 7: Ellipse 9 (173:45) — Lower-left dark counterweight dot
    {
      kind: "linear",
      dx: 749.5 - 959.5,
      dy: 704.5 - 539.5,
      r: 45.5,
      opacity: 0.52,
      stops: [
        [0.0, "rgb(15,15,15)"],
        [1.0, "rgb(0,0,0)"],
      ],
      depth: 0.88,
      rotSway: 0,
      k: 38,
      c: 5.8,
      phase: 1.1,
    },
    // 8: Ellipse 14 (173:49) — Upper-right dark counterweight dot
    {
      kind: "linear",
      dx: 1101.5 - 959.5,
      dy: 385.5 - 539.5,
      r: 45.5,
      opacity: 0.52,
      stops: [
        [0.0, "rgb(15,15,15)"],
        [1.0, "rgb(0,0,0)"],
      ],
      depth: 0.88,
      rotSway: 0,
      k: 36,
      c: 5.7,
      phase: 4.4,
    },
    // 9: Ellipse 10 (173:46) — Left sculptural 3D shaded sphere
    {
      kind: "radial",
      dx: 755.5 - 959.5,
      dy: 535.5 - 539.5,
      r: 104.5,
      opacity: 0.57,
      fx: -0.22,
      fy: -0.40,
      gradR: 1.41,
      stops: [
        [0.0, "rgb(184,184,184)"],
        [1.0, "rgb(0,0,0)"],
      ],
      depth: 1.0,
      rotSway: 0,
      k: 31,
      c: 5.5,
      phase: 2.4,
    },
    // 10: Ellipse 9 (173:47) — Right-center crisp angular prism lens
    {
      kind: "angular",
      dx: 1135.5 - 959.5,
      dy: 510.5 - 539.5,
      r: 175.5,
      opacity: 0.58,
      startRad: 246.37 * DEG,
      stops: [
        [0.0, "rgb(47,47,47)"],
        [1.0, "rgb(215,215,215)"],
      ],
      depth: 0.64,
      rotSway: -0.28,
      k: 29,
      c: 5.9,
      phase: 5.1,
    },
  ];

  function damp(cur, target, dtSec, tauMs) {
    const tau = Math.max(tauMs / 1000, 0.0001);
    return target + (cur - target) * Math.exp(-Math.max(0, dtSec) / tau);
  }

  function clampVec(x, y, maxLen) {
    const len = Math.hypot(x, y);
    if (len <= maxLen || len === 0) return { x, y };
    const s = maxLen / len;
    return { x: x * s, y: y * s };
  }

  class Frame10TactileHover {
    constructor(el) {
      this.el = el;
      this.initStageDom();
      this.initSpringState();
      this.bindEvents();
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.el);
      this.resize();
      this.render();
    }

    initStageDom() {
      this.canvas = document.createElement("canvas");
      this.canvas.className = "creation-canvas";
      this.ctx = this.canvas.getContext("2d");
      const stage = document.createElement("div");
      stage.className = "creation-stage";
      stage.appendChild(this.canvas);
      this.el.prepend(stage);
    }

    initSpringState() {
      this.springs = FRAME10_LAYERS.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0 }));
      this.hovered = false;
      this.lift = this.floatTime = 0;
      this.ptrX = this.ptrY = this.prevPtrX = this.prevPtrY = 0;
      this.smoothPtrX = this.smoothPtrY = 0;
      this.w = this.h = this.dpr = 1;
      this.rafId = null;
      this.lastTs = performance.now();
    }

    bindEvents() {
      this.el.addEventListener("pointerenter", (e) => this.onPointerEnter(e));
      this.el.addEventListener("pointermove", (e) => this.onPointerMove(e));
      this.el.addEventListener("pointerleave", () => this.onPointerLeave());
    }

    activateHover() {
      this.hovered = true;
      this.el.classList.add("is-lifted");
      this.triggerLiftImpulse(1);
    }

    onPointerEnter(e) {
      if (reducedMotion.matches || e.pointerType === "touch") return;
      this.updatePointer(e, true);
      if (!this.hovered) this.activateHover();
      this.startLoop();
    }

    applyMotionImpulse() {
      const dvx = this.ptrX - this.prevPtrX;
      const dvy = this.ptrY - this.prevPtrY;
      for (let i = 0; i < FRAME10_LAYERS.length; i++) {
        const L = FRAME10_LAYERS[i];
        const sp = this.springs[i];
        sp.vx += dvx * 78 * L.depth;
        sp.vy += dvy * 78 * L.depth;
        if (L.rotSway) sp.vr += (dvx - dvy * 0.5) * 1.15 * L.rotSway;
      }
    }

    onPointerMove(e) {
      if (reducedMotion.matches || e.pointerType === "touch") return;
      const wasHovered = this.hovered;
      this.updatePointer(e, !wasHovered);
      if (!wasHovered) this.activateHover();
      else this.applyMotionImpulse();
      this.startLoop();
    }

    onPointerLeave() {
      if (!this.hovered) return;
      this.hovered = false;
      this.el.classList.remove("is-lifted");
      this.ptrX = this.ptrY = 0;
      this.triggerLiftImpulse(-0.55);
      this.startLoop();
    }

    updatePointer(e, resetPrev) {
      const rect = this.el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
      this.prevPtrX = resetPrev ? nx : this.ptrX;
      this.prevPtrY = resetPrev ? ny : this.ptrY;
      this.ptrX = nx;
      this.ptrY = ny;
    }

    // Gentle upward/downward physical impulse when lifting or setting down the monolith
    triggerLiftImpulse(sign) {
      for (let i = 0; i < FRAME10_LAYERS.length; i++) {
        const L = FRAME10_LAYERS[i];
        const sp = this.springs[i];
        const dirX = Math.cos(L.phase) * 0.65;
        sp.vx += sign * dirX * 52 * L.depth;
        sp.vy += sign * (-92 * L.depth - 14 * Math.sign(L.depth || 1));
        if (L.rotSway) {
          sp.vr += sign * L.rotSway * 1.45;
        }
      }
    }

    resize() {
      const rect = this.el.getBoundingClientRect();
      this.w = Math.max(1, Math.round(rect.width));
      this.h = Math.max(1, Math.round(rect.height));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      this.canvas.width = Math.round(this.w * this.dpr);
      this.canvas.height = Math.round(this.h * this.dpr);
      this.render();
    }

    updateLiftTransform(dt) {
      this.lift = damp(this.lift, this.hovered ? 1 : 0, dt, this.hovered ? DU.TAU_LIFT_IN_MS : DU.TAU_LIFT_OUT_MS);
      this.smoothPtrX = damp(this.smoothPtrX, this.hovered ? this.ptrX : 0, dt, 110);
      this.smoothPtrY = damp(this.smoothPtrY, this.hovered ? this.ptrY : 0, dt, 110);
      this.floatTime = this.hovered ? this.floatTime + dt : damp(this.floatTime, 0, dt, 220);
      const liftY = DU.LIFT_Y_PX * this.lift;
      const liftScale = 1 + (DU.LIFT_SCALE - 1) * this.lift;
      const rotY = this.smoothPtrX * DU.TILT_MAX_DEG * this.lift;
      const rotX = -this.smoothPtrY * DU.TILT_MAX_DEG * this.lift;
      this.el.style.transform = `translate3d(0, ${liftY.toFixed(2)}px, 0) scale(${liftScale.toFixed(4)}) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    }

    stepLayerSpring(L, sp, dt, maxShift) {
      const buoyX = this.hovered ? Math.sin(this.floatTime * 1.85 + L.phase) * 3.8 * L.depth * this.lift : 0;
      const buoyY = this.hovered ? Math.cos(this.floatTime * 1.45 + L.phase * 1.3) * 3.8 * L.depth * this.lift : 0;
      const targetX = this.hovered ? this.smoothPtrX * maxShift * L.depth + buoyX : 0;
      const targetY = this.hovered ? this.smoothPtrY * maxShift * L.depth + buoyY : 0;
      const targetR = this.hovered ? (this.smoothPtrX * 0.75 - this.smoothPtrY * 0.45) * L.rotSway + Math.sin(this.floatTime * 1.6 + L.phase) * 0.045 * L.rotSway * this.lift : 0;
      sp.vx += (L.k * (targetX - sp.x) - L.c * sp.vx) * dt;
      sp.vy += (L.k * (targetY - sp.y) - L.c * sp.vy) * dt;
      sp.vr += (L.k * 0.85 * (targetR - sp.r) - L.c * 0.92 * sp.vr) * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.r += sp.vr * dt;
      return Math.max(Math.abs(sp.x), Math.abs(sp.y), Math.abs(sp.vx) * 0.08, Math.abs(sp.vy) * 0.08, Math.abs(sp.r) * 12, Math.abs(sp.vr) * 2);
    }

    resetSettledState() {
      this.lift = this.floatTime = this.smoothPtrX = this.smoothPtrY = 0;
      this.el.style.transform = "translate3d(0, 0, 0) scale(1)";
      for (const sp of this.springs) sp.x = sp.y = sp.vx = sp.vy = sp.r = sp.vr = 0;
      this.render();
      this.rafId = null;
    }

    tickFrame(now) {
      const dt = Math.min(0.033, Math.max(0.001, (now - this.lastTs) / 1000));
      this.lastTs = now;
      this.updateLiftTransform(dt);
      const maxShift = Math.min(20, DU.SECONDARY_BUDGET_PX * 0.72);
      let maxEnergy = 0;
      for (let i = 0; i < FRAME10_LAYERS.length; i++) {
        maxEnergy = Math.max(maxEnergy, this.stepLayerSpring(FRAME10_LAYERS[i], this.springs[i], dt, maxShift));
      }
      this.render();
      if (!this.hovered && this.lift < 0.002 && maxEnergy < 0.04) this.resetSettledState();
      else this.rafId = requestAnimationFrame((ts) => this.tickFrame(ts));
    }

    startLoop() {
      if (this.rafId !== null) return;
      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame((ts) => this.tickFrame(ts));
    }

    applyGradientStops(grad, stops) {
      for (let s = 0; s < stops.length; s++) grad.addColorStop(stops[s][0], stops[s][1]);
      return grad;
    }

    buildLayerGradient(ctx, L, sp, px, py, r) {
      if (L.kind === "angular") {
        return this.applyGradientStops(ctx.createConicGradient(L.startRad + sp.r, px, py), L.stops);
      }
      if (L.kind === "radial") {
        const hlX = L.fx !== 0 ? this.smoothPtrX * 0.24 * this.lift : 0;
        const hlY = L.fy !== 0 ? (this.smoothPtrY * 0.24 - 0.06) * this.lift : 0;
        const fx = px + (L.fx + hlX) * r;
        const fy = py + (L.fy + hlY) * r;
        return this.applyGradientStops(ctx.createRadialGradient(fx, fy, 0, fx, fy, r * (L.gradR || 1)), L.stops);
      }
      return this.applyGradientStops(ctx.createLinearGradient(px, py - r, px, py + r), L.stops);
    }

    drawLayer(ctx, i, cx0, cy0, scale) {
      const L = FRAME10_LAYERS[i];
      const sp = this.springs[i];
      const c = clampVec(sp.x, sp.y, DU.SECONDARY_BUDGET_PX);
      const px = i === 0 ? cx0 : cx0 + L.dx * scale + c.x;
      const py = i === 0 ? cy0 : cy0 + L.dy * scale + c.y;
      const r = L.r * scale * (i === 0 ? 1.01 : 1 + Math.max(-0.02, Math.min(0.02, -sp.y * 0.0012)));
      ctx.save();
      ctx.globalAlpha = L.opacity;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fillStyle = this.buildLayerGradient(ctx, L, sp, px, py, r);
      ctx.fill();
      ctx.restore();
    }

    render() {
      const ctx = this.ctx;
      const clipR = Math.min(this.w, this.h) * 0.5;
      const cx0 = this.w * 0.5;
      const cy0 = this.h * 0.5;
      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.fillStyle = "#080808";
      ctx.fillRect(0, 0, this.w, this.h);
      ctx.beginPath();
      ctx.arc(cx0, cy0, clipR - 0.5, 0, Math.PI * 2);
      ctx.clip();
      for (let i = 0; i < FRAME10_LAYERS.length; i++) this.drawLayer(ctx, i, cx0, cy0, clipR / MASTER_R);
      ctx.restore();
    }
  }

  const thumbnail = document.querySelector(".creation-thumb");
  if (thumbnail) new Frame10TactileHover(thumbnail);
})();
