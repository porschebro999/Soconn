"use client";

/* Interactive living scenery hero: animates the exact uploaded alpine valley artwork pixel-for-pixel
   in WebGL with dual-phase flowing water (river, waterfall drop, rapids, hillside stream),
   rolling wind gusts across the wildflowers, grass and tree canopies, subtle cloud drift,
   floating sunlit pollen & waterfall mist, pointer parallax, grass parting, and click/tap ripples.
   Pauses while off screen and falls back cleanly to the static image when WebGL is unavailable
   or reduced motion is requested. */
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const IMG_SRC = "/scenery/valley.webp";
const IMG_ASPECT = 753 / 417;

const VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;

uniform sampler2D uTex;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;      // image UV (top-down: 0,0 top-left, 1,1 bottom-right)
uniform vec2 uVel;        // smoothed pointer velocity in image UV/s
uniform float uHover;     // 0..1 pointer inside frame
uniform vec2 uPar;        // subtle smoothed parallax offset
uniform float uGust;      // 0..1 decaying click/tap gust
uniform vec2 uGustPos;    // image UV where gust started
uniform vec4 uRip[6];     // xy = image UV, z = startTime (s), w = strength

varying vec2 vUv;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) {
    s += a * vnoise(p);
    p *= 2.07;
    a *= 0.5;
  }
  return s;
}

// Convert viewport UV (0..1 bottom-up) to image UV (top-down) with object-fit: cover and tiny edge padding
vec2 toImg(vec2 uv) {
  float viewAspect = uRes.x / max(1.0, uRes.y);
  vec2 topDown = vec2(uv.x, 1.0 - uv.y) - 0.5;
  if (viewAspect > ${IMG_ASPECT.toFixed(6)}) {
    topDown.y *= ${IMG_ASPECT.toFixed(6)} / viewAspect;
  } else {
    topDown.x *= viewAspect / ${IMG_ASPECT.toFixed(6)};
  }
  // 3.5% safety zoom so parallax and wind sway never pull past the cropped edge
  return topDown * 0.962 + 0.5;
}

vec3 sampleImg(vec2 p) {
  return texture2D(uTex, clamp(vec2(p.x, 1.0 - p.y), 0.001, 0.999)).rgb;
}

// Seamless dual-phase flow advection (zero tearing, continuous forward motion)
vec3 flowSample(vec2 p, vec2 dir, float speed, float scale, float amp) {
  float ph0 = fract(uTime * speed);
  float ph1 = fract(uTime * speed + 0.5);
  float w = abs(ph0 * 2.0 - 1.0);
  vec2 n0 = vec2(
    fbm(p * scale - dir * ph0 * 2.2) - 0.5,
    fbm(p * scale + vec2(4.7, 9.1) - dir * ph0 * 2.2) - 0.5
  );
  vec2 n1 = vec2(
    fbm(p * scale - dir * ph1 * 2.2) - 0.5,
    fbm(p * scale + vec2(4.7, 9.1) - dir * ph1 * 2.2) - 0.5
  );
  vec2 off = mix(n0, n1, w) * amp;
  vec2 d0 = dir * (ph0 - 0.5) * amp * 0.85;
  vec2 d1 = dir * (ph1 - 0.5) * amp * 0.85;
  return mix(sampleImg(p + off - d0), sampleImg(p + off - d1), w);
}

// Soft elliptical region helper in image UV
float blob(vec2 p, vec2 c, vec2 r, float feather) {
  vec2 q = (p - c) / r;
  return 1.0 - smoothstep(1.0 - feather, 1.0 + feather, length(q));
}

void main() {
  vec2 baseP = toImg(vUv) + uPar * 0.011;
  vec3 raw = sampleImg(baseP);

  // ── 1. Anatomical + color-keyed region masks (matched to the exact artwork) ──
  // Upper calm winding blue river (3 soft blobs tracing the S-curve)
  float rReg = max(
    blob(baseP, vec2(0.455, 0.482), vec2(0.055, 0.042), 0.35),
    max(
      blob(baseP, vec2(0.528, 0.528), vec2(0.072, 0.050), 0.35),
      blob(baseP, vec2(0.488, 0.606), vec2(0.088, 0.068), 0.32)
    )
  );
  float riverKey = smoothstep(0.07, 0.22, raw.b - raw.r)
                 * smoothstep(-0.02, 0.08, raw.b - raw.g * 0.96)
                 * smoothstep(0.32, 0.52, raw.b);
  float mRiver = clamp(rReg * riverKey, 0.0, 1.0);

  // Vertical waterfall curtain right below the calm river ledge
  float fReg = blob(baseP, vec2(0.542, 0.708), vec2(0.058, 0.060), 0.30);
  float fallKey = smoothstep(0.22, 0.42, raw.b)
                * (1.0 - smoothstep(0.08, 0.20, raw.g - raw.b))
                * smoothstep(-0.02, 0.09, raw.b - raw.r * 0.92);
  float mFall = clamp(fReg * fallKey, 0.0, 1.0);

  // Diagonal whitewater rapids rushing toward bottom-right
  float pReg = max(
    blob(baseP, vec2(0.555, 0.778), vec2(0.115, 0.062), 0.30),
    max(
      blob(baseP, vec2(0.680, 0.855), vec2(0.165, 0.088), 0.32),
      blob(baseP, vec2(0.845, 0.945), vec2(0.205, 0.105), 0.30)
    )
  );
  float luma = dot(raw, vec3(0.299, 0.587, 0.114));
  float rapKey = smoothstep(0.32, 0.54, raw.b)
               * smoothstep(-0.05, 0.07, raw.b - raw.r * 0.92)
               * (1.0 - smoothstep(0.06, 0.18, raw.g - raw.b));
  float mRapids = clamp(pReg * rapKey * (1.0 - mFall * 0.85), 0.0, 1.0);

  // Thin white hillside cascade on the right mountain slope
  float sReg = blob(baseP, vec2(0.925, 0.398), vec2(0.085, 0.068), 0.35);
  float mSlope = clamp(sReg * smoothstep(0.52, 0.78, luma) * (1.0 - smoothstep(0.10, 0.22, raw.g - raw.b)), 0.0, 1.0);

  float mWater = clamp(max(max(mRiver, mFall), mRapids), 0.0, 1.0);

  // Puffy sky clouds (only white cloud pixels above horizon; mountain silhouettes stay locked)
  float notLeftMtn = smoothstep(0.21, 0.31, baseP.x) + (1.0 - smoothstep(0.06, 0.14, baseP.y));
  float notRightMtn = 1.0 - smoothstep(0.62, 0.72, baseP.x);
  float cloudKey = smoothstep(0.66, 0.86, raw.r)
                 * smoothstep(0.72, 0.90, raw.g)
                 * smoothstep(0.78, 0.94, raw.b)
                 * (1.0 - smoothstep(0.10, 0.22, raw.b - raw.r));
  float mCloud = clamp((1.0 - smoothstep(0.34, 0.44, baseP.y)) * min(1.0, notLeftMtn) * notRightMtn * cloudKey, 0.0, 1.0);

  // Tree canopies & rounded shrubs in the midground
  float tReg = max(
    blob(baseP, vec2(0.355, 0.382), vec2(0.135, 0.092), 0.30),
    max(
      blob(baseP, vec2(0.622, 0.335), vec2(0.068, 0.105), 0.30),
      blob(baseP, vec2(0.745, 0.442), vec2(0.125, 0.082), 0.32)
    )
  );
  float leafKey = smoothstep(-0.02, 0.08, raw.g - raw.r * 0.94)
                * smoothstep(0.08, 0.22, raw.g - raw.b);
  float mTree = clamp(tReg * leafKey, 0.0, 1.0);

  // Foreground wildflower & meadow grass slopes (left & right), excluding grey boulders & water
  float leftSlope = smoothstep(0.45 + 0.56 * max(0.0, baseP.x - 0.12), 0.54 + 0.56 * max(0.0, baseP.x - 0.12), baseP.y)
                  * (1.0 - smoothstep(0.58, 0.72, baseP.x));
  float rightSlope = smoothstep(0.48, 0.60, baseP.y)
                   * smoothstep(0.56, 0.68, baseP.x)
                   * (1.0 - smoothstep(0.84, 0.94, baseP.y));
  // Keep foreground boulders solidly anchored (low-saturation grey-brown pixels)
  float sat = max(max(raw.r, raw.g), raw.b) - min(min(raw.r, raw.g), raw.b);
  float isFlower = smoothstep(0.12, 0.30, raw.r - raw.b) * smoothstep(0.28, 0.55, raw.r);
  float isGrass = smoothstep(0.05, 0.16, raw.g - raw.b) * smoothstep(0.16, 0.32, sat);
  float isBrightPetal = smoothstep(0.72, 0.92, luma) * (1.0 - smoothstep(0.08, 0.18, raw.b - raw.r));
  float rockGuard = clamp(max(max(isFlower, isGrass), isBrightPetal), 0.0, 1.0);
  // Protect the large dark rock wall on the far left and right brown boulders
  float farLeftRock = blob(baseP, vec2(0.04, 0.34), vec2(0.08, 0.12), 0.25);
  float rightBoulder = max(
    blob(baseP, vec2(0.955, 0.625), vec2(0.055, 0.055), 0.25),
    blob(baseP, vec2(0.885, 0.805), vec2(0.105, 0.085), 0.25)
  );
  float mGrass = clamp(max(leftSlope, rightSlope) * rockGuard * (1.0 - mWater) * (1.0 - farLeftRock) * (1.0 - rightBoulder * 0.85), 0.0, 1.0);

  // ── 2. Wind field + interactive pointer brush + click/tap gust ──
  float depth = smoothstep(0.42, 1.0, baseP.y);
  float windBand = sin(baseP.x * 9.5 - uTime * 2.1 + baseP.y * 4.5)
                 + 0.55 * sin(baseP.x * 16.0 - uTime * 3.3 + vnoise(baseP * 7.0 + uTime * 0.4) * 2.5);
  float swayX = windBand * 0.0024 * (0.45 + 0.95 * depth);
  float swayY = cos(baseP.x * 12.0 - uTime * 2.7 + baseP.y * 6.0) * 0.0010 * (0.35 + depth);

  // Cursor parts flowers/grass smoothly and springs back
  vec2 toPtr = baseP - uMouse;
  float ptrDist = length(toPtr * vec2(1.0, 0.56));
  float ptrFall = exp(-ptrDist * ptrDist * 52.0) * uHover;
  vec2 brushDir = normalize(toPtr + vec2(0.0001));
  vec2 ptrPush = (-brushDir * 0.0085 + clamp(uVel, -2.5, 2.5) * 0.0042) * ptrFall;

  // Click/tap radial gust wave
  float gustDist = length((baseP - uGustPos) * vec2(1.0, 0.56));
  float gustWave = exp(-pow(gustDist - (1.0 - uGust) * 0.55, 2.0) * 55.0) * uGust;
  vec2 gustPush = normalize(baseP - uGustPos + vec2(0.0001)) * gustWave * 0.011;

  // Tree canopy sway (gentle, organic)
  float treeWave = sin(uTime * 1.45 + baseP.x * 7.0) * 0.0018 + sin(uTime * 2.4 + baseP.y * 12.0) * 0.0007;
  vec2 treeOff = vec2(treeWave + ptrPush.x * 0.35 + gustPush.x * 0.5, treeWave * 0.25);

  // Cloud drift (ultra subtle shimmer, never breaks mountain horizon)
  vec2 cloudOff = vec2(sin(uTime * 0.22 + baseP.y * 8.0) * 0.0032 + uTime * 0.0004 * sin(uTime * 0.12), 0.0);

  // Combine UV offset cleanly (weighted per layer so static rocks/mountains stay pixel-locked!)
  vec2 pCol = baseP
            + vec2(swayX, swayY) * mGrass
            + (ptrPush + gustPush) * mGrass
            + treeOff * mTree
            + cloudOff * mCloud;
  vec3 col = sampleImg(pCol);

  // ── 3. Interactive concentric water ripples on river, waterfall, and rapids ──
  vec2 ripOff = vec2(0.0);
  float ripSpec = 0.0;
  for (int i = 0; i < 6; i++) {
    vec4 rp = uRip[i];
    if (rp.w <= 0.001) continue;
    float age = uTime - rp.z;
    if (age < 0.0 || age > 2.8) continue;
    vec2 dv = (baseP - rp.xy) * vec2(1.0, 0.56);
    float d = length(dv);
    float radius = age * 0.11;
    float env = exp(-pow(d - radius, 2.0) * 700.0) * exp(-age * 1.15) * rp.w;
    float wave = sin((d - radius) * 145.0) * env;
    ripOff += normalize(dv + vec2(0.0001)) * wave * 0.0065;
    ripSpec += max(0.0, wave) * 0.28;
  }

  // ── 4. Flowing water (upper river, vertical waterfall, diagonal rapids, hillside cascade) ──
  if (mRiver > 0.01) {
    vec3 rv = flowSample(baseP + ripOff, vec2(0.08, 1.0), 0.16, 18.0, 0.011);
    float glint = pow(max(0.0, vnoise(baseP * vec2(44.0, 26.0) + vec2(uTime * 0.9, -uTime * 1.8))), 6.0);
    rv += vec3(0.14, 0.18, 0.22) * glint * mRiver + vec3(0.28, 0.34, 0.38) * ripSpec;
    col = mix(col, rv, mRiver * 0.92);
  }
  if (mFall > 0.01) {
    vec3 fl = flowSample(baseP + ripOff * 0.4, vec2(0.06, 1.0), 0.85, 28.0, 0.016);
    float streak = vnoise(vec2(baseP.x * 135.0, baseP.y * 16.0 - uTime * 9.5));
    fl += vec3(0.16, 0.20, 0.22) * smoothstep(0.55, 0.92, streak);
    col = mix(col, fl, mFall * 0.95);
  }
  if (mRapids > 0.01) {
    vec2 rDir = normalize(vec2(0.84, 0.54));
    vec3 rp = flowSample(baseP + ripOff * 0.7, rDir, 0.52, 22.0, 0.020);
    float foam = fbm(vec2(dot(baseP, rDir) * 26.0 - uTime * 4.2, dot(baseP, vec2(-rDir.y, rDir.x)) * 34.0));
    float crest = smoothstep(0.56, 0.84, foam);
    float sparkle = pow(max(0.0, vnoise(baseP * 68.0 - rDir * uTime * 6.5)), 7.0);
    rp += vec3(0.14, 0.17, 0.18) * crest + vec3(0.22, 0.25, 0.28) * (sparkle + ripSpec);
    col = mix(col, rp, mRapids * 0.95);
  }
  if (mSlope > 0.01) {
    vec2 sDir = normalize(vec2(-0.78, 0.62));
    vec3 sl = flowSample(baseP, sDir, 0.46, 32.0, 0.010);
    float gl = smoothstep(0.52, 0.90, vnoise(baseP * 52.0 - sDir * uTime * 5.0));
    col = mix(col, sl + vec3(0.10) * gl, mSlope * 0.82);
  }

  // Soft sunlit shimmer travelling across swaying wildflowers & tree leaves
  float sunWave = smoothstep(0.35, 0.95, sin(baseP.x * 6.0 - uTime * 1.65 + baseP.y * 2.5) * 0.5 + 0.5);
  col += vec3(0.025, 0.028, 0.010) * sunWave * (mGrass * 0.85 + mTree * 0.65);

  // ── 5. Rising waterfall mist wisps near the plunge pool ──
  float mistReg = blob(baseP, vec2(0.555, 0.742), vec2(0.10, 0.055), 0.75);
  float mistN = fbm(vec2(baseP.x * 16.0 - uTime * 0.35, baseP.y * 12.0 + uTime * 0.48));
  col = mix(col, vec3(0.88, 0.95, 1.0), mistReg * smoothstep(0.38, 0.85, mistN) * 0.22);

  // ── 6. Drifting golden pollen motes / sunlit specks across the valley ──
  float mote = 0.0;
  for (int i = 0; i < 14; i++) {
    float fi = float(i);
    float seed = hash21(vec2(fi * 3.17, fi * 1.91));
    float sp = 0.025 + seed * 0.032;
    vec2 mp = vec2(
      fract(seed * 1.37 + uTime * sp + sin(uTime * 0.6 + fi) * 0.02),
      fract(hash21(vec2(fi * 7.3, 2.1)) - uTime * (0.008 + seed * 0.012) + sin(uTime * 1.2 + fi * 2.0) * 0.015)
    );
    mp.y = mix(0.24, 0.96, mp.y);
    float d = length((baseP - mp) * vec2(1.0, 0.56));
    float blink = 0.5 + 0.5 * sin(uTime * (2.2 + seed * 2.5) + fi * 4.1);
    mote += smoothstep(0.0055 + seed * 0.003, 0.0, d) * blink * 0.55;
  }
  col += vec3(1.0, 0.95, 0.76) * mote;

  gl_FragColor = vec4(col, 1.0);
}
`;

export default function Scenery() {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = wrap.current!, canvas = cv.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
    } catch {
      return;
    }
    const isCoarse = matchMedia("(pointer: coarse)").matches;
    renderer.setPixelRatio(Math.min(devicePixelRatio, isCoarse ? 1.5 : 1.75));
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const ripData = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -10, 0));
    let ripIdx = 0;
    const dropRipple = (x: number, y: number, strength: number, t: number) => {
      ripData[ripIdx].set(x, y, t, strength);
      ripIdx = (ripIdx + 1) % ripData.length;
    };

    const uniforms = {
      uTex: { value: null as THREE.Texture | null },
      uRes: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.6) },
      uVel: { value: new THREE.Vector2(0, 0) },
      uHover: { value: 0 },
      uPar: { value: new THREE.Vector2(0, 0) },
      uGust: { value: 0 },
      uGustPos: { value: new THREE.Vector2(0.5, 0.6) },
      uRip: { value: ripData },
    };

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, depthTest: false, depthWrite: false });
    scene.add(new THREE.Mesh(geo, mat));

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio, isCoarse ? 1.5 : 1.75));
      renderer.setSize(w, h, false);
      uniforms.uRes.value.set(w, h);
    };
    resize();

    let dead = false, raf = 0, running = false, loaded = false, onScreen = true;
    let time = 0, last = performance.now();
    const ptrTarget = new THREE.Vector2(0.5, 0.6);
    const ptrCur = new THREE.Vector2(0.5, 0.6);
    const ptrPrev = new THREE.Vector2(0.5, 0.6);
    const parTarget = new THREE.Vector2(0, 0);
    let hoverTarget = 0, hoverCur = 0, lastRipAt = 0, gust = 0;

    // Convert viewport pointer to image UV matching the shader's toImg()
    const toImgUv = (clientX: number, clientY: number) => {
      const r = el.getBoundingClientRect();
      const vx = (clientX - r.left) / Math.max(1, r.width);
      const vy = (clientY - r.top) / Math.max(1, r.height);
      const viewAspect = r.width / Math.max(1, r.height);
      let x = vx - 0.5, y = vy - 0.5;
      if (viewAspect > IMG_ASPECT) y *= IMG_ASPECT / viewAspect;
      else x *= viewAspect / IMG_ASPECT;
      return { x: x * 0.962 + 0.5, y: y * 0.962 + 0.5, vx, vy };
    };

    const tick = (now: number) => {
      raf = 0;
      if (dead || !onScreen || !loaded) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 1 / 60);
      last = now;
      time += dt;

      // Smooth pointer tracking + velocity for organic grass parting
      ptrPrev.copy(ptrCur);
      ptrCur.lerp(ptrTarget, Math.min(1, dt * 10));
      uniforms.uVel.value.set((ptrCur.x - ptrPrev.x) / dt, (ptrCur.y - ptrPrev.y) / dt);
      uniforms.uMouse.value.copy(ptrCur);

      hoverCur += (hoverTarget - hoverCur) * Math.min(1, dt * 6);
      uniforms.uHover.value = hoverCur;
      uniforms.uPar.value.lerp(parTarget, Math.min(1, dt * 4.5));

      gust = Math.max(0, gust - dt * 0.82);
      uniforms.uGust.value = gust;
      uniforms.uTime.value = time;

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!running && loaded && onScreen && !dead) { running = true; last = performance.now(); raf = requestAnimationFrame(tick); } };
    const stop = () => { running = false; if (raf) { cancelAnimationFrame(raf); raf = 0; } };

    const loader = new THREE.TextureLoader();
    const tex = loader.load(IMG_SRC, () => {
      if (dead) { tex.dispose(); return; }
      tex.colorSpace = THREE.NoColorSpace;
      tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      uniforms.uTex.value = tex;
      loaded = true;
      renderer.render(scene, camera);
      setLive(true);
      start();
    });

    const onMove = (e: PointerEvent) => {
      const p = toImgUv(e.clientX, e.clientY);
      ptrTarget.set(p.x, p.y);
      parTarget.set((p.vx - 0.5) * -1.0, (p.vy - 0.5) * -1.0);
      hoverTarget = 1;
      // Drop gentle water ripples while gliding across the river/waterfall/rapids
      if (time - lastRipAt > 0.28 && p.x > 0.39 && p.y > 0.44) {
        dropRipple(p.x, p.y, 0.55, time);
        lastRipAt = time;
      }
    };
    const onLeave = () => { hoverTarget = 0; parTarget.set(0, 0); };
    const onDown = (e: PointerEvent) => {
      const p = toImgUv(e.clientX, e.clientY);
      ptrTarget.set(p.x, p.y);
      ptrCur.set(p.x, p.y);
      hoverTarget = 1;
      gust = 1;
      uniforms.uGustPos.value.set(p.x, p.y);
      dropRipple(p.x, p.y, 1.0, time);
    };
    const onUp = (e: PointerEvent) => { if (e.pointerType !== "mouse") hoverTarget = 0; };

    const host = el.closest<HTMLElement>(".sc-open-sky") ?? el;
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerdown", onDown, { passive: true });
    host.addEventListener("pointerup", onUp, { passive: true });
    host.addEventListener("pointercancel", onUp, { passive: true });

    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) start(); else stop(); });
    io.observe(el);
    const onLost = (e: Event) => { e.preventDefault(); stop(); setLive(false); };
    canvas.addEventListener("webglcontextlost", onLost);

    return () => {
      dead = true;
      stop();
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
      host.removeEventListener("pointerup", onUp);
      host.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("webglcontextlost", onLost);
      tex.dispose();
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, []);

  return (
    <div ref={wrap} style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: "#2380cf" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={IMG_SRC}
        alt=""
        draggable={false}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: live ? 0 : 1, transition: "opacity .35s ease", pointerEvents: "none" }}
      />
      <canvas
        ref={cv}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", pointerEvents: "none" }}
      />
    </div>
  );
}
