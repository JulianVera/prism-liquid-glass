// The carousel itself — three.js + GSAP, no React. An infinite flat row of
// image panels rendered into an offscreen buffer, then drawn to screen
// through the liquid-glass lens shader. The React component just mounts this
// and listens to the callbacks.

import * as THREE from "three";
import { gsap } from "gsap";
import { PROJECTS, CONFIG, LENS, FOCUS, ENTRY } from "./config";
import { soundFx } from "./audio";

export function createCarousel(mount, callbacks = {}) {
  const {
    cursorElement = null,
    onActiveChange = () => {},
    onFocusChange = () => {},
    onEntryDone = () => {},
  } = callbacks;

  let W = mount.clientWidth;
  let H = mount.clientHeight;

  // ---- renderer / scene / camera (orthographic, 1 unit = 1 px) ----
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    premultipliedAlpha: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W, H);
  // Transparent clear so the CSS square-grid backdrop shows through empty areas.
  renderer.setClearColor(0x000000, 0);
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(
    -W / 2,
    W / 2,
    H / 2,
    -H / 2,
    -100,
    100,
  );
  camera.position.z = 10;

  // ---- load the source images ----
  const loader = new THREE.TextureLoader();
  const sources = PROJECTS.map((img) => {
    const s = {
      tex: null,
      aspect: img.aspect || 1,
      locked: img.aspect != null,
    };
    loader.load(img.src, (tex) => {
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.generateMipmaps = true;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      tex.colorSpace = THREE.SRGBColorSpace;
      if (!s.locked && tex.image) s.aspect = tex.image.width / tex.image.height;
      s.tex = tex;
      recomputeTotal();
      if (!userInteracted) {
        scroll = centerForIndex(0);
        target = scroll;
      }
    });
    return s;
  });

  function slotWidth(srcIndex) {
    return sources[srcIndex].aspect * CONFIG.PANEL_H + CONFIG.GAP;
  }

  let offsets = [];
  let totalWidth = 0;
  function recomputeTotal() {
    offsets = [];
    let acc = 0;
    for (let i = 0; i < sources.length; i++) {
      offsets.push(acc);
      acc += slotWidth(i);
    }
    totalWidth = acc;
  }
  recomputeTotal();

  function centerForIndex(idx) {
    const N = sources.length;
    const loop = Math.floor(idx / N);
    const s = ((idx % N) + N) % N;
    return offsets[s] + slotWidth(s) / 2 - CONFIG.GAP / 2 + loop * totalWidth;
  }

  function nearestIndex(value) {
    if (!totalWidth) return 0;
    const N = sources.length;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < N; i++) {
      const center = offsets[i] + slotWidth(i) / 2 - CONFIG.GAP / 2;
      const k = Math.round((value - center) / totalWidth);
      const dist = Math.abs(center + k * totalWidth - value);
      if (dist < bestDist) {
        bestDist = dist;
        best = i + k * N;
      }
    }
    return best;
  }

  function centerIndex(value) {
    const idx = nearestIndex(value);
    const N = sources.length;
    return ((idx % N) + N) % N;
  }

  // Jump to a project index via the shortest infinite-loop path
  // (never rewinds across the whole strip when wrapping last → first).
  function jumpToIndex(idx) {
    userInteracted = true;
    const N = sources.length;
    const s = ((idx % N) + N) % N;
    const currentNearest = nearestIndex(scroll);
    const currentLoop = Math.floor(currentNearest / N);
    const candidates = [
      (currentLoop - 1) * N + s,
      currentLoop * N + s,
      (currentLoop + 1) * N + s,
    ];
    let best = candidates[1];
    let bestDist = Infinity;
    for (const c of candidates) {
      const dist = Math.abs(centerForIndex(c) - scroll);
      if (dist < bestDist) {
        bestDist = dist;
        best = c;
      }
    }
    target = centerForIndex(best);
    snapArmed = true;
    soundFx.playSweep();
  }

  // Step forward/back by δ slots, always continuing in that direction
  // so the strip keeps looping forever without reversing.
  function stepBy(delta) {
    userInteracted = true;
    const currentNearest = nearestIndex(scroll);
    target = centerForIndex(currentNearest + delta);
    snapArmed = true;
    soundFx.playSweep();
  }

  // ---- mesh pool ----
  const REPEATS = 5;
  const pool = [];
  const geom = new THREE.PlaneGeometry(1, 1);
  for (let r = 0; r < REPEATS; r++) {
    for (let i = 0; i < PROJECTS.length; i++) {
      const mat = new THREE.MeshBasicMaterial({
        transparent: true,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geom, mat);
      scene.add(mesh);
      pool.push({ mesh, mat, srcIndex: i, rep: r });
    }
  }

  // ---- scroll & animation state ----
  let scroll = 0;
  let target = 0;
  let userInteracted = false;
  let snapArmed = false;
  let lastWheelAt = 0;
  let lastCenter = -1;
  let pendingFocus = null;

  const drop = new Array(pool.length).fill(0);
  const pEntry = new Array(pool.length).fill(0);
  const growArr = new Array(pool.length).fill(0);
  let entryActive = false;
  let entrySettled = false;
  let entryAnim = null;

  let focusScale = 1;
  let scrollEnergy = 0;
  let prevScroll = 0;

  const focusState = { active: false, srcIndex: -1, poolIdx: -1, lensFx: 1, anim: null };

  let panelRects = [];
  let centeredPanel = null;
  const lastCenterX = new Array(pool.length);

  // ---- post-processing (liquid glass lens) ----
  const dpr = renderer.getPixelRatio();
  let rt = new THREE.WebGLRenderTarget(W * dpr, H * dpr);
  const lensScene = new THREE.Scene();
  const lensCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const lensUniforms = {
    uTex: { value: rt.texture },
    uRes: { value: new THREE.Vector2(W * dpr, H * dpr) },
    uCenter: { value: new THREE.Vector2(0.5, 0.5) },
    uSizeX: { value: LENS.sizeX },
    uSizeY: { value: LENS.sizeY },
    uShape: { value: LENS.shape === "square" ? 1.0 : 0.0 },
    uSquareRound: { value: LENS.squareRound },
    uRotation: { value: 0.0 },
    uAspect: { value: W / H },
    uZoom: { value: LENS.zoom },
    uDispersion: { value: LENS.dispersion },
    uBlur: { value: LENS.blur },
    uGlow: { value: LENS.glow },
    uWhiteGlow: { value: LENS.whiteGlow },
    uNovaSize: { value: LENS.novaSize },
    uBlueRing: { value: LENS.blueRing },
    uRingRadius: { value: LENS.ringRadius },
    uRingWidth: { value: LENS.ringWidth },
    uShimmer: { value: LENS.shimmer ? 1.0 : 0.0 },
    uShimmerFreq: { value: LENS.shimmerFreq },
    uShimmerSpeed: { value: LENS.shimmerSpeed },
    uShimmerDepth: { value: LENS.shimmerDepth },
    uTime: { value: 0.0 },
    uRimStart: { value: LENS.rimStart },
    uRimTangential: { value: LENS.rimTangential },
    uRimInward: { value: LENS.rimInward },
    uRimFreq1: { value: LENS.rimFreq1 },
    uRimFreq2: { value: LENS.rimFreq2 },
    uBlueColor: { value: new THREE.Color(LENS.blueColor) },
    uRimLine: { value: LENS.rimLine },
    uRimLinePos: { value: LENS.rimLinePos },
    uRimLineWidth: { value: LENS.rimLineWidth },
    uVignette: { value: LENS.vignette },
    uVignetteSize: { value: LENS.vignetteSize },
    uSamples: { value: LENS.samples },
    uLensFx: { value: 1.0 }, // Master lens opacity factor to prevent black lens bug
    uFocusInvert: { value: 0.0 }, // 0 = normal, 1 = full invert while focused
  };

  const lensMat = new THREE.ShaderMaterial({
    uniforms: lensUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      #define PI 3.14159265
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D uTex;
      uniform vec2  uRes;
      uniform vec2  uCenter;
      uniform float uSizeX;
      uniform float uSizeY;
      uniform float uAspect;
      uniform float uZoom;
      uniform float uDispersion;
      uniform float uBlur;
      uniform float uGlow;
      uniform float uWhiteGlow;
      uniform float uNovaSize;
      uniform float uBlueRing;
      uniform float uRingRadius;
      uniform float uRingWidth;
      uniform float uShimmer;
      uniform float uShimmerFreq;
      uniform float uShimmerSpeed;
      uniform float uShimmerDepth;
      uniform float uTime;
      uniform float uRimStart;
      uniform float uRimTangential;
      uniform float uRimInward;
      uniform float uRimFreq1;
      uniform float uRimFreq2;
      uniform vec3  uBlueColor;
      uniform float uRimLine;
      uniform float uRimLinePos;
      uniform float uRimLineWidth;
      uniform float uVignette;
      uniform float uVignetteSize;
      uniform float uShape;
      uniform float uSquareRound;
      uniform float uRotation;
      uniform float uLensFx;
      uniform float uFocusInvert;
      uniform int   uSamples;

      const int MAX_SAMPLES = 16;

      float sdRoundBox(vec2 p, vec2 b, float r){
        vec2 q = abs(p) - b + r;
        return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
      }

      vec3 discLens(vec2 center, float aspectCorrect, out float outA) {
        vec2 p = (vUv - center);
        p.x *= aspectCorrect;
        float ca = cos(uRotation), sa = sin(uRotation);
        p = mat2(ca, -sa, sa, ca) * p;
        vec2 halfSize = vec2(uSizeX, uSizeY);
        float dist = length(p / halfSize);
        outA = 0.0;

        float maskND;
        if (uShape > 0.5) {
          float corner = min(uSizeX, uSizeY) * clamp(uSquareRound, 0.0, 1.0);
          float sd = sdRoundBox(p, halfSize, corner);
          maskND = 1.0 + sd / min(uSizeX, uSizeY);
        } else {
          maskND = dist;
        }
        if (maskND > 1.0) return vec3(0.0);

        float shapeND = clamp(maskND, 0.0, 1.0);
        float nd = clamp(dist, 0.0, 1.0);
        vec2  offset = vUv - center;
        vec2  radialDir = normalize(offset + 1e-6);

        float ang = atan(p.y, p.x);
        float w1 = sin(ang * uRimFreq1 + uTime * 1.5);
        float w2 = cos(ang * uRimFreq2 - uTime * 2.0);
        float fluidWave = w1 * 0.6 + w2 * 0.4;

        float rimRegion = smoothstep(uRimStart, 1.0, shapeND);
        vec2  tanDir = vec2(-radialDir.y, radialDir.x);
        vec2  fluidDisp = tanDir * (fluidWave * uRimTangential * 0.08 * rimRegion)
                        - radialDir * (fluidWave * uRimInward * 0.05 * rimRegion);

        float zoomPulse = uZoom * (1.0 - 0.2 * shapeND * shapeND);
        vec2 baseUV = vUv - radialDir * (zoomPulse * shapeND * 0.15) + fluidDisp;

        float dispStr = (uDispersion * 0.0003) * (0.3 + 0.7 * shapeND);
        vec3 col = vec3(0.0);
        float totalW = 0.0;
        for (int i = 0; i < 12; i++) {
          float t = (float(i) / 11.0) - 0.5;
          vec2 sampleUV = baseUV + radialDir * (t * dispStr);

          float rWeight = max(0.0, 1.0 - abs(t - (-0.33)) * 2.5);
          float gWeight = max(0.0, 1.0 - abs(t - 0.0) * 2.5);
          float bWeight = max(0.0, 1.0 - abs(t - 0.33) * 2.5);
          vec3 w = vec3(rWeight, gWeight, bWeight) + 0.05;

          vec3 sCol = texture2D(uTex, sampleUV).rgb;
          col += sCol * w;
          totalW += (w.r + w.g + w.b) / 3.0;
        }
        col /= max(totalW, 0.001);

        float edgeFade = 1.0 - smoothstep(0.95, 1.0, shapeND);

        float innerShimmer = 1.0;
        if (uShimmer > 0.5) {
          float wave = sin(ang * uShimmerFreq + uTime * uShimmerSpeed);
          innerShimmer += wave * uShimmerDepth;
        }

        float ringDist = abs(shapeND - uRingRadius);
        float ringLine = smoothstep(uRingWidth, 0.0, ringDist);
        vec3  ringCol  = uBlueColor * (ringLine * uBlueRing * innerShimmer);

        float whiteDist = shapeND;
        float whiteCore = exp(-whiteDist * uNovaSize) * uWhiteGlow * innerShimmer;

        float bDist = abs(shapeND - uRimLinePos);
        float bLine = smoothstep(uRimLineWidth, 0.0, bDist);
        vec3  bCol  = vec3(1.0) * (bLine * uRimLine);

        col *= uGlow;
        col += ringCol;
        col += vec3(whiteCore);
        col += bCol;
        col *= edgeFade;

        outA = edgeFade;
        return col;
      }

      void main() {
        float aspectCorrect = uRes.x / uRes.y;
        float alpha;
        vec3 lensCol = discLens(uCenter, aspectCorrect, alpha);

        // Invert lens interior: black field → white stage, white glyph → black mark
        float lensLuma = dot(lensCol, vec3(0.2126, 0.7152, 0.0722));
        lensCol = vec3(1.0 - lensLuma);

        vec4 bgSample = texture2D(uTex, vUv);
        vec3 bg = bgSample.rgb;

        // uLensFx smoothly dissolves the lens distortion, returning clean background
        float effectiveAlpha = clamp(alpha * uLensFx, 0.0, 1.0);
        vec3 finalCol = mix(bg, lensCol, effectiveAlpha);

        if (uVignette > 0.001) {
          vec2 p = (vUv - vec2(0.5));
          p.x *= aspectCorrect;
          float d = length(p);
          float vig = smoothstep(uVignetteSize, uVignetteSize + 0.5, d);
          finalCol *= (1.0 - vig * uVignette * uLensFx);
        }

        // Force monochrome output (lens tint / chroma → luminance only)
        float luma = dot(finalCol, vec3(0.2126, 0.7152, 0.0722));
        float inv = clamp(uFocusInvert, 0.0, 1.0);
        // Focus mode: invert image pixels again for black-on-white card on white stage
        float content = smoothstep(0.02, 0.15, bgSample.a);
        luma = mix(luma, 1.0 - luma, inv * content);
        float outA = max(bgSample.a, effectiveAlpha);
        gl_FragColor = vec4(vec3(luma), outA);
      }
    `,
  });
  const lensQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lensMat);
  lensScene.add(lensQuad);

  const lensFxFull = {};
  const LENS_FX_KEYS = [
    "uZoom",
    "uDispersion",
    "uBlur",
    "uGlow",
    "uWhiteGlow",
    "uBlueRing",
    "uRimLine",
  ];
  LENS_FX_KEYS.forEach((k) => (lensFxFull[k] = lensUniforms[k].value));

  // ---- layout calculations ----
  function layout() {
    panelRects = [];

    const half = totalWidth / 2;
    const scrollMod = ((((scroll - half) % totalWidth) + totalWidth) % totalWidth) - half;

    const N = sources.length;
    const centerSlot = centerIndex(scroll);
    let centeredDist = Infinity;
    centeredPanel = null;

    pool.forEach((p, poolIdx) => {
      const i = p.srcIndex;
      const rep = p.rep;
      const src = sources[i];

      if (!src.tex) {
        p.mesh.visible = false;
        lastCenterX[poolIdx] = undefined;
        return;
      }

      p.mat.map = src.tex;
      p.mat.needsUpdate = true;

      const mid = Math.floor(REPEATS / 2);
      const k = rep - mid;
      const slotCenterX = offsets[i] + slotWidth(i) / 2 - CONFIG.GAP / 2;
      let centerX = slotCenterX + k * totalWidth - scrollMod;

      const buffer = Math.max(W * 0.75, slotWidth(i) * 3);
      if (centerX < -W / 2 - buffer || centerX > W / 2 + buffer) {
        p.mesh.visible = false;
        lastCenterX[poolIdx] = undefined;
        return;
      }

      lastCenterX[poolIdx] = centerX;

      let drawH = CONFIG.PANEL_H;

      const shrinkFraction = 0.25 * scrollEnergy;
      drawH *= 1 - shrinkFraction;

      const isCentered = i === centerSlot && rep === mid;
      if (isCentered && focusState.active) {
        drawH *= focusScale;
      }

      const wPx = src.aspect * drawH;
      const drawW = wPx;

      const dropVal = drop[poolIdx] || 0;
      const y = -dropVal * (H * FOCUS.dropDist);

      p.mesh.visible = true;

      let finalX = centerX;
      let finalY = y;
      let finalW = drawW;
      let finalH = drawH;
      if (entryActive || entrySettled) {
        const pe = pEntry[poolIdx] || 0;
        const g = growArr[poolIdx] || 0;

        const curH = ENTRY.startH + (drawH - ENTRY.startH) * g;
        finalH = curH;
        finalW = curH * src.aspect;

        const cSrc = centerIndex(scroll);
        let di = i - cSrc;
        if (di > sources.length / 2) di -= sources.length;
        if (di < -sources.length / 2) di += sources.length;
        const midRep = Math.floor(REPEATS / 2);
        if (rep !== midRep) {
          p.mesh.visible = false;
          lastCenterX[poolIdx] = undefined;
          return;
        }
        const slotH = (s) => {
          const gg = growArr[midRep * N + s] || 0;
          return ENTRY.startH + (CONFIG.PANEL_H - ENTRY.startH) * gg;
        };
        let off = 0;
        if (di > 0) {
          for (let k = 0; k < di; k++) {
            const sa = (((cSrc + k) % N) + N) % N;
            const sb = (((cSrc + k + 1) % N) + N) % N;
            off +=
              (sources[sa].aspect * slotH(sa) +
                sources[sb].aspect * slotH(sb)) /
                2 +
              CONFIG.GAP;
          }
        } else if (di < 0) {
          for (let k = 0; k < -di; k++) {
            const sa = (((cSrc - k) % N) + N) % N;
            const sb = (((cSrc - k - 1) % N) + N) % N;
            off -=
              (sources[sa].aspect * slotH(sa) +
                sources[sb].aspect * slotH(sb)) /
                2 +
              CONFIG.GAP;
          }
        }
        finalX = off;
        if (finalX < -half - buffer || finalX > half + buffer) {
          p.mesh.visible = false;
          lastCenterX[poolIdx] = undefined;
          return;
        }

        const below = -H * ENTRY.fromBelow;
        finalY = below + (y - below) * pe;
      }

      p.mesh.position.set(finalX, finalY, 0);
      p.mesh.scale.set(finalW, finalH, 1);

      const sx = centerX + W / 2;
      const sy = H / 2 - y;
      panelRects.push({
        left: sx - drawW / 2,
        right: sx + drawW / 2,
        top: sy - drawH / 2,
        bottom: sy + drawH / 2,
        poolIdx,
        srcIndex: i,
        centerX,
      });

      if (Math.abs(centerX) < centeredDist) {
        centeredDist = Math.abs(centerX);
        centeredPanel = { srcIndex: i, centerX, wPx, h: drawH, poolIdx };
      }
    });
  }

  function panelAtPointer(px, py) {
    for (let i = 0; i < panelRects.length; i++) {
      const r = panelRects[i];
      if (px >= r.left && px <= r.right && py >= r.top && py <= r.bottom)
        return r;
    }
    return null;
  }

  const el = renderer.domElement;

  if (cursorElement)
    gsap.set(cursorElement, {
      xPercent: 20,
      yPercent: 30,
      scale: 0,
      autoAlpha: 0,
    });
  const moveX = cursorElement
    ? gsap.quickTo(cursorElement, "x", { duration: 0.5, ease: "power3.out" })
    : null;
  const moveY = cursorElement
    ? gsap.quickTo(cursorElement, "y", { duration: 0.5, ease: "power3.out" })
    : null;

  let overPanel = false;

  function setView(on) {
    if (entryActive || entrySettled) on = false;
    el.style.cursor = on ? "pointer" : "";
    if (on === overPanel || !cursorElement) return;
    overPanel = on;
    gsap.to(cursorElement, {
      scale: on ? 1 : 0,
      autoAlpha: on ? 1 : 0,
      duration: on ? 0.35 : 0.25,
      ease: on ? "power3.out" : "power3.in",
    });
  }

  // ---- touch & pointer input gesture handling ----
  let isDragging = false;
  let pointerDownX = 0;
  let pointerDownY = 0;
  let dragStartX = 0;
  let dragScrollTarget = 0;

  function onWheel(e) {
    e.preventDefault();
    if (focusState.active || entryActive || entrySettled) return;
    userInteracted = true;
    pendingFocus = null;
    target += (e.deltaY || e.deltaX) * CONFIG.WHEEL;
    lastWheelAt = performance.now();
    snapArmed = true;
  }

  function onPointerDown(e) {
    if (focusState.active || entryActive || entrySettled) return;
    isDragging = true;
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
    dragStartX = e.clientX;
    dragScrollTarget = target;
    userInteracted = true;
    pendingFocus = null;
  }

  function onPointerMove(e) {
    if (moveX) moveX(e.clientX);
    if (moveY) moveY(e.clientY);
    if (focusState.active) {
      setView(false);
      return;
    }
    if (isDragging) {
      const dx = e.clientX - dragStartX;
      target = dragScrollTarget - dx * 1.5;
      lastWheelAt = performance.now();
      snapArmed = true;
    }
    setView(panelAtPointer(e.clientX, e.clientY) !== null);
  }

  function onPointerUp(e) {
    if (!isDragging) return;
    isDragging = false;
    const dist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
    if (dist < 8) {
      onClick(e);
    }
  }

  function onLeave() {
    isDragging = false;
    setView(false);
  }

  function onClick(e) {
    if (focusState.active || entryActive || entrySettled) return;
    const hit = panelAtPointer(e.clientX, e.clientY);
    if (!hit) return;
    if (centeredPanel && hit.poolIdx === centeredPanel.poolIdx) {
      pendingFocus = null;
      openFocus();
      return;
    }
    userInteracted = true;
    target = centerForIndex(nearestIndex(scroll + hit.centerX));
    pendingFocus = { srcIndex: hit.srcIndex };
    setView(false);
  }

  // ---- focus open / close ----
  function openFocus() {
    if (focusState.active || !centeredPanel) return;
    const src = sources[centeredPanel.srcIndex];
    if (!src || !src.tex) return;

    soundFx.playFocus();

    focusState.active = true;
    focusState.srcIndex = centeredPanel.srcIndex;
    const focusPoolIdx = centeredPanel.poolIdx;
    focusState.poolIdx = focusPoolIdx;

    target = centerForIndex(nearestIndex(scroll));

    const focusX = lastCenterX[focusPoolIdx] || 0;
    const others = pool
      .map((p, idx) => ({ idx, x: lastCenterX[idx] }))
      .filter((o) => o.idx !== focusPoolIdx && o.x !== undefined)
      .map((o) => ({ idx: o.idx, dist: Math.abs(o.x - focusX) }))
      .sort((a, b) => a.dist - b.dist);

    let rank = 0;
    let prevDist = -1;
    const ranked = others.map((o) => {
      if (prevDist >= 0 && o.dist - prevDist > 1) rank++;
      prevDist = o.dist;
      return { idx: o.idx, rank };
    });

    if (focusState.anim) focusState.anim.kill();
    const tl = gsap.timeline();
    tl.to(
      focusState,
      { lensFx: 0, duration: FOCUS.lensFade, ease: "power3.out" },
      0,
    );
    tl.to(
      lensUniforms.uFocusInvert,
      { value: 1, duration: FOCUS.lensFade, ease: "power3.out" },
      0,
    );
    tl.to(
      { v: focusScale },
      {
        v: FOCUS.centerScale,
        duration: FOCUS.focusDuration,
        ease: FOCUS.focusEase,
        onUpdate() {
          focusScale = this.targets()[0].v;
        },
      },
      0,
    );
    ranked.forEach((o) => {
      tl.to(
        drop,
        { [o.idx]: 1, duration: FOCUS.cardDuration, ease: FOCUS.cardEase },
        o.rank * FOCUS.stagger,
      );
    });
    focusState.anim = tl;

    setView(false);
    el.style.cursor = "";
    onFocusChange(true);
  }

  function closeFocus() {
    if (!focusState.active) return;
    soundFx.playSweep();
    if (focusState.anim) focusState.anim.kill();

    const focusX = lastCenterX[focusState.poolIdx] || 0;
    const others = pool
      .map((p, idx) => ({ idx, x: lastCenterX[idx] }))
      .filter((o) => o.x !== undefined && (drop[o.idx] || 0) > 0)
      .map((o) => ({ idx: o.idx, dist: Math.abs(o.x - focusX) }))
      .sort((a, b) => b.dist - a.dist);

    let rank = 0;
    let prevDist = -1;
    const ranked = others.map((o) => {
      if (prevDist >= 0 && prevDist - o.dist > 1) rank++;
      prevDist = o.dist;
      return { idx: o.idx, rank };
    });

    onFocusChange(false);

    const tl = gsap.timeline({
      onComplete: () => {
        focusState.active = false;
        focusState.srcIndex = -1;
      },
    });
    tl.to(
      focusState,
      { lensFx: 1, duration: FOCUS.lensFade * 0.8, ease: "power3.inOut" },
      0,
    );
    tl.to(
      lensUniforms.uFocusInvert,
      { value: 0, duration: FOCUS.lensFade * 0.8, ease: "power3.inOut" },
      0,
    );
    tl.to(
      { v: focusScale },
      {
        v: 1,
        duration: FOCUS.focusDuration * 0.85,
        ease: FOCUS.focusEase,
        onUpdate() {
          focusScale = this.targets()[0].v;
        },
      },
      0,
    );
    ranked.forEach((o) => {
      tl.to(
        drop,
        {
          [o.idx]: 0,
          duration: FOCUS.cardDuration * 0.85,
          ease: FOCUS.cardEase,
        },
        o.rank * FOCUS.stagger * 0.7,
      );
    });
    focusState.anim = tl;
  }

  // ---- entry animation ----
  function playEntry() {
    if (entryAnim) entryAnim.kill();
    for (let k = 0; k < pEntry.length; k++) pEntry[k] = 0;
    entryActive = true;
    entrySettled = false;
    onEntryDone(false);
    for (let k = 0; k < growArr.length; k++) growArr[k] = 0;
    focusState.lensFx = 0;

    target = centerForIndex(nearestIndex(scroll));
    scroll = target;

    layout();
    const visible = [];
    for (let k = 0; k < lastCenterX.length; k++) {
      if (lastCenterX[k] !== undefined) visible.push(k);
    }

    const tl = gsap.timeline({ delay: ENTRY.delay });
    const spread = ENTRY.stagger * Math.max(visible.length - 1, 1);
    let lastRiseEnd = 0;
    visible.forEach((idx) => {
      const at = Math.random() * spread;
      lastRiseEnd = Math.max(lastRiseEnd, at + ENTRY.riseDuration);
      tl.to(
        pEntry,
        { [idx]: 1, duration: ENTRY.riseDuration, ease: ENTRY.riseEase },
        at,
      );
    });

    tl.call(
      () => {
        entryActive = false;
        entrySettled = true;
      },
      null,
      lastRiseEnd,
    );

    const cSrcG = centerIndex(scroll);
    const Ng = sources.length;
    const midRepG = Math.floor(REPEATS / 2);
    const growList = [];
    let maxRank = 0;
    for (let k = 0; k < lastCenterX.length; k++) {
      if (lastCenterX[k] === undefined) continue;
      if (Math.floor(k / Ng) !== midRepG) continue;
      let di = (k % Ng) - cSrcG;
      if (di > Ng / 2) di -= Ng;
      if (di < -Ng / 2) di += Ng;
      const r = Math.abs(di);
      maxRank = Math.max(maxRank, r);
      growList.push({ idx: k, rank: r });
    }
    const growRanked = growList.map((v) => ({
      idx: v.idx,
      rank: ENTRY.growDir === "outward" ? v.rank : maxRank - v.rank,
    }));

    const growStart = lastRiseEnd + ENTRY.growDelay;
    let growEnd = growStart;

    tl.to(
      focusState,
      { lensFx: 1, duration: ENTRY.lensBloom, ease: ENTRY.lensBloomEase },
      growStart,
    );

    growRanked.forEach((o) => {
      const at = growStart + o.rank * ENTRY.growStagger;
      growEnd = Math.max(growEnd, at + ENTRY.growDuration);
      tl.to(
        growArr,
        { [o.idx]: 1, duration: ENTRY.growDuration, ease: ENTRY.growEase },
        at,
      );
    });
    tl.call(
      () => {
        entrySettled = false;
        for (let k = 0; k < growArr.length; k++) growArr[k] = 1;
        onEntryDone(true);
      },
      null,
      growEnd,
    );
    entryAnim = tl;
  }

  // ---- Theme Switcher Handle ----
  function setTheme(preset) {
    if (!preset) return;
    soundFx.playSweep();
    const c = new THREE.Color(preset.blueColor);

    gsap.to(LENS, {
      dispersion: preset.dispersion,
      glow: preset.glow,
      whiteGlow: preset.whiteGlow,
      novaSize: preset.novaSize,
      duration: 1.0,
      ease: "power2.out",
      onUpdate() {
        if (lensUniforms.uDispersion) lensUniforms.uDispersion.value = LENS.dispersion;
        if (lensUniforms.uGlow) lensUniforms.uGlow.value = LENS.glow;
        if (lensUniforms.uWhiteGlow) lensUniforms.uWhiteGlow.value = LENS.whiteGlow;
        if (lensUniforms.uNovaSize) lensUniforms.uNovaSize.value = LENS.novaSize;
      },
    });

    gsap.to(lensUniforms.uBlueColor.value, {
      r: c.r,
      g: c.g,
      b: c.b,
      duration: 1.0,
      ease: "power2.out",
      onUpdate() {
        LENS.blueColor = preset.blueColor;
      },
    });
  }

  el.addEventListener("wheel", onWheel, { passive: false });
  el.addEventListener("pointerdown", onPointerDown);
  el.addEventListener("pointermove", onPointerMove);
  el.addEventListener("pointerup", onPointerUp);
  el.addEventListener("pointerleave", onLeave);

  // ---- animation loop ----
  let raf;
  function tick() {
    if (
      CONFIG.SNAP &&
      snapArmed &&
      !focusState.active &&
      !isDragging &&
      Math.abs(target - scroll) < CONFIG.SNAP_DIST &&
      performance.now() - lastWheelAt > CONFIG.SNAP_DELAY
    ) {
      target = centerForIndex(nearestIndex(target));
      snapArmed = false;
    }

    scroll += (target - scroll) * CONFIG.EASE;

    const ci = centerIndex(scroll);
    if (ci !== lastCenter) {
      lastCenter = ci;
      soundFx.playTick();
      onActiveChange(ci);
    }

    const rawSpeed = scroll - prevScroll;
    prevScroll = scroll;
    const norm = Math.min(
      1,
      Math.abs(rawSpeed) / Math.max(1, CONFIG.SHRINK_MAX),
    );
    const k = norm > scrollEnergy ? CONFIG.SHRINK_ATTACK : CONFIG.SHRINK_DECAY;
    scrollEnergy += (norm - scrollEnergy) * k;

    layout();

    if (pendingFocus && !focusState.active) {
      if (Math.abs(target - scroll) < 0.5) {
        const pf = pendingFocus;
        pendingFocus = null;
        if (centeredPanel && centeredPanel.srcIndex === pf.srcIndex)
          openFocus();
      }
    }

    lensUniforms.uCenter.value.set(LENS.posX, LENS.posY);
    lensUniforms.uAspect.value = W / H;
    lensUniforms.uTime.value = performance.now() * 0.001;
    const rad = (a) => (a * Math.PI) / 180;
    lensUniforms.uRotation.value =
      rad(LENS.rotation) + rad(LENS.spin) * (performance.now() * 0.001);
    
    // Master lens opacity uniform ensures smooth dissolve without black lens artifacts
    lensUniforms.uLensFx.value = focusState.lensFx;

    renderer.setRenderTarget(rt);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(lensScene, lensCam);

    raf = requestAnimationFrame(tick);
  }
  tick();

  if (ENTRY.enabled) playEntry();

  // ---- resize / teardown ----
  function onResize() {
    W = mount.clientWidth;
    H = mount.clientHeight;
    renderer.setSize(W, H);
    camera.left = -W / 2;
    camera.right = W / 2;
    camera.top = H / 2;
    camera.bottom = -H / 2;
    camera.updateProjectionMatrix();
    rt.setSize(W * dpr, H * dpr);
    lensUniforms.uRes.value.set(W * dpr, H * dpr);
  }
  window.addEventListener("resize", onResize);

  function destroy() {
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", onResize);
    el.removeEventListener("wheel", onWheel);
    el.removeEventListener("pointerdown", onPointerDown);
    el.removeEventListener("pointermove", onPointerMove);
    el.removeEventListener("pointerup", onPointerUp);
    el.removeEventListener("pointerleave", onLeave);
    if (focusState.anim) focusState.anim.kill();
    if (entryAnim) entryAnim.kill();
    renderer.dispose();
    rt.dispose();
    lensQuad.geometry.dispose();
    lensMat.dispose();
    pool.forEach((p) => {
      p.mesh.geometry.dispose();
      p.mat.dispose();
    });
    sources.forEach((s) => {
      if (s.tex) s.tex.dispose();
    });
    if (renderer.domElement.parentNode)
      renderer.domElement.parentNode.removeChild(renderer.domElement);
  }

  return {
    closeFocus,
    openFocus,
    replayEntry: playEntry,
    refreshLayout: recomputeTotal,
    setTheme,
    jumpToIndex,
    stepBy,
    lensUniforms,
    destroy,
  };
}
