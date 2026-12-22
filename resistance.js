if (window.p5) p5.disableFriendlyErrors = true;

function initializeResistance(canvas, sketch = null) {
  const context = canvas.getContext('2d');
  if (!context) return;

  const preview = canvas.getAttribute('aria-hidden') === 'true';
  const toggle = document.querySelector('[data-resistance-toggle]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const width = preview ? 1440 : window.dualityEmbed ? 1560 : 1920;
  const height = preview ? 1440 : 1080;
  let scale = canvas.width / width;
  const clamp = (value) => Math.max(0, Math.min(1, value));
  const mix = (from, to, amount) => from + (to - from) * amount;
  const ease = (value) => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };

  let seed = crypto.getRandomValues(new Uint32Array(1))[0];
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const regenerate = document.querySelector('[data-resistance-regenerate]');
  // Profiles share a core, but each connects its folds and axial details differently.
  const profiles = [
    {
      folds: [[232, -128, 157], [208, 143, 142], [374, 24, 100]],
      rim: [0, 1, 2], axis: [-0.95, 0, 0.95], clip: 1,
    },
    {
      folds: [[164, -205, 153], [185, 199, 132], [326, -97, 115]],
      rim: [0, 2], axis: [-0.98, -0.45, 0.5, 0.97], clip: 0,
    },
    {
      folds: [[233, -120, 164], [181, 191, 130], [373, 64, 118]],
      rim: [1, 2, 2], axis: [0], clip: 2,
    },
    {
      folds: [[160, -221, 125], [164, 201, 136], [321, -45, 142], [307, 155, 91]],
      rim: [0, 1, 2], axis: [-0.92, -0.16, 0.92], clip: 1,
    },
    {
      folds: [[212, -141, 121], [192, 146, 126], [325, 8, 91], [459, 8, 73]],
      rim: [3], axis: [-0.93, 0, 0.93], clip: 2,
    },
    {
      folds: [[143, -218, 148], [156, 212, 148]],
      rim: [0, 1], axis: [-0.99, -0.54, 0.54, 0.99], clip: 0,
    },
  ];
  let layout = -1;
  let pieces;
  let clipStyle;

  function generate() {
    const stretch = 0.95 + random() * 0.11;
    const flip = random() < 0.5 ? -1 : 1;
    const phase = (random() - 0.5) * 0.9;
    const shadeOffset = Math.floor(random() * shades.length);
    const core = 303 + random() * 22;
    const profile = profiles[layout];
    clipStyle = profile.clip;
    const folds = profile.folds.map(([x, y, radius], index) => [
      x * (0.97 + random() * 0.06), y + (random() - 0.5) * 20,
      radius * (0.96 + random() * 0.08), (shadeOffset + index) % shades.length,
    ]);
    const rim = profile.rim.flatMap((foldIndex, index) => {
      if (index === profile.rim.length - 1 && profile.rim.length > 1 && random() < 0.4) return [];
      const [x, y, radius] = folds[foldIndex];
      const size = 36 + random() * 18;
      const rotation = profile.rim.indexOf(foldIndex) === index ? 0 : 0.86;
      const angle = Math.atan2(y, x) + rotation + (random() - 0.5) * 0.46;
      const offset = radius + size * (random() * 0.55 - 0.19);
      return [[x + Math.cos(angle) * offset, y + Math.sin(angle) * offset, size, (shadeOffset + index + 2) % shades.length]];
    });
    const axis = profile.axis.map((position, index) => [
      0, position * core, 32 + random() * 17 + (position === 0 ? 10 : 0), index % 2 ? 2 : 4,
    ]);

    pieces = [[0, 0, core, 3], ...folds, ...rim, ...axis].map(([x, y, radius, shading]) => ({
      x: x * stretch,
      y: y * flip,
      radius,
      shading,
      angle: phase + Math.atan2(y, x) * 0.72,
    }));
  }

  const shades = [
    (x, y) => (1 - (Math.atan2(y, x) + Math.PI) / (2 * Math.PI)) ** 1.35,
    (x, y) => 1 - ease((x + y * 0.5 + 1.1) / 2.2),
    (x, y) => 0.22 + 0.73 * (1 - clamp(Math.hypot(x + 0.35, y + 0.4) * 0.83)) ** 1.6,
    (x, y) => 0.42 + 0.34 * ease(Math.hypot(x, y)),
    () => 0.72,
  ];

  // Use a stable composition for the thumbnail.
  clipStyle = 1;
  pieces = [
    [0, -2, 334, 1], [224, -145, 149, 4], [247, 144, 162, 4],
    [391, -28, 102, 0], [359, -202, 46, 2], [494, -55, 52, 2],
    [398, 215, 38, 2], [0, -319, 36, 4], [0, 316, 38, 4], [0, 0, 44, 2],
  ].map(([x, y, radius, shading]) => ({
    x, y, radius, shading,
    angle: Math.atan2(y, x) * 0.72,
  }));

  if (!preview) {
    layout = Math.floor(random() * profiles.length);
    generate();
  }

  const resolution = preview ? 256 : 640;
  const textures = shades.map((shade) => {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = resolution;
    const brush = sprite.getContext('2d');
    const image = brush.createImageData(resolution, resolution);

    for (let row = 0; row < resolution; row++) {
      for (let column = 0; column < resolution; column++) {
        const x = (column + 0.5) / (resolution / 2) - 1;
        const y = (row + 0.5) / (resolution / 2) - 1;
        const distance = Math.hypot(x, y);
        if (distance >= 1) continue;

        const light = shade(x, y);
        const edge = Math.exp((distance - 1) * 29);
        const rimShadow = Math.exp((distance - 1) * 15) * (13 + 35 * ease((y + 0.35) / 1.15));
        const rimLight = edge * (12 + 25 * light) * (1 - ease((y + 0.6) / 1.2));
        const tone = 14 + light * 176 + rimLight - rimShadow;
        const pixel = (row * resolution + column) * 4;
        image.data[pixel] = tone;
        image.data[pixel + 1] = tone;
        image.data[pixel + 2] = tone;
        image.data[pixel + 3] = clamp((1 - distance) * resolution / 2) * 255;
      }
    }
    brush.putImageData(image, 0, 0);
    return sprite;
  });

  const overlapCanvas = document.createElement('canvas');
  overlapCanvas.width = canvas.width;
  overlapCanvas.height = canvas.height;
  const overlap = overlapCanvas.getContext('2d');

  const clipTones = ['#676767', '#898989', '#a7a7a7'];

  const shaderCanvas = document.createElement('canvas');
  shaderCanvas.width = canvas.width;
  shaderCanvas.height = canvas.height;
  const gl = shaderCanvas.getContext('webgl', { alpha: true, antialias: false });
  const surface = gl && createSurface();

  function createSurface() {
    const vertexSource = `
      attribute vec2 corner;
      uniform vec2 center;
      uniform vec2 view;
      uniform float radius;
      varying vec2 local;
      void main() {
        local = corner;
        gl_Position = vec4((center + corner * radius) / view * vec2(2.0, -2.0), 0.0, 1.0);
      }
    `;
    const fragmentSource = `
      precision highp float;
      uniform vec2 material;
      uniform vec2 rotation;
      uniform float radius;
      uniform float pixelScale;
      varying vec2 local;

      void main() {
        float d = length(local);
        if (d > 1.0) discard;
        vec2 p = vec2(local.x * material.x, local.y);
        p = vec2(dot(p, rotation), dot(p, vec2(-rotation.y, rotation.x)));
        float mode = material.y;
        float light;
        if (mode < 0.5) {
          float sweep = (atan(p.y, p.x) + 3.141593) / 6.283185;
          light = pow(clamp(1.0 - sweep, 0.0, 1.0), 1.35);
        } else if (mode < 1.5) {
          light = 1.0 - smoothstep(-1.1, 1.1, p.x + p.y * 0.5);
        } else if (mode < 2.5) {
          float focus = 1.0 - clamp(length(p + vec2(0.35, 0.4)) * 0.83, 0.0, 1.0);
          light = 0.22 + 0.73 * pow(focus, 1.6);
        } else if (mode < 3.5) {
          light = 0.42 + 0.34 * smoothstep(0.0, 1.0, length(p));
        } else {
          light = 0.72;
        }
        float edge = exp((d - 1.0) * 29.0);
        float shadow = exp((d - 1.0) * 15.0) * (0.05 + 0.14 * smoothstep(-0.35, 0.8, p.y));
        float highlight = edge * (0.05 + 0.10 * light) * (1.0 - smoothstep(-0.6, 0.6, p.y));
        float tone = clamp(0.055 + light * 0.688 + highlight - shadow, 0.0, 1.0);
        gl_FragColor = vec4(vec3(tone), 1.0 - smoothstep(1.0 - 1.0 / (pixelScale * radius), 1.0, d));
      }
    `;

    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

    gl.useProgram(program);
    gl.viewport(0, 0, shaderCanvas.width, shaderCanvas.height);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const vertices = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, 'corner');
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

    const uniforms = Object.fromEntries(['center', 'view', 'radius', 'material', 'rotation', 'pixelScale']
      .map((name) => [name, gl.getUniformLocation(program, name)]));
    gl.uniform2f(uniforms.view, width, height);
    gl.uniform1f(uniforms.pixelScale, scale);
    return uniforms;
  }

  function drawSurfaces(discs) {
    gl.clear(gl.COLOR_BUFFER_BIT);
    for (const disc of discs) {
      gl.uniform2f(surface.center, disc.x, disc.y);
      gl.uniform1f(surface.radius, disc.radius);
      gl.uniform2f(surface.material, disc.side, disc.shading);
      gl.uniform2f(surface.rotation, Math.cos(disc.textureAngle), Math.sin(disc.textureAngle));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    context.drawImage(shaderCanvas, -width / 2, -height / 2, width, height);
  }

  let latched = false;
  let visible = false;
  let pointer;
  let hitDiscs = [];
  let pointerSpeed = 0;
  let intensity = 0;
  let atSpeedCap = false;
  let leaving = false;
  let spread = 0;
  let breathing = 1;
  let morph = { from: 0, started: 0 };
  let time = 0;
  let cueStarted = -Infinity;
  let cueScale = 1;
  let frame = 0;
  let previous;
  const sounds = new Map();
  const impactVoices = [];
  let impactVoiceIndex = 0;
  let soundPhase = 'closed';
  let openingStarted = 0;
  let nextImpactCue = 0;
  let lastAudibleMovement = -Infinity;

  if (!preview) {
    for (const cue of ['break', 'shift', 'settle']) {
      const audio = new Audio();
      if (cue === 'shift') audio.volume = 0;
      audio.preload = 'auto';
      audio.src = `assets/audio/work-b/${cue}.wav`;
      sounds.set(cue, audio);
    }
    for (let i = 0; i < 4; i++) {
      const voice = sounds.get('break').cloneNode();
      voice.preservesPitch = false;
      impactVoices.push(voice);
    }
    const stopSounds = () => {
      for (const audio of [...sounds.values(), ...impactVoices]) audio.pause();
    };
    document.addEventListener('duality:sound-toggle', () => {
      if (!soundEnabled()) stopSounds();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopSounds();
    });
    window.addEventListener('pagehide', stopSounds);
  }

  function soundEnabled() {
    return !preview && !document.hidden &&
      document.querySelector('.bgm-toggle')?.getAttribute('aria-pressed') === 'true';
  }

  function playCue(cue) {
    if (!soundEnabled()) return;
    const audio = sounds.get(cue);
    if (!audio.paused) return;
    audio.playbackRate = 1;
    audio.volume = 1;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }

  function followSpreadSound(nextSpread, speed) {
    if (preview) return;
    const paper = sounds.get('shift');
    const paperLevel = soundEnabled() && pointer && speed >= 0.15
      ? mix(0.08, 0.23, clamp(intensity))
      : 0;
    if (paperLevel > 0) lastAudibleMovement = time;
    paper.volume = mix(paper.volume, paperLevel, 0.18);
    if (paperLevel > 0 && paper.paused) {
      paper.loop = true;
      paper.play().catch(() => {});
    } else if (paperLevel === 0 && paper.volume < 0.015) {
      paper.pause();
    }
    if (soundPhase === 'closed' && nextSpread >= 0.14 && nextSpread > spread) {
      soundPhase = 'opening';
      openingStarted = time;
      playCue('break');
    } else if (soundPhase !== 'closed' && nextSpread <= 0.06 && nextSpread < spread && !latched) {
      soundPhase = 'closed';
      for (const voice of impactVoices) voice.pause();
      playCue('settle');
      lastAudibleMovement = -Infinity;
    } else if (soundPhase === 'opening' && nextSpread >= 0.32 && time - openingStarted >= 0.16) {
      soundPhase = 'spread';
    }

    if (latched && Number.isFinite(lastAudibleMovement) && time - lastAudibleMovement >= 0.22) {
      lastAudibleMovement = -Infinity;
      playCue('settle');
    }

    if (soundPhase !== 'closed' && pointer && speed >= 0.55 &&
        time >= nextImpactCue && soundEnabled()) {
      const urgency = clamp((speed - 0.55) / 2.4);
      const impact = impactVoices[impactVoiceIndex];
      impactVoiceIndex = (impactVoiceIndex + 1) % impactVoices.length;
      impact.playbackRate = mix(0.94, 1.67, urgency) +
        (Math.random() - 0.5) * urgency * 0.72;
      impact.volume = mix(0.29, 0.53, urgency);
      impact.currentTime = Math.random() * urgency * 0.07;
      impact.play().catch(() => {});
      nextImpactCue = time + mix(0.46, 0.045, urgency);
    }
  }

  function standardEase(progress) {
    const p = clamp(progress);
    if (p === 0 || p === 1) return p;
    const axis = (t, a, b) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;
    let low = 0;
    let high = 1;
    for (let i = 0; i < 24; i++) {
      const t = (low + high) / 2;
      if (axis(t, 0.4, 0.2) < p) low = t;
      else high = t;
    }
    return axis((low + high) / 2, 0, 1);
  }

  function manualOpening() {
    return mix(morph.from, Number(latched), standardEase((time - morph.started) / 0.96));
  }

  function draw() {
    if (sketch) {
      sketch.resetMatrix();
      sketch.clear();
      sketch.translate(width * scale / 2, height * scale / 2);
      sketch.scale(scale);
    } else {
      context.setTransform(scale, 0, 0, scale, width * scale / 2, height * scale / 2);
      context.clearRect(-width / 2, -height / 2, width, height);
    }

    const cueElapsed = time - cueStarted;
    const envelope = cueElapsed < 0.18 ? Math.sin(Math.PI * cueElapsed / 0.18) ** 2 : 0;
    const phase = 2 * Math.PI * 6 * cueElapsed;
    const amplitude = 1.5 * cueScale * envelope;
    const shakeX = amplitude ? amplitude * Math.cos(phase) : 0;
    const shakeY = amplitude ? 0.6 * amplitude * Math.sin(phase) : 0;

    const drift = reducedMotion.matches ? 0 : 6 * Math.sin(time * Math.PI / 6);
    const discs = pieces.flatMap((piece, index) => {
      const opening = spread;
      const x = piece.x ? piece.x + opening * (110 + piece.x * 0.15) : 0;
      const y = piece.y * (1 + 0.14 * opening);
      const angle = piece.angle + opening * Math.sin(piece.angle) * 0.42;
      const radius = piece.radius * (1 - (index === 0 ? 0.24 : 0.12) * opening) * breathing;
      return (piece.x ? [-1, 1] : [1]).map((side) => {
        const centerX = side * x * breathing + shakeX;
        const centerY = y * breathing + shakeY + drift;
        const path = new Path2D();
        path.arc(centerX, centerY, radius, 0, Math.PI * 2);
        return { ...piece, x: centerX, y: centerY, radius, side, textureAngle: angle, path };
      });
    });

    hitDiscs = discs;
    if (surface && !gl.isContextLost()) {
      drawSurfaces(discs);
    } else {
      for (const disc of discs) {
        const { x, y, side, radius, path, textureAngle, shading } = disc;
        context.save();
        context.clip(path);
        context.translate(x, y);
        context.scale(side, 1);
        context.rotate(textureAngle);
        context.drawImage(textures[shading], -radius, -radius, radius * 2, radius * 2);
        context.restore();
      }
    }

    // Build the two-layer mask first, then overwrite triple intersections.
    overlap.setTransform(scale, 0, 0, scale, width * scale / 2, height * scale / 2);
    overlap.clearRect(-width / 2, -height / 2, width, height);
    const triples = [];

    for (const [index, first] of discs.entries()) {
      for (let other = index + 1; other < discs.length; other++) {
        const second = discs[other];
        if (!touches(first, second)) continue;

        overlap.save();
        overlap.clip(first.path);
        overlap.clip(second.path);
        overlap.fillStyle = clipTones[clipStyle];
        overlap.fillRect(-width / 2, -height / 2, width, height);
        overlap.restore();

        if (clipStyle === 2) {
          overlap.save();
          overlap.clip(first.path);
          overlap.clip(second.path);
          overlap.strokeStyle = 'rgba(238, 238, 238, 0.45)';
          overlap.lineWidth = 2.6;
          overlap.stroke(first.path);
          overlap.stroke(second.path);
          overlap.restore();
        }

        for (let third = other + 1; third < discs.length; third++) {
          const disc = discs[third];
          if (touches(first, disc) && touches(second, disc)) triples.push([first, second, disc]);
        }
      }
    }

    context.save();
    context.globalAlpha = 0.54;
    context.drawImage(overlapCanvas, -width / 2, -height / 2, width, height);
    context.restore();

    for (const triple of triples) {
      context.save();
      for (const disc of triple) context.clip(disc.path);
      context.fillStyle = '#030303';
      context.fillRect(-width / 2, -height / 2, width, height);
      context.restore();
    }
  }

  function touches(first, second) {
    const dx = first.x - second.x;
    const dy = first.y - second.y;
    return dx * dx + dy * dy < (first.radius + second.radius) ** 2;
  }

  function clearPointer() {
    pointer = undefined;
    pointerSpeed = 0;
    atSpeedCap = false;
  }

  function tick(now) {
    const step = previous === undefined ? 0 : Math.max(0, (now - previous) / 1000);
    const cueWasActive = time - cueStarted < 0.18;
    previous = now;
    time += step;

    const speed = pointer && now - pointer.at < 100 ? pointerSpeed : 0;
    pointerSpeed = speed;
    const target = clamp(speed / 2);
    const strongMovement = target === 1;
    if (strongMovement && !atSpeedCap && time - cueStarted >= 1.2) {
      cueStarted = time;
      cueScale = pointer.scale;
    }
    atSpeedCap = strongMovement;
    const tau = leaving ? 0.18 : 0.16;
    intensity = mix(intensity, target, 1 - Math.exp(-step / tau));
    if (target === 0 && intensity < 0.001) intensity = 0;

    const nextSpread = Math.max(manualOpening(), intensity);
    followSpreadSound(nextSpread, speed);
    const nextBreathing = 1 + 0.015 * Math.sin(2 * Math.PI * time / 12) * (1 - nextSpread);
    if (step > 0 || nextSpread !== spread || cueWasActive || time === cueStarted) {
      spread = nextSpread;
      breathing = nextBreathing;
      draw();
    }
    if (!sketch) frame = requestAnimationFrame(tick);
  }

  function sync() {
    if (toggle) {
      toggle.textContent = latched ? 'Close form' : 'Open form';
      toggle.setAttribute('aria-pressed', String(latched));
    }
    const onScreen = window.dualityEmbed?.active ?? visible;
    if (onScreen && !document.hidden && !reducedMotion.matches) {
      if (sketch) sketch.loop();
      else if (!frame) frame = requestAnimationFrame(tick);
    } else {
      if (sketch) sketch.noLoop();
      else cancelAnimationFrame(frame);
      frame = 0;
      previous = undefined;
      clearPointer();
      if (reducedMotion.matches) {
        spread = Number(latched);
        soundPhase = latched ? 'spread' : 'closed';
        breathing = 1;
        intensity = 0;
        cueStarted = -Infinity;
        morph = { from: spread, started: time };
        draw();
      }
    }
  }

  function leaveCanvas() {
    leaving = true;
    clearPointer();
  }

  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch' || reducedMotion.matches) return;
    const bounds = canvas.getBoundingClientRect();
    const fit = Math.min(bounds.width / width, bounds.height / height);
    if (!fit) return;
    const u = (event.clientX - bounds.left - bounds.width / 2) / (width * fit) + 0.5;
    const v = (event.clientY - bounds.top - bounds.height / 2) / (height * fit) + 0.5;
    const x = (u - 0.5) * width;
    const y = (v - 0.5) * height;
    const nearArtwork = hitDiscs.some((disc) => (
      Math.hypot(x - disc.x, y - disc.y) <= disc.radius + 20 / fit
    ));
    if (u < 0 || u > 1 || v < 0 || v > 1 || !nearArtwork) {
      leaveCanvas();
      return;
    }
    leaving = false;
    const at = performance.now();
    if (pointer && at - pointer.at < 100) {
      const seconds = Math.max(0.008, (at - pointer.at) / 1000);
      pointerSpeed = Math.hypot(u - pointer.u, v - pointer.v) / seconds;
    } else {
      pointerSpeed = 0;
    }
    pointer = { u, v, at, scale: 1 / fit };
  });

  canvas.addEventListener('pointerleave', leaveCanvas);
  canvas.addEventListener('pointercancel', leaveCanvas);

  function toggleSpread() {
    morph = { from: spread, started: time };
    latched = !latched;
    if (reducedMotion.matches) {
      playCue(latched ? 'break' : 'settle');
    } else if (latched && soundPhase === 'closed') {
      // The explicit gesture can start the cue even on browsers that gate audio.
      soundPhase = 'opening';
      openingStarted = time;
      playCue('break');
    }
    sync();
  }

  if (regenerate) {
    regenerate.hidden = false;
    regenerate.addEventListener('click', () => {
      layout = (layout + 1) % profiles.length;
      generate();
      draw();
    });
  }

  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener('click', toggleSpread);
    canvas.addEventListener('pointerup', (event) => {
      if (event.pointerType === 'touch') toggleSpread();
    });
  }

  reducedMotion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('duality:embed-active', sync);
  if (!window.dualityEmbed) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(canvas);
  }

  // Match the displayed pixels on Retina screens without changing the artwork coordinates.
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => {
      clearPointer();
      if (!surface) return;
      const bounds = canvas.getBoundingClientRect();
      const displayed = Math.min(bounds.width, bounds.height * width / height);
      const minimum = preview ? 640 : width;
      const maximum = preview ? width : 3840;
      const pixels = Math.round(Math.min(maximum, Math.max(minimum, displayed * devicePixelRatio)) / 16) * 16;
      if (pixels === canvas.width) return;

      scale = pixels / width;
      const rows = Math.round(height * scale);
      shaderCanvas.width = overlapCanvas.width = pixels;
      shaderCanvas.height = overlapCanvas.height = rows;
      if (sketch) {
        sketch.resizeCanvas(pixels, rows, true);
        canvas.style.removeProperty('width');
        canvas.style.removeProperty('height');
      } else {
        canvas.width = pixels;
        canvas.height = rows;
      }
      gl.viewport(0, 0, shaderCanvas.width, shaderCanvas.height);
      gl.uniform1f(surface.pixelScale, scale);
      draw();
    }).observe(canvas);
  }

  draw();
  sync();
  return tick;
}

document.querySelectorAll('[data-resistance]').forEach((canvas) => {
  if (canvas.getAttribute('aria-hidden') === 'true') {
    initializeResistance(canvas);
    return;
  }

  // p5 drives the Full HD composition and its transforms. The shader and
  // intersection masks still use native WebGL and Canvas2D for the grain.
  new p5((sketch) => {
    let animate;
    sketch.setup = () => {
      sketch.pixelDensity(1);
      sketch.createCanvas(window.dualityEmbed ? 1560 : 1920, 1080, sketch.P2D, canvas);
      canvas.style.removeProperty('width');
      canvas.style.removeProperty('height');
      animate = initializeResistance(canvas, sketch);
    };
    sketch.draw = () => animate?.(performance.now());
  }, canvas.parentElement);
});
