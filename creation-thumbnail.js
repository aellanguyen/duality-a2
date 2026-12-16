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

  // Static 256x256 ultra-fine monochrome print grain (Framework Section 9.2)
  let sharedGrainUrl = null;
  function getGrainDataUrl() {
    if (sharedGrainUrl) return sharedGrainUrl;
    const tilePx = 256;
    const c = document.createElement("canvas");
    c.width = tilePx;
    c.height = tilePx;
    const ctx = c.getContext("2d");
    const img = ctx.createImageData(tilePx, tilePx);
    const data = img.data;
    let seed = 2026;
    for (let i = 0; i < data.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const a = (seed >>> 24) & 255;
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const b = (seed >>> 24) & 255;
      const v = (a + b) >> 1;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    sharedGrainUrl = c.toDataURL("image/png");
    return sharedGrainUrl;
  }

  class Frame10TactileHover {
    constructor(el) {
      this.el = el;
      this.canvas = document.createElement("canvas");
      this.canvas.className = "creation-canvas";
      this.ctx = this.canvas.getContext("2d");

      const stage = document.createElement("div");
      stage.className = "creation-stage";
      stage.appendChild(this.canvas);

      const grain = document.createElement("div");
      grain.className = "creation-grain";
      grain.style.backgroundImage = `url(${getGrainDataUrl()})`;

      this.el.prepend(grain);
      this.el.prepend(stage);

      // Per-layer damped spring state (position sway x/y + velocity vx/vy + angular sway r/vr)
      this.springs = FRAME10_LAYERS.map(() => ({
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        r: 0,
        vr: 0,
      }));

      this.hovered = false;
      this.lift = 0;         // 0 = resting on surface, 1 = lifted up
      this.floatTime = 0;
      this.ptrX = 0;
      this.ptrY = 0;
      this.prevPtrX = 0;
      this.prevPtrY = 0;
      this.smoothPtrX = 0;
      this.smoothPtrY = 0;

      this.w = 1;
      this.h = 1;
      this.dpr = 1;
      this.rafId = null;
      this.lastTs = performance.now();

      this.el.addEventListener("pointerenter", (e) => {
        if (reducedMotion.matches || e.pointerType === "touch") return;
        this.updatePointer(e, true);
        if (!this.hovered) {
          this.hovered = true;
          this.el.classList.add("is-lifted");
          this.triggerLiftImpulse(1);
        }
        this.startLoop();
      });

      this.el.addEventListener("pointermove", (e) => {
        if (reducedMotion.matches || e.pointerType === "touch") return;
        const wasHovered = this.hovered;
        this.updatePointer(e, !wasHovered);
        if (!wasHovered) {
          this.hovered = true;
          this.el.classList.add("is-lifted");
          this.triggerLiftImpulse(1);
        } else {
          // Gentle inertia nudge from pointer motion so inner shapes physically sway with hand speed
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
        this.startLoop();
      });

      this.el.addEventListener("pointerleave", () => {
        if (this.hovered) {
          this.hovered = false;
          this.el.classList.remove("is-lifted");
          this.ptrX = 0;
          this.ptrY = 0;
          this.triggerLiftImpulse(-0.55); // soft downward settling sway when placed back down
          this.startLoop();
        }
      });

      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.el);
      this.resize();
      this.render();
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

    startLoop() {
      if (this.rafId !== null) return;
      this.lastTs = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.033, Math.max(0.001, (now - this.lastTs) / 1000));
        this.lastTs = now;

        // 1. Lift & 3D perspective tilt of the circular container itself
        this.lift = damp(this.lift, this.hovered ? 1 : 0, dt, this.hovered ? DU.TAU_LIFT_IN_MS : DU.TAU_LIFT_OUT_MS);
        this.smoothPtrX = damp(this.smoothPtrX, this.hovered ? this.ptrX : 0, dt, 110);
        this.smoothPtrY = damp(this.smoothPtrY, this.hovered ? this.ptrY : 0, dt, 110);

        if (this.hovered) {
          this.floatTime += dt;
        } else {
          this.floatTime = damp(this.floatTime, 0, dt, 220);
        }

        const liftY = DU.LIFT_Y_PX * this.lift;
        const liftScale = 1 + (DU.LIFT_SCALE - 1) * this.lift;
        const rotY = this.smoothPtrX * DU.TILT_MAX_DEG * this.lift;
        const rotX = -this.smoothPtrY * DU.TILT_MAX_DEG * this.lift;
        this.el.style.transform = `translate3d(0, ${liftY.toFixed(2)}px, 0) scale(${liftScale.toFixed(4)}) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;

        // 2. Integrate per-layer damped springs ("lung lay nhe" — buoyant sway on lift & cursor)
        const maxShift = Math.min(20, DU.SECONDARY_BUDGET_PX * 0.72);
        let maxEnergy = 0;

        for (let i = 0; i < FRAME10_LAYERS.length; i++) {
          const L = FRAME10_LAYERS[i];
          const sp = this.springs[i];

          // Gentle buoyant micro-sway while held lifted + direct pointer depth response
          const buoyX = this.hovered ? Math.sin(this.floatTime * 1.85 + L.phase) * 3.8 * L.depth * this.lift : 0;
          const buoyY = this.hovered ? Math.cos(this.floatTime * 1.45 + L.phase * 1.3) * 3.8 * L.depth * this.lift : 0;

          const targetX = this.hovered ? this.smoothPtrX * maxShift * L.depth + buoyX : 0;
          const targetY = this.hovered ? this.smoothPtrY * maxShift * L.depth + buoyY : 0;
          const targetR = this.hovered
            ? (this.smoothPtrX * 0.75 - this.smoothPtrY * 0.45) * L.rotSway +
              Math.sin(this.floatTime * 1.6 + L.phase) * 0.045 * L.rotSway * this.lift
            : 0;

          // Symplectic Euler damped spring: a = k*(target - pos) - c*vel
          const ax = L.k * (targetX - sp.x) - L.c * sp.vx;
          const ay = L.k * (targetY - sp.y) - L.c * sp.vy;
          const ar = L.k * 0.85 * (targetR - sp.r) - L.c * 0.92 * sp.vr;

          sp.vx += ax * dt;
          sp.vy += ay * dt;
          sp.vr += ar * dt;

          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.r += sp.vr * dt;

          maxEnergy = Math.max(
            maxEnergy,
            Math.abs(sp.x),
            Math.abs(sp.y),
            Math.abs(sp.vx) * 0.08,
            Math.abs(sp.vy) * 0.08,
            Math.abs(sp.r) * 12,
            Math.abs(sp.vr) * 2
          );
        }

        this.render();

        const settled = !this.hovered && this.lift < 0.002 && maxEnergy < 0.04;
        if (settled) {
          this.lift = 0;
          this.floatTime = 0;
          this.smoothPtrX = 0;
          this.smoothPtrY = 0;
          this.el.style.transform = "translate3d(0, 0, 0) scale(1)";
          for (let i = 0; i < this.springs.length; i++) {
            const sp = this.springs[i];
            sp.x = 0;
            sp.y = 0;
            sp.vx = 0;
            sp.vy = 0;
            sp.r = 0;
            sp.vr = 0;
          }
          this.render();
          this.rafId = null;
        } else {
          this.rafId = requestAnimationFrame(tick);
        }
      };
      this.rafId = requestAnimationFrame(tick);
    }

    render() {
      const ctx = this.ctx;
      const w = this.w;
      const h = this.h;
      const dpr = this.dpr;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#080808";
      ctx.fillRect(0, 0, w, h);

      const minDim = Math.min(w, h);
      const clipR = minDim * 0.5;
      const scale = clipR / MASTER_R;
      const cx0 = w * 0.5;
      const cy0 = h * 0.5;

      // Strictly clipped inside the crisp centered master circle
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx0, cy0, clipR - 0.5, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      for (let i = 0; i < FRAME10_LAYERS.length; i++) {
        const L = FRAME10_LAYERS[i];
        const sp = this.springs[i];
        const clamped = clampVec(sp.x, sp.y, DU.SECONDARY_BUDGET_PX);

        const px = i === 0 ? cx0 : cx0 + L.dx * scale + clamped.x;
        const py = i === 0 ? cy0 : cy0 + L.dy * scale + clamped.y;

        // Subtle elastic scale breath tied gently to vertical sway velocity
        const swayBreath = i === 0 ? 1.01 : 1 + Math.max(-0.02, Math.min(0.02, -sp.y * 0.0012));
        const r = L.r * scale * swayBreath;

        ctx.save();
        ctx.globalAlpha = L.opacity;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.closePath();

        if (L.kind === "angular") {
          const rotNow = L.startRad + sp.r;
          const grad = ctx.createConicGradient(rotNow, px, py);
          for (let s = 0; s < L.stops.length; s++) grad.addColorStop(L.stops[s][0], L.stops[s][1]);
          ctx.fillStyle = grad;
        } else if (L.kind === "radial") {
          // 3D sphere specular highlight responds directly to lift & cursor angle
          const hlX = L.fx !== 0 ? this.smoothPtrX * 0.24 * this.lift : 0;
          const hlY = L.fy !== 0 ? (this.smoothPtrY * 0.24 - 0.06) * this.lift : 0;
          const fx = px + (L.fx + hlX) * r;
          const fy = py + (L.fy + hlY) * r;
          const grad = ctx.createRadialGradient(fx, fy, 0, fx, fy, r * (L.gradR || 1));
          for (let s = 0; s < L.stops.length; s++) grad.addColorStop(L.stops[s][0], L.stops[s][1]);
          ctx.fillStyle = grad;
        } else if (L.kind === "linear") {
          const grad = ctx.createLinearGradient(px, py - r, px, py + r);
          for (let s = 0; s < L.stops.length; s++) grad.addColorStop(L.stops[s][0], L.stops[s][1]);
          ctx.fillStyle = grad;
        }

        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
      ctx.restore();
    }
  }

  const thumbnail = document.querySelector(".creation-thumb");
  if (thumbnail) new Frame10TactileHover(thumbnail);
})();
