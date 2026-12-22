/* KUNSTFORMEN — The Grey Zone between Technical and Creative
   Generative, animated plate: a frame of grainy grey spheres (the rule)
   on which a living, organic pattern grows (the creative part).
   Both are made of the same material: soft-lit, grainy spheres.

   CONCEPT
     the frame    → pure rule. Only circles. Their radii follow the golden
                    ratio (1, 1/φ, 1/φ², 1/φ³ …) and their centres sit on
                    exact, special positions. Every reload builds one of
                    two layouts:
                      ROSETTE  rings of circles on concentric orbits with
                               n-fold rotation + mirror symmetry (n = 5…12)
                      LATTICE  a repeating wallpaper (square p4m or
                               hexagonal p6m): circles on the lattice
                               points, on the edge midpoints and in the
                               holes between them, covering the whole sheet
                    Kept deliberately SIMPLE: few circles, one calm material.
     creativity   → a few circles that LINK the frame: each sits in the gap
                    between two neighbouring technical circles and overlaps
                    both. Only one or two kinds of link are used (nearest
                    neighbours first), repeated by the same symmetry as the
                    frame, so there are few of them, yet every technical
                    circle is tied to its neighbours. They CLIP the frame:
                    where one covers a technical sphere, that sphere is
                    inverted (light ↔ dark) — lenses, crescents, inverted
                    moons. These shapes belong neither to the rule nor to
                    creativity: they exist only where both meet.

   ANIMATION (the concept as a story)
     Timing, easing, palette, noise and grain follow the team's
     DUALITY Animation & Visual Framework v1.
     01 RULE     0 – 2.4 s   the grey spheres fill in from the centre
                             (720 ms clip reveal): the technical frame
     02 CLIP     2.4 – 5 s   the creative circles appear and clip the
                             frame, in every slice at once: a new shape
     03 BALANCE  afterwards  the frame stands still (rule), the organism
                             keeps breathing (life) — and still both stay
                             perfectly symmetric: the grey zone

   Built on top of the original golden-ratio tiling and branching code
   (by Bao Chau - s3891976).

   AI-Generated Code Citation:
   Circle frame, grain shading, symmetric organic growth, animation and
   layout written with Claude (Anthropic, 2026)
   [Prompts: "Change the visuals to look like this Haeckel plate, make it
   generative, add animation if needed for the concept, and explain it.",
   "Make it closer to this style (grainy grey circles): the circles are
   the technical frame, the organic part grows on it as a pattern." and
   "Give the circles a completely different layout, remove the leaves and
   make the organic part the same style as the circles." and "Turn the
   organic lines into circle details, it can be simpler."]

   A new artwork is generated every time the page is (re)loaded: one seed
   is picked at load time and drives every random() and noise() call.

   Controls:  reload page = new plate | SPACE = replay growth | S = save PNG
*/

// VARIABLES & SETUP ------------------------------------------------------
if (window.p5) p5.disableFriendlyErrors = true;

let phi = (1 + Math.sqrt(5)) / 2;
let triangles = [];          // student's golden-ratio tiling (nucleus texture)
let SEED;                    // picked once per page load
const isPreview = document.documentElement.classList.contains("technique-thumbnail");
let previewPlaying = false;
let previewTime;
let S, U, CX, CY;            // S = short side, U = pixels per frame unit, (CX, CY) = centre
let LAYOUT, HEX;             // "rosette" | "lattice"; hexagonal or square lattice
let NF;                      // n-fold rotation + mirror symmetry
let OPS = [];                // the point group: every copy = rotate(b) · mirror(s)
let TRANS = [];              // lattice translations (one [0, 0] for a rosette)
let seeds = [];              // circles of one slice (the rule)
let baseCircles = [];        // one motif: the seeds after the point group
let circles = [];            // the whole sheet: motifs at every translation
let tendrils = [];           // the creative circles (one per link class)
let LIMIT;                   // the organism stays inside its motif
let plate;                  // pre-rendered spheres (native canvas)
let artworkCanvas, exportGrain;
let shapeBuf, workBuf, lightTex;   // for the clipping (native canvases)
let shapeCtx, workCtx;
let resizeTimer = 0;
let startMs = 0;

// DUALITY framework v1 — shared tokens (timing in seconds, sizes in CSS px)
const EASE_ENTER    = [0.22, 1, 0.36, 1];   // reveal / entry
const EASE_STANDARD = [0.4, 0, 0.2, 1];     // structural change
const T_ARTWORK = 0.72, T_MORPH = 0.96;
const T_STAGGER = 0.08, T_REDUCED = 0.12;
const T_RIPPLE = 1.6, T_RIPPLE2 = 0.6;
const PULSE_PX = 2, PULSE_PERIOD = 6;
const HOVER_LIFT = 0.14, HOVER_SWELL = 0.08, HOVER_SMOOTH = 0.12;
const pointer = { x: 0, y: 0, inside: false };
const hoverAmt = new Map();
const cues = new Map();
const playedCues = new Set();
const NOISE_RATE = 0.12;                    // noise units / s
const NOISE_IDLE_PX = 3;                    // idle geometry-noise amplitude
const BG = 8;                               // #080808
const ART_DARK = 0x20 / 255, ART_LIGHT = 0xB8 / 255, ART_HIGHLIGHT = 0xD6 / 255;

// active clock: pauses while the tab is hidden (no jump on return)
let activeMs = 0, lastNow = null;
document.addEventListener("visibilitychange", () => { lastNow = null; });
function tickClock() {
  let now = performance.now();
  if (lastNow !== null && !document.hidden) activeMs += now - lastNow;
  lastNow = document.hidden ? null : now;
}

// prefers-reduced-motion is read by the renderer, not only by CSS
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
let reducedMotion = reducedMotionQuery.matches;
reducedMotionQuery.addEventListener("change", e => { reducedMotion = e.matches; });


function setup() {
  const canvas = createCanvas(windowWidth, windowHeight);
  pixelDensity(1);
  canvas.parent("technique-stage");
  artworkCanvas = canvas.elt;
  SEED = isPreview ? 42 : Math.floor(Math.random() * 1e9);
  noiseSeed(2026);                          // shared noise: seeded once, never reseeded
  noiseDetail(3, 0.5);
  generateSystem();
  if (isPreview) {
    noLoop();
    window.addEventListener("message", event => {
      if (event.source !== window.parent) return;
      if (event.data === "duality:technique-preview-play" && !reducedMotion) {
        previewPlaying = true;
        document.documentElement.classList.add("technique-hovering");
        lastNow = null;
        replayGrowth();
        startMs = activeMs - 90;
        redraw();
        loop();
      } else if (event.data === "duality:technique-preview-rest") {
        previewPlaying = false;
        document.documentElement.classList.remove("technique-hovering");
        noLoop();
      }
    });
  } else {
    exportGrain = new Image();
    exportGrain.src = "assets/work-grain.png";
    for (const name of ["rule", "clip"]) {
      const audio = new Audio(`assets/audio/work-a/${name}.wav`);
      audio.preload = "auto";
      audio.volume = 0.8;
      cues.set(name, audio);
    }
    artworkCanvas.addEventListener("pointermove", event => {
      if (event.pointerType === "touch") return;
      const bounds = artworkCanvas.getBoundingClientRect();
      pointer.x = (event.clientX - bounds.left) * width / bounds.width;
      pointer.y = (event.clientY - bounds.top) * height / bounds.height;
      pointer.inside = true;
    });
    const clearHover = () => { pointer.inside = false; };
    artworkCanvas.addEventListener("pointerleave", clearHover);
    artworkCanvas.addEventListener("pointercancel", clearHover);
    window.addEventListener("blur", clearHover);
    window.addEventListener("pagehide", stopCues);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopCues();
    });
    document.addEventListener("duality:sound-toggle", () => {
      if (!workSoundEnabled()) stopCues();
      else if (!window.dualityEmbed) replayGrowth();
    });
    document.querySelector("#technique-replay").addEventListener("click", newArtwork);
    document.querySelector("#technique-save").addEventListener("click", savePlate);
    document.querySelector("#technique-controls").hidden = false;
    if (window.dualityEmbed) {
      // Keep a visible plate ready for the gallery reveal. New plate runs
      // the full growth animation on demand.
      const syncActive = () => {
        if (!window.dualityEmbed.active) {
          pointer.inside = false;
          noLoop();
          return;
        }
        lastNow = null;
        loop();
      };
      document.addEventListener("duality:embed-active", syncActive);
      syncActive();
    }
  }
}

function generateSystem() {
  // same seed → same artwork (e.g. after a window resize)
  randomSeed(SEED);
  S = min(width, height);

  generateFrame();
  fitFrame();
  generateOrganism();
  hoverAmt.clear();
  if (isPreview) {
    previewTime = Math.max(T_ARTWORK, ...tendrils.map(tendril => tendril.birth + T_RIPPLE2 + T_MORPH));
  }
  renderPlate();
  buildClipLayers();

  startMs = window.dualityEmbed ? activeMs - (T_RIPPLE + T_ARTWORK) * 1000 : activeMs;
}

// small helpers
// CSS cubic-bezier timing: find the point whose x = progress, return its y
function ease(progress, [x1, y1, x2, y2]) {
  let p = Math.min(1, Math.max(0, progress));
  if (p === 0 || p === 1) return p;
  const axis = (t, a, b) => { let r = 1 - t; return 3 * r * r * t * a + 3 * r * t * t * b + t * t * t; };
  let lo = 0, hi = 1;
  for (let i = 0; i < 24; i++) {
    let m = (lo + hi) / 2;
    if (axis(m, x1, x2) < p) lo = m; else hi = m;
  }
  return axis((lo + hi) / 2, y1, y2);
}
function shuffleArray(array) {
  let result = array.slice();
  for (let i = result.length - 1; i > 0; i--) {
    let j = floor(random(i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function angDiff(a, b) { return ((a - b) % TWO_PI + 3 * Math.PI) % TWO_PI - Math.PI; }

/* GENERATE TRIANGLES
  AI-Generated Code Citation:
  Base triangle generation and golden ratio subdivision
  Algorithm generated with ChatGPT (2026)
  [Prompt: "Generate geometric shapes based on the mathematical principles of the golden ratio."]

  Student Edits & Developments:
  - Modified the angle calculation to create more varied and less uniform
    initial triangle arrangements by adding random() into the angle calculation
  Adaptation (Claude, 2026): centre and radius are now parameters; the
  tiling becomes the texture of the nucleus, folded by the plate's symmetry. */
function generateTiling(cx, cy, radius) {
  triangles = [];
  let triangleCount = floor(random(6, 17));
  let subdivisionCount = floor(random(2, 5));
  let rotation = random(Math.PI * 2);
  let center = createVector(cx, cy);

  for (let i = 0; i < triangleCount; i++) {
    let angle1 = rotation + TWO_PI * 2 * i / triangleCount;
    let angle2 = rotation + Math.PI * 2 * random() * (i + 1) / triangleCount;

    let a = center.copy();
    let b = createVector(center.x + cos(angle1) * radius, center.y + sin(angle1) * radius);
    let c = createVector(center.x + cos(angle2) * radius, center.y + sin(angle2) * radius);

    triangles.push({ a, b, c, type: floor(random(2)) });
  }

  for (let iteration = 0; iteration < subdivisionCount; iteration++) {
    let next = [];

    for (let t of triangles) {
      let { a, b, c, type } = t;
      let ab = p5.Vector.lerp(a, b, 1 / phi);

      if (type === 0) {
        next.push(
          { a: c.copy(), b: ab.copy(), c: b.copy(), type: 0 },
          { a: ab.copy(), b: c.copy(), c: a.copy(), type: 1 }
        );
      } else {
        let ac = p5.Vector.lerp(a, c, 1 / phi);
        next.push(
          { a: c.copy(), b: ab.copy(), c: ac.copy(), type: 1 },
          { a: ab.copy(), b: b.copy(), c: ac.copy(), type: 0 },
          { a: b.copy(), b: c.copy(), c: ac.copy(), type: 0 }
        );
      }
    }
    triangles = next;
  }
}

/* ======================================================================
   SYMMETRY (Claude, 2026)
   Frame coordinates: y points down, angles are measured clockwise from
   "up". One slice (the fundamental domain) is the wedge 0 … π/n. A motif
   is designed inside one slice and copied by every element of the point
   group (mirror, then rotate); a lattice then repeats the motif.
   ====================================================================== */

function applyOp(op, x, y) {
  x *= op.s;
  let c = Math.cos(op.b), s = Math.sin(op.b);
  return [x * c - y * s, x * s + y * c];
}
function polar(rho, a) { return [rho * Math.sin(a), -rho * Math.cos(a)]; }
function sliceAngle() { return Math.PI / NF; }
function inDomain(x, y) {
  if (x * x + y * y < 1e-10) return true;
  let a = Math.atan2(x, -y);
  return a >= -1e-6 && a <= sliceAngle() + 1e-6;
}

/* ======================================================================
   THE FRAME — circles only (the technical rule)
   ====================================================================== */

function generateFrame() {
  LAYOUT = random() < 0.5 ? "rosette" : "lattice";
  HEX = random() < 0.5;
  NF = LAYOUT === "lattice" ? (HEX ? 6 : 4) : random([5, 6, 7, 8, 9, 10, 12]);
  OPS = [];
  for (let k = 0; k < NF; k++) {
    for (let s of [1, -1]) {
      OPS.push({ b: TWO_PI * k / NF, s });
    }
  }

  seeds = [];
  const W = sliceAngle();
  const rs = k => Math.pow(phi, -k);          // golden ladder 1, 1/φ, 1/φ², …

  if (LAYOUT === "rosette") {
    // kept simple: one or two orbits (radii 1 and 1/φ) of n circles that
    // just touch (f = 1), leave a gap (f < 1) or overlap (f > 1)
    let rings = random() < 0.5 ? 1 : 2;
    for (let j = 0; j < rings; j++) {
      let rho = rs(j);
      let f = random([1 / phi, 1, 1.3]);
      seeds.push(makeSeed(rho, j === 0 ? 0 : W, rho * Math.sin(PI / NF) * f));
    }
    if (random() < 0.5) seeds.push(makeSeed(0, 0, rs(rings + 1)));
  } else {
    // special positions of the lattice: lattice point, edge midpoint, hole
    let hole = HEX ? 1 / Math.sqrt(3) : Math.SQRT1_2;
    // kept simple: a circle on every lattice point, plus at most one more
    seeds.push(makeSeed(0, 0, 0.5 * random([rs(1), 1])));
    if (random() < 0.6) seeds.push(random() < 0.5 ? makeSeed(0.5, 0, 0.5 * rs(random([2, 3])))
                                                   : makeSeed(hole, W, 0.5 * rs(random([2, 3]))));
  }
  seeds.sort((p, q) => p.z - q.z);

  // the point group → one motif
  baseCircles = [];
  seeds.forEach((sd, id) => {
    let placed = [];
    for (let op of OPS) {
      let [x, y] = applyOp(op, sd.x, sd.y);
      if (placed.some(p => Math.hypot(p[0] - x, p[1] - y) < 1e-6)) continue;
      placed.push([x, y]);
      baseCircles.push(Object.assign({}, sd, {
        id, x, y,
        L: applyOp(op, sd.L[0], sd.L[1]),
        wedge: sd.wedge ? { v: applyOp(op, sd.wedge.v[0], sd.wedge.v[1]), c: sd.wedge.c, k: sd.wedge.k } : null
      }));
    }
  });
}

/* Every technical circle gets the same calm material: a soft-lit grainy
   sphere (no cuts, no black overlaps: the rule stays simple). Shading
   respects the symmetry: a circle on a mirror axis is lit along that
   axis, a circle in the centre of the motif is lit radially. */
function makeSeed(rho, a, r, forceKind) {
  let [x, y] = polar(rho, a);
  let W = sliceAngle();
  let centre = rho === 0;
  let onAxis = centre || a < 1e-6 || Math.abs(a - W) < 1e-6;
  let sd = { rho, a, r, x, y, kind: "sphere", z: random(), g: 1.2, xor: false, wedge: null,
             radial: false, alpha: 0.95, lo: ART_DARK, hi: ART_LIGHT };   // shared ramp #202020 → #B8B8B8

  // light direction
  if (centre) { sd.radial = true; sd.L = [0, 0]; }
  else if (onAxis) sd.L = polar(random([-1, 1]), a);
  else {
    let ang = Math.atan2(-y, -x) + random(-0.9, 0.9) + (random() < 0.25 ? PI : 0);
    sd.L = [Math.cos(ang), Math.sin(ang)];
  }

  return sd;
}

// scale the frame to the screen and lay out the translations
function fitFrame() {
  CX = width / 2;
  CY = height / 2;
  if (isPreview) {
    const extent = Math.max(...baseCircles.map(c => Math.hypot(c.x, c.y) + c.r));
    U = S * 0.47 / extent;
    LIMIT = extent;
    TRANS = [[0, 0]];
    circles = [...baseCircles].sort((a, b) => a.z - b.z);
    return;
  }
  if (LAYOUT === "rosette") {
    let E = 0;
    for (let c of baseCircles) E = max(E, Math.hypot(c.x, c.y) + c.r);
    U = S * 0.42 / E;
    LIMIT = E;
    TRANS = [[0, 0]];
  } else {
    U = S / random(2.6, 3.4);
    LIMIT = 0.8;
    let a1 = HEX ? polar(1, 0) : [1, 0], a2 = HEX ? polar(1, PI / 3) : [0, 1];
    let M = ceil(Math.hypot(width, height) / U) + 2;
    TRANS = [];
    for (let i = -M; i <= M; i++) {
      for (let j = -M; j <= M; j++) {
        let x = i * a1[0] + j * a2[0], y = i * a1[1] + j * a2[1];
        let sx = CX + x * U, sy = CY + y * U;
        if (sx > -1.4 * U && sx < width + 1.4 * U && sy > -1.4 * U && sy < height + 1.4 * U) TRANS.push([x, y]);
      }
    }
    TRANS.sort((p, q) => Math.hypot(p[0], p[1]) - Math.hypot(q[0], q[1]));
  }

  // the whole sheet, without duplicates (shared edge / hole circles)
  circles = [];
  let seen = new Set();
  for (let c of baseCircles) {
    for (let [tx, ty] of TRANS) {
      let x = c.x + tx, y = c.y + ty;
      let sx = CX + x * U, sy = CY + y * U, R = c.r * U;
      if (sx + R < 0 || sx - R > width || sy + R < 0 || sy - R > height) continue;
      let tag = Math.round(x * 1e4) + "," + Math.round(y * 1e4) + "," + c.id;
      if (seen.has(tag)) continue;
      seen.add(tag);
      circles.push(Object.assign({}, c, { x, y }));
    }
  }
  circles.sort((p, q) => p.z - q.z);

  // Pre-compute normalized ripple delays so the innermost existing circle
  // starts blooming immediately at t = 0 (eliminates blank-black wait on rosettes
  // that have no center sphere).
  let minDelay = Infinity;
  for (let c of circles) {
    let cx = CX + c.x * U, cy = CY + c.y * U;
    c.cx = cx;
    c.cy = cy;
    c.R = c.r * U;
    c.delay = rippleDelay(cx, cy);
    if (c.delay < minDelay) minDelay = c.delay;
  }
  if (Number.isFinite(minDelay) && minDelay > 0) {
    for (let c of circles) c.delay -= minDelay;
  }

}

/* Grainy sphere rendering via per-seed sprite caching (fast GPU-accelerated stamping).
   Each unique seed sphere is rasterized once to a compact sprite canvas, then stamped
   with its symmetry rotation onto the plate canvas — pixel-identical to full-frame
   rasterization at a fraction of the CPU cost. */
function makeSphereSprite(c, R) {
  let dim = Math.min(Math.max(4, Math.ceil(R * 2 + 2)), 320);
  let sprite = document.createElement("canvas");
  sprite.width = sprite.height = dim;
  let sctx = sprite.getContext("2d");
  let img = sctx.createImageData(dim, dim);
  let px = img.data;
  let half = dim * 0.5;
  let rPx = half - 1;
  let r1Sq = (rPx + 1) * (rPx + 1);
  let invR = 1 / Math.max(1e-6, rPx);
  let radial = c.radial;
  let lo = c.lo, hi = c.hi, diff = hi - lo, g = c.g;
  let isSphere = c.kind === "sphere";

  for (let py = 0; py < dim; py++) {
    let dy = py + 0.5 - half;
    let dy2 = dy * dy;
    let row = py * dim;
    for (let pxIdx = 0; pxIdx < dim; pxIdx++) {
      let dx = pxIdx + 0.5 - half;
      let d2 = dx * dx + dy2;
      if (d2 > r1Sq) continue;
      let d = Math.sqrt(d2);
      let cov = Math.min(1, rPx - d + 0.5);
      if (cov <= 0) continue;
      let dn = d * invR;
      let s;
      if (radial) {
        s = hi - diff * Math.pow(dn, g);
      } else {
        // Light vector aligned with +x in sprite space; rotated on stamp
        let t = dx * invR * 0.5 + 0.5;
        s = lo + diff * (t > 0 ? Math.pow(t, g) : 0);
      }
      if (isSphere) {
        let d2n = dn * dn;
        s *= 1 - 0.3 * d2n * d2n * d2n;
      }
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      let col = (s * 255 + 0.5) | 0;
      let j = (row + pxIdx) * 4;
      px[j] = px[j + 1] = px[j + 2] = col;
      px[j + 3] = (cov * 255 + 0.5) | 0;
    }
  }
  sctx.putImageData(img, 0, 0);
  return sprite;
}

function renderPlate() {
  let w = Math.max(1, width | 0), h = Math.max(1, height | 0);
  if (!plate) plate = document.createElement("canvas");
  if (plate.width !== w || plate.height !== h) {
    plate.width = w;
    plate.height = h;
  }
  let pctx = plate.getContext("2d");
  pctx.globalCompositeOperation = "source-over";
  pctx.globalAlpha = 1;
  pctx.fillStyle = `rgb(${BG},${BG},${BG})`;
  pctx.fillRect(0, 0, w, h);

  // Cache one sprite per unique seed id (typically 1–3 spheres total)
  let sprites = new Map();
  for (let c of circles) {
    let R = c.r * U;
    let key = `${c.id}_${c.radial ? 1 : 0}_${Math.round(R * 2)}`;
    let sprite = sprites.get(key);
    if (!sprite) {
      sprite = makeSphereSprite(c, R);
      sprites.set(key, sprite);
    }
    let cx = CX + c.x * U, cy = CY + c.y * U;
    let drawR = R + 1;
    pctx.save();
    pctx.globalAlpha = c.alpha;
    pctx.translate(cx, cy);
    if (!c.radial) pctx.rotate(Math.atan2(c.L[1], c.L[0]));
    pctx.drawImage(sprite, -drawR, -drawR, drawR * 2, drawR * 2);
    pctx.restore();
  }
}

/* Texture for the creative circles (Claude, 2026): a bright, slightly
   shaded grey that uses the shared artwork grain overlay. */
function buildClipLayers() {
  let w = Math.max(1, width | 0), h = Math.max(1, height | 0);
  let diag = Math.hypot(w, h);
  if (!lightTex) lightTex = document.createElement("canvas");
  if (lightTex.width !== w || lightTex.height !== h) {
    lightTex.width = w;
    lightTex.height = h;
  }
  let lctx = lightTex.getContext("2d");
  let gx = CX - U * 0.3, gy = CY - U * 0.3;
  let grad = lctx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(1, diag * 0.5));
  let hiC = Math.round(ART_HIGHLIGHT * 255);
  let loC = Math.round(ART_LIGHT * 255);
  grad.addColorStop(0, `rgb(${hiC},${hiC},${hiC})`);
  grad.addColorStop(1, `rgb(${loC},${loC},${loC})`);
  lctx.fillStyle = grad;
  lctx.fillRect(0, 0, w, h);

  if (!shapeBuf) shapeBuf = document.createElement("canvas");
  if (!workBuf) workBuf = document.createElement("canvas");
  if (shapeBuf.width !== w || shapeBuf.height !== h) {
    shapeBuf.width = w;
    shapeBuf.height = h;
  }
  if (workBuf.width !== w || workBuf.height !== h) {
    workBuf.width = w;
    workBuf.height = h;
  }
  shapeCtx = shapeBuf.getContext("2d");
  workCtx = workBuf.getContext("2d");
}

/* ======================================================================
   CREATIVITY — a few circles that LINK the technical frame (Claude, 2026)
   ====================================================================== */

/* For every pair of neighbouring technical circles there is a "link": a
   creative circle centred in the gap between them, just big enough to
   overlap both. Links come in classes (all links that are copies of each
   other under the symmetry). Only one or two classes are used — the
   nearest neighbours first — so there are few creative circles, yet
   every technical circle is tied to its neighbours. */
function generateOrganism() {
  tendrils = [];
  let lat = LAYOUT === "lattice";
  let near = circles.filter(c => Math.hypot(c.x, c.y) < LIMIT + c.r + 1.2);

  // 1. every candidate link (one representative per class, inside one slice)
  let classes = new Map();
  for (let i = 0; i < near.length; i++) {
    for (let j = i + 1; j < near.length; j++) {
      let A = near[i], C = near[j];
      let dx = C.x - A.x, dy = C.y - A.y, d = Math.hypot(dx, dy);
      if (d < 1e-6) continue;
      let gap = d - A.r - C.r;
      if (gap < -0.6 * Math.min(A.r, C.r)) continue;       // already deeply overlapping
      let k = (A.r + gap / 2) / d;
      let x = A.x + dx * k, y = A.y + dy * k;
      if (!inDomain(x, y) || Math.hypot(x, y) > LIMIT) continue;
      let tag = [Math.min(A.r, C.r).toFixed(3), Math.max(A.r, C.r).toFixed(3), d.toFixed(3)].join("|");
      if (classes.has(tag)) continue;
      classes.set(tag, { x, y, gap, r: Math.max(0, gap / 2) + Math.max(0.6 * Math.min(A.r, C.r), lat ? 0.1 : 0.14) });
    }
  }

  // 2. nearest neighbours first; one or two classes of links
  let list = [...classes.values()].sort((p, q) => p.gap - q.gap);
  let count = Math.min(list.length, random() < 0.5 ? 1 : 2);
  for (let k = 0; k < count; k++) {
    let L = list[k];
    tendrils.push({ x: L.x, y: L.y, r: Math.min(L.r, lat ? 0.35 : 0.5), birth: 2.4 + k * T_STAGGER, ns: random(1000) });
  }

  // 3. every copy on the sheet, each exactly once (copies on a mirror axis
  //    or shared by two lattice cells would otherwise cancel in the XOR)
  let seen = new Set();
  let halfDiag = Math.max(1, 0.5 * Math.hypot(width, height));
  for (let o of tendrils) {
    o.at = [];
    for (let op of OPS) {
      let [ox, oy] = applyOp(op, o.x, o.y);
      for (let [tx, ty] of TRANS) {
        let x = ox + tx, y = oy + ty;
        let tag = Math.round(x * 1e4) + "," + Math.round(y * 1e4);
        if (seen.has(tag)) continue;
        seen.add(tag);
        let sx = CX + x * U, sy = CY + y * U, R = o.r * U * 1.2;
        if (sx + R < 0 || sx - R > width || sy + R < 0 || sy - R > height) continue;
        let dn = Math.min(1, Math.hypot(sx - CX, sy - CY) / halfDiag);
        o.at.push([sx, sy, dn]);
      }
    }
  }
}

/* Each frame the creative circles are drawn whole (XOR: where two of
   them overlap they cancel), filled with a bright grainy texture, and
   laid over the frame with a "difference" blend: where a creative circle
   covers a technical sphere, the sphere turns inside out (light ↔ dark);
   over the empty background it is a pale disc. The new shape is made by
   neither alone: only where they meet. */
function drawOrganism(t) {
  let sh = shapeCtx;
  sh.globalCompositeOperation = "source-over";
  sh.clearRect(0, 0, width, height);
  sh.globalCompositeOperation = "xor";
  sh.fillStyle = "#fff";
  let any = false, fade = 1;
  for (let o of tendrils) {
    if (reducedMotion) {
      // still state: full size, short opacity only, no stagger, no breathing
      let p = constrain((t - tendrils[0].birth) / T_REDUCED, 0, 1);
      if (p <= 0) continue;
      fade = p;
    } else if (t < o.birth) continue;
    // breathing = geometry noise: 0.12 units/s, 3 px idle amplitude
    let amp = reducedMotion ? 0 : NOISE_IDLE_PX;
    let breath = amp * (2 * noise(o.ns, t * NOISE_RATE) - 1);
    if (!o.hv || o.hv.length !== o.at.length) o.hv = new Float32Array(o.at.length);
    let hoverInv = 1 / Math.max(1, o.r * U * 2.2);
    for (let k = 0; k < o.at.length; k++) {
      let [sx, sy, dn] = o.at[k];
      let grow = 1, wave = 0;
      if (!reducedMotion) {
        // 02 CLIP: each copy snaps open from its centre in a fast ripple
        // from the middle outwards (structural change: 960 ms, ease-standard)
        grow = ease((t - o.birth - T_RIPPLE2 * dn) / T_MORPH, EASE_STANDARD);
        if (grow <= 0) continue;
        // 03 BALANCE: a slow pulse keeps travelling outwards through the sheet
        wave = PULSE_PX * Math.sin(TWO_PI * (t / PULSE_PERIOD - dn * 1.5));
      }
      let r = Math.max(0, grow * (o.r * U + breath + wave));
      // hover: a copy near the cursor swells a little (soft falloff, eased)
      let target = 0;
      if (pointer.inside && !reducedMotion) {
        let d = Math.hypot(pointer.x - sx, pointer.y - sy) * hoverInv;
        target = Math.exp(-d * d);
      }
      o.hv[k] += (target - o.hv[k]) * HOVER_SMOOTH;
      sh.beginPath();
      sh.arc(sx, sy, r * (1 + HOVER_SWELL * o.hv[k]), 0, TWO_PI);
      sh.fill();
      any = true;
    }
  }
  sh.globalCompositeOperation = "source-over";
  if (!any) return;

  let wk = workCtx;
  wk.globalCompositeOperation = "source-over";
  wk.clearRect(0, 0, width, height);
  wk.drawImage(shapeBuf, 0, 0);
  wk.globalCompositeOperation = "source-in";
  wk.drawImage(lightTex, 0, 0);
  wk.globalCompositeOperation = "source-over";
  let ctx = drawingContext;
  ctx.save();
  ctx.globalCompositeOperation = "difference";
  ctx.globalAlpha = fade;
  ctx.drawImage(workBuf, 0, 0, width, height);
  ctx.restore();
}

// DRAW -------------------------------------------------------------------

function draw() {
  tickClock();
  let t = (activeMs - startMs) / 1000;
  if (isPreview) {
    if (previewPlaying) previewTime = (tendrils[0]?.birth ?? 0) + t;
    t = previewTime;
  }

  let ctx = drawingContext;
  ctx.fillStyle = `rgb(${BG},${BG},${BG})`;
  ctx.fillRect(0, 0, width, height);

  const rv = isPreview ? 1 : reducedMotion ? constrain(t / T_REDUCED, 0, 1)
                                            : constrain(t / (T_RIPPLE + T_ARTWORK), 0, 1);
  if (rv >= 1) ctx.drawImage(plate, 0, 0, width, height);
  else if (reducedMotion) {
    ctx.save();
    ctx.globalAlpha = rv;
    ctx.drawImage(plate, 0, 0, width, height);
    ctx.restore();
  } else bloomSpheres(t);

  if (!isPreview) drawHover(rv);
  drawOrganism(t);

  if (!isPreview) {
    playWorkCue("rule");
    if (tendrils.length && t >= tendrils[0].birth) playWorkCue("clip");
  }
}

/* Ripple reveal (Claude, 2026): every technical sphere opens from its own
   centre, clipped to a growing disc, fading in as it grows. Its start
   is delayed by its distance from the centre, so the rule spreads across
   the sheet like a ripple, in step with sound/circle 1.wav (2.4 s). */
function rippleDelay(sx, sy) {
  return T_RIPPLE * Math.min(1, Math.hypot(sx - CX, sy - CY) / (0.5 * Math.hypot(width, height)));
}
function bloomSpheres(t) {
  let ctx = drawingContext;
  for (let c of circles) {
    let cx = c.cx, cy = c.cy, R = c.R;
    let p = ease((t - c.delay) / T_ARTWORK, EASE_ENTER);
    if (p <= 0) continue;
    ctx.save();
    ctx.globalAlpha = Math.min(1, p * 1.6);
    ctx.beginPath();
    ctx.arc(cx, cy, R * p + 1, 0, TWO_PI);
    ctx.clip();
    let x0 = Math.max(0, Math.floor(cx - R - 2)), y0 = Math.max(0, Math.floor(cy - R - 2));
    let x1 = Math.min(width, Math.ceil(cx + R + 2)), y1 = Math.min(height, Math.ceil(cy + R + 2));
    if (x1 > x0 && y1 > y0) {
      ctx.drawImage(plate, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0);
    }
    ctx.restore();
  }
}

/* Hover (Claude, 2026): the topmost technical sphere under the cursor
   lifts gently into the light — a soft glow from its own light side,
   eased in and out, so the plate answers without breaking the rule. */
function drawHover(rv) {
  let top = -1;
  if (pointer.inside && rv >= 1) {
    for (let i = circles.length - 1; i >= 0; i--) {
      let c = circles[i];
      if (Math.hypot(pointer.x - (CX + c.x * U), pointer.y - (CY + c.y * U)) < c.r * U) { top = i; break; }
    }
  }
  if (top >= 0 && !hoverAmt.has(top)) hoverAmt.set(top, 0);

  let ctx = drawingContext;
  for (let [i, h] of hoverAmt) {
    h += ((i === top ? 1 : 0) - h) * HOVER_SMOOTH;
    if (h < 0.005 && i !== top) { hoverAmt.delete(i); continue; }
    hoverAmt.set(i, h);

    let c = circles[i];
    if (!c) continue;
    let cx = CX + c.x * U, cy = CY + c.y * U, R = c.r * U;
    let lx = c.radial ? cx : cx + c.L[0] * R * 0.45;
    let ly = c.radial ? cy : cy + c.L[1] * R * 0.45;
    let g = ctx.createRadialGradient(lx, ly, 0, lx, ly, R * 1.4);
    g.addColorStop(0, `rgba(255,255,255,${HOVER_LIFT * h})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TWO_PI);
    ctx.clip();
    ctx.fillStyle = g;
    ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    ctx.restore();
  }
}

function workSoundEnabled() {
  return !document.hidden &&
    document.querySelector(".bgm-toggle")?.getAttribute("aria-pressed") === "true";
}

function playWorkCue(name) {
  if (playedCues.has(name)) return;
  playedCues.add(name);
  if (workSoundEnabled()) cues.get(name).play().catch(() => {});
}

function stopCues() {
  for (const cue of cues.values()) {
    cue.pause();
    cue.currentTime = 0;
  }
}

function replayGrowth() {
  startMs = activeMs;
  if (isPreview) return;
  stopCues();
  playedCues.clear();
  playWorkCue("rule");
}

function newArtwork() {
  SEED = Math.floor(Math.random() * 1e9);
  generateSystem();
  replayGrowth();
}

function savePlate() {
  if (!exportGrain.naturalWidth) {
    saveCanvas("kunstformen", "png");
    return;
  }
  const output = document.createElement("canvas");
  output.width = artworkCanvas.width;
  output.height = artworkCanvas.height;
  const ctx = output.getContext("2d");
  ctx.drawImage(artworkCanvas, 0, 0);
  const styles = getComputedStyle(document.documentElement);
  const size = parseFloat(styles.getPropertyValue("--work-grain-size"));
  const pattern = ctx.createPattern(exportGrain, "repeat");
  pattern.setTransform(new DOMMatrix().scaleSelf(
    output.width / width * size / exportGrain.width,
    output.height / height * size / exportGrain.height
  ));
  ctx.fillStyle = pattern;
  ctx.globalAlpha = Number(styles.getPropertyValue("--work-grain-opacity"));
  ctx.globalCompositeOperation = styles.getPropertyValue("--work-grain-blend").trim();
  ctx.fillRect(0, 0, output.width, output.height);
  saveCanvas(output, "kunstformen", "png");
}

function keyPressed(event) {
  if (isPreview || event.metaKey || event.ctrlKey || event.altKey ||
      event.repeat || event.target.closest("a, button")) return;
  if (key === " ") {
    newArtwork();
    return false;
  }
  if (key.toLowerCase() === "s") savePlate();
}

function windowResized() {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    resizeCanvas(windowWidth, windowHeight, true);
    generateSystem();          // same SEED → same artwork, re-laid out
    if (isPreview || (window.dualityEmbed && !isLooping())) redraw();
  }, 100);
}
