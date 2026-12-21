"use client";

/* Procedural real-time 3D Alpine Valley built in Three.js + WebGL (like Meadow on /services).
   Composition, silhouettes, lighting, and Ghibli-inspired palette closely match the uploaded valley artwork:
   - vivid cerulean sky dome with layered billowing cumulus clouds drifting across the valley
   - flanking alpine peaks (snow-streaked slate peak on left, sunlit granite & green slope with stream on right)
   - winding calm cerulean river dropping over a waterfall curtain into rushing diagonal whitewater rapids
   - painterly multi-lobed 3D trees, bushes, distant pines, and mossy riverbank boulders
   - thousands of real 3D curved grass blades & 5-petal wildflowers (orange, red, yellow, white, blue lupines)
     swaying in rolling wind gusts and physically parting under the mouse/touch cursor
   - interactive expanding water ripples, click/tap wind gust + pollen burst, waterfall mist, soaring birds,
     and smooth 3D camera parallax. */
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  FALL_Z,
  LOWER_Y,
  UPPER_Y,
  fbm,
  landMargin,
  lerp,
  mulberry32,
  smoothstep,
  terrainHeight,
  waterCenterX,
  waterHalfWidth,
  waterSurfaceY,
} from "./valleyMath";

const FALLBACK_IMG = "/scenery/valley.webp";

// Shared GLSL noise helpers
const GLSL_NOISE = `
float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 41.3);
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
  for (int i = 0; i < 4; i++) {
    s += a * vnoise(p);
    p *= 2.05;
    a *= 0.5;
  }
  return s;
}
`;

export default function Scenery() {
  const wrap = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = wrap.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarse = matchMedia("(pointer: coarse)").matches;

    // Create the canvas inside useEffect so React Strict Mode remounts always get a fresh WebGL context
    // instead of reusing one already killed by forceContextLoss().
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;";
    el.appendChild(canvas);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: !isCoarse, alpha: false, powerPreference: "high-performance" });
    } catch (err) {
      console.warn("Scenery WebGL unavailable:", err);
      canvas.remove();
      return;
    }
    const maxDpr = isCoarse ? 1.25 : 1.75;
    renderer.setPixelRatio(Math.min(devicePixelRatio, maxDpr));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xbfe4fa, 0.0085);

    const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.25, 220);
    const camBase = new THREE.Vector3(0.0, 4.35, 11.8);
    const camLook = new THREE.Vector3(0.25, 1.35, -10.5);
    camera.position.copy(camBase);
    camera.lookAt(camLook);

    const disposables: Array<{ dispose(): void }> = [];
    const track = <T extends { dispose(): void }>(x: T): T => { disposables.push(x); return x; };

    // Shared animation & interaction uniforms
    const uTime = { value: 0 };
    const uPtr = { value: new THREE.Vector3(0, -10, 0) };     // raycasted world hit on meadow/water
    const uPtrVel = { value: new THREE.Vector2(0, 0) };
    const uPtrOn = { value: 0 };
    const uGust = { value: 0 };
    const uGustPos = { value: new THREE.Vector3(0, 0, 2) };
    const ripVecs = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -10, 0));
    const uRip = { value: ripVecs };
    let ripIdx = 0;
    const dropRipple = (x: number, z: number, strength: number, t: number) => {
      ripVecs[ripIdx].set(x, z, t, strength);
      ripIdx = (ripIdx + 1) % ripVecs.length;
    };

    const sunDir = new THREE.Vector3(-0.48, 0.72, 0.50).normalize();
    const uSun = { value: sunDir };

    // ── 1. Sky Dome with vivid Ghibli cerulean gradient & painted billowing cumulus clouds ──
    const skyGeo = track(new THREE.SphereGeometry(140, 32, 20));
    const skyMat = track(new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { uTime, uSun },
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        precision highp float;
        uniform float uTime;
        uniform vec3 uSun;
        varying vec3 vDir;
        ${GLSL_NOISE}

        float cloudPuff(vec2 p, vec2 c, vec2 r, float t) {
          vec2 q = (p - c) / r;
          float n = fbm(q * 3.1 + vec2(t * 0.03, 1.7)) * 0.62 + fbm(q * 6.8 - vec2(0.0, t * 0.015)) * 0.28;
          float d = length(q) - (n - 0.25) * 0.52;
          return 1.0 - smoothstep(0.56, 0.72, d);
        }

        void main() {
          vec3 d = normalize(vDir);
          float h = clamp(d.y, 0.0, 1.0);
          // Rich saturated cerulean blue gradient matching the artwork
          vec3 col = mix(vec3(0.68, 0.89, 0.99), vec3(0.14, 0.58, 0.92), smoothstep(0.0, 0.22, h));
          col = mix(col, vec3(0.01, 0.36, 0.78), smoothstep(0.18, 0.62, h));
          // Soft warm sky brightness low behind saddle
          col += vec3(0.10, 0.12, 0.14) * pow(max(0.0, 1.0 - abs(d.y - 0.06) * 4.5), 2.0) * smoothstep(-0.2, -0.8, d.z);

          // Project forward hemisphere onto sky plane for exact cloud cluster layout
          if (d.z < -0.05 && d.y > -0.06) {
            vec2 sp = d.xy / (-d.z);
            float drift = uTime * 0.008;
            vec2 spD = vec2(sp.x - drift * 0.5, sp.y);
            // Sculpted Ghibli cumulus clusters matching the artwork positions
            float c1 = cloudPuff(spD, vec2(-0.58, 0.34), vec2(0.28, 0.19), uTime);        // big upper-left mass
            float c2 = cloudPuff(spD, vec2(-0.26, 0.27), vec2(0.17, 0.12), uTime + 3.0);  // mid-left floating puff
            float c3 = cloudPuff(spD, vec2(-0.08, 0.38), vec2(0.18, 0.13), uTime + 7.0);  // top-center puff
            float c4 = cloudPuff(spD, vec2(-0.34, 0.08), vec2(0.16, 0.11), uTime + 11.0); // saddle left
            float c5 = cloudPuff(spD, vec2(0.08, 0.07), vec2(0.15, 0.11), uTime + 14.0);  // saddle right
            float c6 = cloudPuff(spD, vec2(-0.14, 0.11), vec2(0.13, 0.10), uTime + 19.0); // center horizon puff
            float c7 = cloudPuff(spD, vec2(0.28, 0.16), vec2(0.11, 0.08), uTime + 23.0);  // small puff near right tree
            float clouds = clamp(max(max(max(c1, c2), max(c3, c4)), max(max(c5, c6), c7)), 0.0, 1.0);

            // Crisp painterly cloud shading: blazing white tops, cool sky-blue shadowed undersides
            float puffN = fbm(spD * 7.5 + vec2(0.0, 1.3));
            float upShade = smoothstep(-0.02, 0.38, d.y + (puffN - 0.5) * 0.22);
            vec3 cLit = vec3(1.0, 1.0, 0.99);
            vec3 cShd = vec3(0.60, 0.77, 0.92);
            vec3 cCol = mix(cShd, cLit, upShade * 0.85 + 0.15);
            col = mix(col, cCol, clouds * smoothstep(-0.03, 0.03, d.y));
          }
          // Horizon atmospheric mist blend
          col = mix(col, vec3(0.84, 0.94, 0.99), smoothstep(0.06, -0.04, d.y) * 0.55);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }));
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    // ── 2. Valley Floor Terrain (high-res sculpted around the exact river/rapids channel) ──
    const tw = 64, td = 62, segX = 128, segZ = 128;
    const tGeo = track(new THREE.PlaneGeometry(tw, td, segX, segZ));
    tGeo.rotateX(-Math.PI / 2);
    const tPos = tGeo.attributes.position;
    const tExtra = new Float32Array(tPos.count * 2); // x = landMargin, y = shade AO placeholder
    for (let i = 0; i < tPos.count; i++) {
      const x = tPos.getX(i);
      const z = tPos.getZ(i) - 10.0; // spans z = -41 .. +21
      tPos.setZ(i, z);
      const y = terrainHeight(x, z);
      tPos.setY(i, y);
      tExtra[i * 2] = landMargin(x, z);
      tExtra[i * 2 + 1] = 1.0;
    }
    tGeo.setAttribute("aInfo", new THREE.BufferAttribute(tExtra, 2));
    tGeo.computeVertexNormals();

    // Soft tree shadow positions on ground so canopies ground naturally into the valley
    const shadowSpots: THREE.Vector3[] = [
      new THREE.Vector3(-4.2, 0, -14.5), // mid-left hero tree
      new THREE.Vector3(-8.2, 0, -14.0), // left bush cluster
      new THREE.Vector3(4.9, 0, -13.2),  // mid-right tall tree
      new THREE.Vector3(7.4, 0, -8.5),   // right hillside shrubs
      new THREE.Vector3(5.6, 0, -9.2),   // small right tree
    ];

    const tMat = track(new THREE.ShaderMaterial({
      uniforms: { uTime, uSun, uFogCol: { value: new THREE.Color(0xbfe4fa) }, uFogDen: { value: 0.0085 } },
      vertexShader: `
        attribute vec2 aInfo;
        varying vec3 vWPos;
        varying vec3 vNrm;
        varying vec2 vInfo;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWPos = wp.xyz;
          vNrm = normalize(normalMatrix * normal);
          vInfo = aInfo;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        precision highp float;
        uniform float uTime;
        uniform vec3 uSun;
        uniform vec3 uFogCol;
        uniform float uFogDen;
        varying vec3 vWPos;
        varying vec3 vNrm;
        varying vec2 vInfo;
        ${GLSL_NOISE}

        void main() {
          float n = fbm(vWPos.xz * 0.28);
          float fine = vnoise(vWPos.xz * 2.1);
          float ndl = clamp(dot(normalize(vNrm), uSun), 0.0, 1.0);

          // Painterly sunlit lime-yellow-green meadow palette
          vec3 grassSun = vec3(0.60, 0.80, 0.16);
          vec3 grassMid = vec3(0.32, 0.62, 0.14);
          vec3 grassShd = vec3(0.14, 0.34, 0.11);
          vec3 bankWet  = vec3(0.12, 0.22, 0.10);
          vec3 rockCol  = vec3(0.36, 0.39, 0.38);

          float lightMix = clamp(ndl * 0.85 + (n - 0.35) * 0.55 + (fine - 0.5) * 0.14, 0.0, 1.0);
          vec3 col = mix(grassShd, grassMid, smoothstep(0.08, 0.52, lightMix));
          col = mix(col, grassSun, smoothstep(0.48, 0.92, lightMix));

          // Moving cloud-shadow / sunlight dappling sweep across the valley
          float wave = sin(vWPos.x * 0.18 - uTime * 0.45 + vWPos.z * 0.11 + n * 2.0) * 0.5 + 0.5;
          col *= 0.94 + 0.12 * smoothstep(0.25, 0.85, wave);

          // Damp dark rocky edge along river channel
          float shore = smoothstep(-0.35, 0.95, vInfo.x);
          col = mix(bankWet, col, shore);

          // Slight rocky exposure on steep slopes near waterfall & high edges
          float steep = 1.0 - smoothstep(0.55, 0.82, vNrm.y);
          col = mix(col, rockCol * (0.75 + 0.45 * ndl), steep * 0.68);

          // Ground contact shadows under trees
          float sh = 1.0;
          ${shadowSpots.map((s) => `sh *= 1.0 - 0.36 * exp(-dot(vWPos.xz - vec2(${s.x.toFixed(2)}, ${s.z.toFixed(2)}), vWPos.xz - vec2(${s.x.toFixed(2)}, ${s.z.toFixed(2)})) / 6.5);`).join("\n          ")}
          col *= sh;

          // Subtle orange-yellow wildflower scatter tint in the distant left meadow so ground reads warm & lush
          float fgLeft = smoothstep(2.0, -7.5, vWPos.x) * smoothstep(-6.0, 8.5, vWPos.z);
          float flPatch = smoothstep(0.52, 0.78, fbm(vWPos.xz * 1.15 + 2.3));
          col = mix(col, vec3(0.76, 0.30, 0.12), fgLeft * flPatch * 0.38);

          // Exponential atmospheric depth haze
          float dist = length(vWPos - cameraPosition);
          float fogF = 1.0 - exp(-pow(dist * uFogDen, 2.0));
          col = mix(col, uFogCol, clamp(fogF, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }));
    scene.add(new THREE.Mesh(tGeo, tMat));

    // ── 3. Flanking Alpine Mountains (left snow-streaked slate peak + right lush granite cliff w/ stream) ──
    const buildMountain = (side: -1 | 1) => {
      const mGeo = track(new THREE.PlaneGeometry(36, 42, 64, 64));
      mGeo.rotateX(-Math.PI / 2);
      const mp = mGeo.attributes.position;
      for (let i = 0; i < mp.count; i++) {
        const lx = mp.getX(i); // -18..+18
        const lz = mp.getZ(i); // -21..+21
        const worldX = side < 0 ? lx - 19.5 : lx + 21.0;
        const worldZ = side < 0 ? lz - 24.5 : lz - 17.5;
        // Steep alpine ridge silhouette with faceted crags instead of a smooth ramp
        const inward = side < 0 ? Math.max(0, -worldX - 5.8) : Math.max(0, worldX - 5.8);
        const ridge = Math.pow(inward / 18.0, 1.08);
        const crag = fbm(worldX * 0.13 + (side < 0 ? 1.4 : 5.7), worldZ * 0.12 - 2.3, 4);
        const crag2 = fbm(worldX * 0.34 - 1.1, worldZ * 0.31 + 3.4, 3);
        const sharp = Math.abs(fbm(worldX * 0.21, worldZ * 0.19, 3) - 0.5) * 2.0;
        let h = terrainHeight(worldX, worldZ) - 0.5;
        if (side < 0) {
          // Steep alpine slate peak on top-left with dramatic ridge profile
          const peakZ = smoothstep(-3, -24, worldZ);
          h += ridge * (17.0 + 17.0 * crag + 4.5 * crag2) * (0.45 + 0.65 * peakZ) - sharp * 3.8 * ridge;
        } else {
          // Towering right mountain with craggy rock ledges and lush lower flank
          const slopeZ = smoothstep(10, -16, worldZ);
          h += ridge * (16.5 + 15.0 * crag + 4.0 * crag2) * (0.56 + 0.54 * slopeZ) - sharp * 2.4 * ridge;
        }
        mp.setXYZ(i, worldX, h, worldZ);
      }
      mGeo.computeVertexNormals();
      const mMat = track(new THREE.ShaderMaterial({
        uniforms: { uTime, uSun, uSide: { value: side }, uFogCol: { value: new THREE.Color(0xbfe4fa) } },
        vertexShader: `
          varying vec3 vWPos;
          varying vec3 vNrm;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWPos = wp.xyz;
            vNrm = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          precision highp float;
          uniform float uTime;
          uniform vec3 uSun;
          uniform float uSide;
          uniform vec3 uFogCol;
          varying vec3 vWPos;
          varying vec3 vNrm;
          ${GLSL_NOISE}

          void main() {
            vec3 nrm = normalize(vNrm);
            float ndl = clamp(dot(nrm, uSun), 0.0, 1.0);
            float n = fbm(vWPos.xy * 0.24 + vWPos.z * 0.11);
            float strata = vnoise(vec2(vWPos.y * 0.85 + vWPos.x * 0.35, vWPos.z * 0.28));

            vec3 col;
            if (uSide < 0.0) {
              // Left alpine peak: textured cool blue-slate rock + crisp diagonal white snow chutes in gullies
              float f1 = fbm(vWPos.xy * 0.55 + vWPos.z * 0.22);
              vec3 slateDk = vec3(0.16, 0.25, 0.35);
              vec3 slateLt = vec3(0.38, 0.51, 0.63);
              col = mix(slateDk, slateLt, clamp(ndl * 0.85 + n * 0.35 + (f1 - 0.5) * 0.42, 0.0, 1.0));
              // Snow patches sitting clearly on upper gullies of the left peak
              float snowLine = smoothstep(3.8, 10.5, vWPos.y + (n - 0.5) * 4.5);
              float snowMask = snowLine * smoothstep(0.36, 0.66, vnoise(vec2(vWPos.x * 0.30 + vWPos.y * 0.45, vWPos.z * 0.22)));
              col = mix(col, vec3(0.92, 0.96, 1.0) * (0.80 + 0.20 * ndl), snowMask * 0.88);
              // Mossy green lower shoulder blending cleanly into meadow
              float moss = 1.0 - smoothstep(2.5, 7.5, vWPos.y + n * 2.2);
              col = mix(col, vec3(0.22, 0.44, 0.14) * (0.65 + 0.45 * ndl), moss * 0.78);
            } else {
              // Right cliff: warm sunlit grey-taupe granite above + natural olive-lime grassy slope below
              float cragN = fbm(vWPos.xy * 0.95 + vWPos.z * 0.55);
              float fineN = fbm(vWPos.xz * 1.65 + vWPos.y * 0.75);
              vec3 rockDk = vec3(0.22, 0.25, 0.24);
              vec3 rockLt = vec3(0.54, 0.55, 0.49);
              vec3 rock = mix(rockDk, rockLt, clamp(ndl * 0.72 + strata * 0.35 + (cragN - 0.5) * 0.52, 0.0, 1.0));
              vec3 grass = mix(vec3(0.20, 0.44, 0.11), vec3(0.50, 0.71, 0.17), clamp(ndl * 0.78 + n * 0.30 + (fineN - 0.5) * 0.38, 0.0, 1.0));
              float grassBand = smoothstep(0.46, 0.68, nrm.y + (1.0 - smoothstep(4.5, 16.5, vWPos.y)) * 0.30 + (cragN - 0.5) * 0.28);
              col = mix(rock, grass, grassBand);

              // Visible diagonal mountain stream cascading down the right slope
              float streamDist = abs((vWPos.x - 14.5) - (vWPos.y - 7.5) * 0.88 + (vWPos.z + 13.5) * 0.16);
              float streamMask = (1.0 - smoothstep(0.32, 0.95, streamDist)) * smoothstep(2.6, 4.8, vWPos.y) * (1.0 - smoothstep(14.5, 18.5, vWPos.y));
              float shimmer = 0.82 + 0.18 * sin(vWPos.y * 5.2 + uTime * 7.8 + vnoise(vWPos.xy * 2.5) * 4.0);
              col = mix(col, vec3(0.92, 0.98, 1.0) * shimmer, streamMask * 0.88);
            }

            float dist = length(vWPos - cameraPosition);
            float fogF = 1.0 - exp(-pow(dist * 0.0085, 2.0));
            col = mix(col, uFogCol, clamp(fogF * 0.85, 0.0, 1.0));
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }));
      scene.add(new THREE.Mesh(mGeo, mMat));
    };
    buildMountain(-1);
    buildMountain(1);

    // ── 4. Real-Time 3-Part Water (Upper Calm River + Waterfall Curtain + Diagonal Rapids) ──
    const buildWaterRibbon = (zStart: number, zEnd: number, segs: number, mode: 0 | 1 | 2) => {
      const pos: number[] = [];
      const uvs: number[] = [];
      const idx: number[] = [];
      for (let i = 0; i <= segs; i++) {
        const v = i / segs;
        const z = lerp(zStart, zEnd, v);
        const cx = waterCenterX(z);
        const hw = waterHalfWidth(z) * (mode === 1 ? 0.96 : 1.18);
        const y = waterSurfaceY(z) + (mode === 1 ? 0.02 : 0.0);
        pos.push(cx - hw, y, z, cx + hw, y, z);
        uvs.push(0, v, 1, v);
        if (i < segs) {
          const k = i * 2;
          idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
        }
      }
      const g = track(new THREE.BufferGeometry());
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      g.setIndex(idx);
      g.computeVertexNormals();

      const m = track(new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: mode !== 1,
        uniforms: { uTime, uMode: { value: mode }, uRip, uFogCol: { value: new THREE.Color(0xbfe4fa) } },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vWPos;
          void main() {
            vUv = uv;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          precision highp float;
          uniform float uTime;
          uniform float uMode;
          uniform vec4 uRip[6];
          uniform vec3 uFogCol;
          varying vec2 vUv;
          varying vec3 vWPos;
          ${GLSL_NOISE}

          void main() {
            float edge = abs(vUv.x - 0.5) * 2.0;
            // Interactive concentric ripples
            float ripWave = 0.0;
            for (int i = 0; i < 6; i++) {
              vec4 rp = uRip[i];
              if (rp.w <= 0.001) continue;
              float age = uTime - rp.z;
              if (age < 0.0 || age > 3.2) continue;
              float d = length(vWPos.xz - rp.xy);
              float rad = age * 2.3;
              float env = exp(-pow(d - rad, 2.0) * 1.45) * exp(-age * 1.05) * rp.w;
              ripWave += sin((d - rad) * 11.5) * env;
            }

            vec3 col;
            float alpha = 1.0;

            if (uMode < 0.5) {
              // Upper calm winding cerulean river: vivid sky mirror + gentle downstream ripples + bank shade
              vec2 fp = vec2(vUv.x * 3.8 + ripWave * 0.25, vUv.y * 12.0 - uTime * 0.65);
              float n1 = fbm(fp);
              float n2 = fbm(fp * 1.7 + vec2(3.1, -uTime * 0.35));
              vec3 skyDeep = vec3(0.08, 0.48, 0.86);
              vec3 skyGlow = vec3(0.32, 0.74, 0.98);
              vec3 bankRef = vec3(0.10, 0.34, 0.38);
              col = mix(skyDeep, skyGlow, clamp(n1 * 0.85 + 0.15, 0.0, 1.0));
              col = mix(col, bankRef, smoothstep(0.62, 0.98, edge) * 0.72);
              // Bright sky glint streaks & ripple crests
              float glint = pow(max(0.0, n2), 4.0) * 0.42;
              col += vec3(0.85, 0.95, 1.0) * (glint + max(0.0, ripWave) * 0.38);
              // Soft foamy lip right at waterfall edge + gentle organic shoreline fade
              col = mix(col, vec3(0.92, 0.98, 1.0), smoothstep(0.92, 1.0, vUv.y) * 0.65);
              alpha = 1.0 - smoothstep(0.84, 1.0, edge + (n1 - 0.5) * 0.14);
            } else if (uMode < 1.5) {
              // Waterfall curtain: deep teal-blue translucent veil streaked with falling white foam
              float streak = vnoise(vec2(vUv.x * 26.0, vUv.y * 3.5 - uTime * 3.6));
              float fine = vnoise(vec2(vUv.x * 58.0 + 2.3, vUv.y * 6.0 - uTime * 5.2));
              vec3 teal = vec3(0.14, 0.44, 0.56);
              vec3 foam = vec3(0.92, 0.98, 1.0);
              float fm = smoothstep(0.36, 0.78, streak * 0.65 + fine * 0.45);
              col = mix(teal, foam, fm * 0.88 + smoothstep(0.72, 1.0, vUv.y) * 0.55);
              col = mix(col, vec3(0.97, 0.995, 1.0), smoothstep(0.0, 0.24, vUv.y) * 0.65);
              alpha = (1.0 - smoothstep(0.80, 1.0, edge)) * 0.94;
            } else {
              // Diagonal whitewater rapids rushing briskly toward bottom-right
              vec2 rp1 = vec2(vUv.x * 5.5 + ripWave * 0.22, vUv.y * 10.5 - uTime * 2.15);
              vec2 rp2 = vec2(vUv.x * 9.5 + 1.8, vUv.y * 16.0 - uTime * 3.05);
              float f1 = fbm(rp1);
              float f2 = fbm(rp2);
              vec3 aqua = vec3(0.28, 0.70, 0.88);
              vec3 shallow = vec3(0.56, 0.86, 0.95);
              vec3 whiteFoam = vec3(0.96, 0.99, 1.0);
              float turb = f1 * 0.58 + f2 * 0.52;
              col = mix(aqua, shallow, smoothstep(0.26, 0.62, turb));
              float foamRibbon = smoothstep(0.54, 0.80, turb + smoothstep(0.72, 1.0, edge) * 0.16 + (1.0 - smoothstep(0.0, 0.20, vUv.y)) * (0.20 + 0.38 * f1));
              col = mix(col, whiteFoam, foamRibbon);
              // Sparkling spray glints
              float spk = pow(max(0.0, vnoise(rp2 * 2.4)), 6.0);
              col += vec3(0.32, 0.36, 0.38) * (spk + max(0.0, ripWave) * 0.32);
              alpha = 1.0 - smoothstep(0.80, 1.0, edge + (f1 - 0.5) * 0.16);
            }

            float dist = length(vWPos - cameraPosition);
            float fogF = 1.0 - exp(-pow(dist * 0.0085, 2.0));
            col = mix(col, uFogCol, clamp(fogF, 0.0, 1.0));
            gl_FragColor = vec4(col, alpha);
          }
        `,
      }));
      scene.add(new THREE.Mesh(g, m));
    };
    buildWaterRibbon(-29.0, FALL_Z + 0.16, 56, 0);          // calm upper river curving over the lip
    buildWaterRibbon(FALL_Z - 0.04, FALL_Z + 1.32, 18, 1);  // falling waterfall curtain
    buildWaterRibbon(FALL_Z + 1.00, 12.2, 48, 2);           // diagonal rushing rapids

    // ── 5. Sculpted Smooth Painterly 3D Boulders (river anchors matching exact artwork positions) ──
    const rockBaseGeo = track(new THREE.SphereGeometry(1, 22, 16));
    {
      const rp = rockBaseGeo.attributes.position;
      for (let i = 0; i < rp.count; i++) {
        const vx = rp.getX(i), vy = rp.getY(i), vz = rp.getZ(i);
        const n = fbm(vx * 1.4 + vy * 0.9, vz * 1.4 - vx * 0.7, 3);
        const s = 0.78 + n * 0.36;
        rp.setXYZ(i, vx * s * 1.18, vy * s * 0.76, vz * s * 1.04);
      }
      rockBaseGeo.computeVertexNormals();
    }
    const rockMat = track(new THREE.ShaderMaterial({
      uniforms: { uSun, uFogCol: { value: new THREE.Color(0xbfe4fa) } },
      vertexShader: `
        varying vec3 vNrm;
        varying vec3 vWPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWPos = wp.xyz;
          vNrm = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        precision highp float;
        uniform vec3 uSun;
        uniform vec3 uFogCol;
        varying vec3 vNrm;
        varying vec3 vWPos;
        ${GLSL_NOISE}
        void main() {
          float ndl = clamp(dot(normalize(vNrm), uSun), 0.0, 1.0);
          float n = fbm(vWPos.xy * 1.8 + vWPos.z * 1.2);
          vec3 dark = vec3(0.24, 0.21, 0.20);
          vec3 warm = vec3(0.64, 0.56, 0.46);
          vec3 col = mix(dark, warm, clamp(ndl * 0.85 + n * 0.35, 0.0, 1.0));
          // Hint of cool moss near underside
          col = mix(col, vec3(0.20, 0.30, 0.16), smoothstep(0.1, -0.5, vNrm.y) * 0.55);
          float dist = length(vWPos - cameraPosition);
          col = mix(col, uFogCol, clamp(1.0 - exp(-pow(dist * 0.0085, 2.0)), 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }));

    const placeRock = (x: number, z: number, sx: number, sy: number, sz: number, ry: number, sink = 0.28) => {
      const m = new THREE.Mesh(rockBaseGeo, rockMat);
      m.position.set(x, terrainHeight(x, z) + sy * (0.5 - sink), z);
      m.scale.set(sx, sy, sz);
      m.rotation.set(0.08 * Math.sin(ry), ry, 0.05 * Math.cos(ry));
      scene.add(m);
    };
    // Exact landmark boulders grounded firmly into the banks (removed giant overhanging upper-left rock)
    placeRock(1.85, -7.2, 0.72, 0.44, 0.62, 1.1, 0.44);  // right bank calm pool rock 1
    placeRock(2.25, -5.4, 0.90, 0.50, 0.72, 2.4, 0.48);  // right bank calm pool rock 2
    placeRock(-0.98, 0.18, 0.96, 0.68, 0.86, 0.9, 0.46); // left rock framing waterfall lip
    placeRock(2.05, 0.22, 0.82, 0.54, 0.74, 2.1, 0.48);  // right rock framing waterfall lip
    placeRock(6.55, 4.9, 1.05, 0.68, 0.85, 1.7, 0.44);   // foreground right rapids cluster
    placeRock(7.45, 5.5, 1.25, 0.78, 0.95, 0.5, 0.44);
    placeRock(8.2, 6.2, 0.95, 0.62, 0.85, 2.9, 0.46);
    placeRock(9.6, -0.5, 0.88, 0.85, 0.78, 1.2, 0.48);   // brown boulder on right grassy slope

    // ── 6. Painterly Multi-Lobed 3D Trees, Bushes & Distant Horizon Pines ──
    const trunkMat = track(new THREE.MeshBasicMaterial({ color: 0x3b2d21 }));
    const puffGeo = track(new THREE.SphereGeometry(1, 20, 16));
    {
      const pp = puffGeo.attributes.position;
      for (let i = 0; i < pp.count; i++) {
        const vx = pp.getX(i), vy = pp.getY(i), vz = pp.getZ(i);
        const n = fbm(vx * 2.4 + vy * 1.8, vz * 2.4 - vx * 1.4, 3);
        const s = 0.82 + n * 0.34;
        pp.setXYZ(i, vx * s, vy * s * 0.86, vz * s);
      }
      puffGeo.computeVertexNormals();
    }
    const canopyMat = track(new THREE.ShaderMaterial({
      uniforms: { uTime, uSun, uFogCol: { value: new THREE.Color(0xbfe4fa) } },
      vertexShader: `
        uniform float uTime;
        varying vec3 vNrm;
        varying vec3 vWPos;
        void main() {
          vec3 p = position;
          vec4 wp = modelMatrix * vec4(p, 1.0);
          float sway = sin(uTime * 1.35 + wp.x * 0.45 + wp.z * 0.35) * 0.09 + sin(uTime * 2.2 + wp.y * 0.8) * 0.03;
          p.x += sway * smoothstep(-0.6, 0.8, p.y);
          wp = modelMatrix * vec4(p, 1.0);
          vWPos = wp.xyz;
          vNrm = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        precision highp float;
        uniform vec3 uSun;
        uniform vec3 uFogCol;
        varying vec3 vNrm;
        varying vec3 vWPos;
        ${GLSL_NOISE}
        void main() {
          vec3 nrm = normalize(vNrm);
          float ndl = clamp(dot(nrm, uSun) * 0.8 + 0.2, 0.0, 1.0);
          float leaf = fbm(vWPos.xy * 1.65 + vWPos.z * 1.1);
          float shade = clamp(ndl * 0.72 + nrm.y * 0.28 + (leaf - 0.5) * 0.42, 0.0, 1.0);
          vec3 dk = vec3(0.11, 0.26, 0.09);
          vec3 mid = vec3(0.32, 0.56, 0.13);
          vec3 hi = vec3(0.68, 0.82, 0.20);
          vec3 col = mix(dk, mid, smoothstep(0.12, 0.56, shade));
          col = mix(col, hi, smoothstep(0.54, 0.90, shade));
          float dist = length(vWPos - cameraPosition);
          col = mix(col, uFogCol, clamp(1.0 - exp(-pow(dist * 0.0085, 2.0)), 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }));

    const rng = mulberry32(4207);
    const addTree = (x: number, z: number, height: number, spread: number, hasTrunk: boolean) => {
      const g = new THREE.Group();
      const gy = terrainHeight(x, z);
      g.position.set(x, hasTrunk ? gy - 0.15 : gy - 0.55, z);
      if (hasTrunk) {
        const tg = track(new THREE.CylinderGeometry(spread * 0.11, spread * 0.17, height * 0.62, 6));
        const tm = new THREE.Mesh(tg, trunkMat);
        tm.position.y = height * 0.3;
        g.add(tm);
      }
      const lobes = hasTrunk ? 7 : 6;
      for (let i = 0; i < lobes; i++) {
        const a = (i / lobes) * Math.PI * 2 + rng() * 0.5;
        const r = i === 0 ? 0 : spread * (hasTrunk ? 0.38 + rng() * 0.24 : 0.28 + rng() * 0.22);
        const ly = hasTrunk ? height * (0.58 + (i === 0 ? 0.24 : rng() * 0.20)) : height * (0.34 + rng() * 0.22);
        const ls = spread * (i === 0 ? 0.84 : 0.50 + rng() * 0.22);
        const m = new THREE.Mesh(puffGeo, canopyMat);
        m.position.set(Math.cos(a) * r, ly, Math.sin(a) * r);
        m.scale.set(ls * (0.95 + rng() * 0.22), ls * (0.78 + rng() * 0.20), ls * (0.92 + rng() * 0.18));
        g.add(m);
      }
      scene.add(g);
    };

    // Exact hero tree & bush silhouettes from the artwork (seated flush into hills)
    addTree(4.9, -13.2, 4.9, 1.85, true);    // iconic tall right-center tree
    addTree(-4.2, -14.5, 4.3, 1.75, true);   // hero left-center tree
    addTree(-5.7, -14.0, 2.0, 1.45, false);  // cozy shrub bank tucked right beside left hero tree
    addTree(7.4, -8.5, 2.2, 1.65, false);    // right grassy slope puff bushes
    addTree(5.6, -9.2, 2.3, 1.15, true);     // smaller companion tree right side
    addTree(9.1, -9.6, 2.0, 1.25, false);

    // Distant multi-tiered painterly conifers along the valley saddle horizon
    const pineTierGeo = track(new THREE.ConeGeometry(0.72, 1.05, 8));
    const pineCoords: [number, number, number][] = [
      [-12.2, -23.5, 1.15], [-10.5, -24.5, 0.95], [-1.8, -26.5, 0.85], [0.2, -27.2, 0.95],
      [1.9, -26.0, 1.05], [3.5, -25.2, 0.9], [10.4, -16.8, 1.10], [11.8, -15.2, 0.95],
    ];
    for (const [px, pz, sc] of pineCoords) {
      const pg = new THREE.Group();
      pg.position.set(px, terrainHeight(px, pz) - 0.1, pz);
      pg.scale.setScalar(sc);
      const tMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.15, 0.6, 6)), trunkMat);
      tMesh.position.y = 0.25;
      pg.add(tMesh);
      for (let tier = 0; tier < 3; tier++) {
        const cone = new THREE.Mesh(pineTierGeo, canopyMat);
        const s = 1.0 - tier * 0.24;
        cone.scale.set(s, 0.95, s);
        cone.position.y = 0.82 + tier * 0.56;
        pg.add(cone);
      }
      scene.add(pg);
    }

    // ── 7. Real 3D Curved Grass Blades (Instanced, rolling wind waves + physical cursor parting!) ──
    const grassCount = isCoarse ? 14000 : 28000;
    const bladeGeo = new THREE.InstancedBufferGeometry();
    {
      // 4-segment tapered curved blade
      const segs = 4;
      const verts: number[] = [];
      const bidx: number[] = [];
      const bH: number[] = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const w = (1 - t * t) * 0.025;
        verts.push(-w, t, 0, w, t, 0);
        bH.push(t, t);
        if (i < segs) {
          const k = i * 2;
          bidx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      }
      bladeGeo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
      bladeGeo.setAttribute("aT", new THREE.Float32BufferAttribute(bH, 1));
      bladeGeo.setIndex(bidx);

      const offsets = new Float32Array(grassCount * 3);
      const props = new Float32Array(grassCount * 3); // x = scaleH, y = yaw, z = phase/tint
      let placed = 0, tries = 0;
      while (placed < grassCount && tries < grassCount * 6) {
        tries++;
        // Bias heavily toward the lush foreground left wildflower bank & right bank
        const pickZone = rng();
        let x: number, z: number;
        if (pickZone < 0.62) {
          // Left lush foreground meadow slope
          z = lerp(1.0, 10.6, Math.pow(rng(), 0.72));
          x = lerp(waterCenterX(z) - waterHalfWidth(z) - 0.15, -10.2, Math.pow(rng(), 0.8));
        } else if (pickZone < 0.90) {
          // Right foreground meadow slope
          z = lerp(-3.5, 9.2, Math.pow(rng(), 0.78));
          x = lerp(waterCenterX(z) + waterHalfWidth(z) + 0.15, 11.5, Math.pow(rng(), 0.82));
        } else {
          // Midground riverbank softness
          z = lerp(-15.0, 1.5, rng());
          const side = rng() < 0.5 ? -1 : 1;
          x = waterCenterX(z) + side * (waterHalfWidth(z) + 0.18 + rng() * 5.2);
        }
        if (landMargin(x, z) < 0.08) continue;
        // Keep clear of camera near-plane so no blades clip across the lens
        if (Math.hypot(x - camBase.x, z - camBase.z) < 4.2) continue;
        const y = terrainHeight(x, z);
        offsets[placed * 3] = x;
        offsets[placed * 3 + 1] = y - 0.03;
        offsets[placed * 3 + 2] = z;
        props[placed * 3] = 0.24 + rng() * 0.34;
        props[placed * 3 + 1] = rng() * Math.PI * 2;
        props[placed * 3 + 2] = rng();
        placed++;
      }
      bladeGeo.instanceCount = placed;
      bladeGeo.setAttribute("aOff", new THREE.InstancedBufferAttribute(offsets.subarray(0, placed * 3), 3));
      bladeGeo.setAttribute("aProp", new THREE.InstancedBufferAttribute(props.subarray(0, placed * 3), 3));
      track(bladeGeo);
    }

    const grassMat = track(new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { uTime, uPtr, uPtrVel, uPtrOn, uGust, uGustPos, uFogCol: { value: new THREE.Color(0xbfe4fa) } },
      vertexShader: `
        attribute float aT;
        attribute vec3 aOff;
        attribute vec3 aProp;
        uniform float uTime;
        uniform vec3 uPtr;
        uniform vec2 uPtrVel;
        uniform float uPtrOn;
        uniform float uGust;
        uniform vec3 uGustPos;
        varying float vT;
        varying float vTint;
        varying vec3 vWPos;

        void main() {
          float h = aProp.x;
          float yaw = aProp.y;
          float rnd = aProp.z;
          float bend = aT * aT;

          // Rotate blade around Y
          float cy = cos(yaw), sy = sin(yaw);
          vec3 p = vec3(position.x * cy, position.y * h, position.x * sy);
          // Natural graceful arch
          p.x += cy * bend * h * 0.24;
          p.z += sy * bend * h * 0.24;

          // Sweeping rolling valley wind wave (left → right)
          float wind = sin(aOff.x * 0.65 - uTime * 2.1 + aOff.z * 0.35 + rnd * 1.8)
                     + 0.45 * sin(aOff.x * 1.25 - uTime * 3.4 + rnd * 5.2);
          p.x += wind * 0.14 * bend * h * 1.8;
          p.z += wind * 0.04 * bend * h * 1.8;
          p.y -= abs(wind) * 0.03 * bend * h;

          // Physical cursor parting & springing
          vec2 toB = aOff.xz - uPtr.xz;
          float d = length(toB);
          float push = exp(-d * d * 0.42) * uPtrOn;
          vec2 pDir = normalize(toB + vec2(0.0001));
          p.xz += (pDir * 0.48 + clamp(uPtrVel, -2.5, 2.5) * 0.14) * push * bend * h * 1.6;
          p.y -= push * 0.26 * bend * h;

          // Click/tap radial gust ring
          float gd = length(aOff.xz - uGustPos.xz);
          float gw = exp(-pow(gd - (1.0 - uGust) * 10.0, 2.0) * 0.45) * uGust;
          p.xz += normalize(aOff.xz - uGustPos.xz + vec2(0.0001)) * gw * 0.52 * bend * h * 1.5;

          vec3 wp = aOff + p;
          vT = aT;
          vTint = rnd;
          vWPos = wp;
          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        }
      `,
      fragmentShader: `
        precision highp float;
        uniform vec3 uFogCol;
        varying float vT;
        varying float vTint;
        varying vec3 vWPos;
        void main() {
          vec3 root = mix(vec3(0.09, 0.26, 0.08), vec3(0.14, 0.34, 0.09), vTint);
          vec3 mid  = mix(vec3(0.28, 0.58, 0.12), vec3(0.42, 0.68, 0.14), vTint);
          vec3 tip  = mix(vec3(0.66, 0.84, 0.18), vec3(0.84, 0.90, 0.26), vTint);
          vec3 col = mix(root, mid, smoothstep(0.0, 0.55, vT));
          col = mix(col, tip, smoothstep(0.45, 1.0, vT));
          float dist = length(vWPos - cameraPosition);
          col = mix(col, uFogCol, clamp(1.0 - exp(-pow(dist * 0.0085, 2.0)), 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }));
    scene.add(new THREE.Mesh(bladeGeo, grassMat));

    // ── 8. Real 3D Wildflowers (Instanced 5-petal blooms on foreground slopes!) ──
    const flowerCount = isCoarse ? 1400 : 2800;
    const flowerGeo = new THREE.InstancedBufferGeometry();
    {
      // Soft rounded 5-petal blossom head (3 overlapping facets per petal for plump poppy/daisy shape)
      const verts: number[] = [0, 0.018, 0];
      const isCenter: number[] = [1];
      const indices: number[] = [];
      const petals = 5;
      for (let i = 0; i < petals; i++) {
        const a0 = (i / petals) * Math.PI * 2;
        const a1 = a0 - 0.50;
        const a2 = a0 - 0.22;
        const a3 = a0 + 0.22;
        const a4 = a0 + 0.50;
        const k = 1 + i * 4;
        verts.push(
          Math.cos(a1) * 0.048, 0.018, Math.sin(a1) * 0.048,
          Math.cos(a2) * 0.088, 0.034, Math.sin(a2) * 0.088,
          Math.cos(a3) * 0.088, 0.034, Math.sin(a3) * 0.088,
          Math.cos(a4) * 0.048, 0.018, Math.sin(a4) * 0.048
        );
        isCenter.push(0, 0, 0, 0);
        indices.push(0, k, k + 1, 0, k + 1, k + 2, 0, k + 2, k + 3);
      }
      flowerGeo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
      flowerGeo.setAttribute("aCenter", new THREE.Float32BufferAttribute(isCenter, 1));
      flowerGeo.setIndex(indices);

      const offsets = new Float32Array(flowerCount * 3);
      const colors = new Float32Array(flowerCount * 3);
      const props = new Float32Array(flowerCount * 3); // x = scale, y = tilt, z = phase

      const leftPalette = [
        [0.96, 0.34, 0.13], // vibrant orange-vermilion (dominant!)
        [0.98, 0.46, 0.15], // bright tangerine
        [0.94, 0.20, 0.12], // scarlet poppy red
        [0.99, 0.72, 0.16], // warm golden yellow
        [0.98, 0.96, 0.92], // crisp white daisy
        [0.38, 0.56, 0.84], // cornflower blue (foreground accent)
      ];
      const rightPalette = [
        [0.98, 0.97, 0.94], // white daisy
        [0.62, 0.82, 0.96], // soft sky-blue bloom
        [0.96, 0.48, 0.18], // warm orange accent
        [0.99, 0.80, 0.28], // yellow buttercup
      ];

      let placed = 0, tries = 0;
      while (placed < flowerCount && tries < flowerCount * 7) {
        tries++;
        const isLeft = rng() < 0.76; // dense carpet of orange/red wildflowers on left bank!
        let x: number, z: number;
        if (isLeft) {
          z = lerp(0.5, 10.6, Math.pow(rng(), 0.74));
          x = lerp(waterCenterX(z) - waterHalfWidth(z) - 0.22, -9.2, Math.pow(rng(), 0.76));
        } else {
          z = lerp(-3.0, 9.0, Math.pow(rng(), 0.82));
          x = lerp(waterCenterX(z) + waterHalfWidth(z) + 0.3, 10.6, Math.pow(rng(), 0.82));
        }
        if (landMargin(x, z) < 0.16) continue;
        // Keep clear of camera near-plane so no flowers clip huge across the lens
        if (Math.hypot(x - camBase.x, z - camBase.z) < 4.6) continue;
        const y = terrainHeight(x, z);
        const h = 0.20 + rng() * 0.28;
        offsets[placed * 3] = x;
        offsets[placed * 3 + 1] = y + h;
        offsets[placed * 3 + 2] = z;

        let c: number[];
        if (isLeft) {
          const r = rng();
          // Exact ratio matching the artwork: lush orange/red sea + white/yellow + touch of blue foreground
          c = r < 0.42 ? leftPalette[0]
            : r < 0.62 ? leftPalette[1]
            : r < 0.78 ? leftPalette[2]
            : r < 0.88 ? leftPalette[3]
            : r < 0.95 ? leftPalette[4]
            : leftPalette[5];
        } else {
          const r = rng();
          c = r < 0.50 ? rightPalette[0] : r < 0.75 ? rightPalette[1] : r < 0.90 ? rightPalette[2] : rightPalette[3];
        }
        colors[placed * 3] = c[0];
        colors[placed * 3 + 1] = c[1];
        colors[placed * 3 + 2] = c[2];
        props[placed * 3] = (isLeft ? 0.56 : 0.44) + rng() * 0.46;
        props[placed * 3 + 1] = 0.28 + rng() * 0.38; // tilt slightly toward camera
        props[placed * 3 + 2] = rng();
        placed++;
      }
      flowerGeo.instanceCount = placed;
      flowerGeo.setAttribute("aOff", new THREE.InstancedBufferAttribute(offsets.subarray(0, placed * 3), 3));
      flowerGeo.setAttribute("aCol", new THREE.InstancedBufferAttribute(colors.subarray(0, placed * 3), 3));
      flowerGeo.setAttribute("aProp", new THREE.InstancedBufferAttribute(props.subarray(0, placed * 3), 3));
      track(flowerGeo);
    }

    const flowerMat = track(new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { uTime, uPtr, uPtrVel, uPtrOn, uGust, uGustPos, uFogCol: { value: new THREE.Color(0xbfe4fa) } },
      vertexShader: `
        attribute float aCenter;
        attribute vec3 aOff;
        attribute vec3 aCol;
        attribute vec3 aProp;
        uniform float uTime;
        uniform vec3 uPtr;
        uniform vec2 uPtrVel;
        uniform float uPtrOn;
        uniform float uGust;
        uniform vec3 uGustPos;
        varying vec3 vCol;
        varying float vCenter;
        varying vec3 vWPos;

        void main() {
          float sc = aProp.x;
          float tilt = aProp.y;
          float rnd = aProp.z;
          vec3 p = position * sc;
          // Tilt slightly toward the camera so blossoms catch light & read lushly
          float ct = cos(tilt), st = sin(tilt);
          p = vec3(p.x, p.y * ct - p.z * st, p.y * st + p.z * ct);

          // Exact same rolling valley wind wave as the grass blades!
          float wind = sin(aOff.x * 0.65 - uTime * 2.1 + aOff.z * 0.35 + rnd * 1.8)
                     + 0.45 * sin(aOff.x * 1.25 - uTime * 3.4 + rnd * 5.2);
          vec3 wp = aOff + p;
          wp.x += wind * 0.14;
          wp.z += wind * 0.04;

          // Physical cursor parting
          vec2 toF = aOff.xz - uPtr.xz;
          float d = length(toF);
          float push = exp(-d * d * 0.42) * uPtrOn;
          wp.xz += (normalize(toF + vec2(0.0001)) * 0.45 + clamp(uPtrVel, -2.5, 2.5) * 0.13) * push;
          wp.y -= push * 0.18;

          // Click/tap radial gust ring
          float gd = length(aOff.xz - uGustPos.xz);
          float gw = exp(-pow(gd - (1.0 - uGust) * 10.0, 2.0) * 0.45) * uGust;
          wp.xz += normalize(aOff.xz - uGustPos.xz + vec2(0.0001)) * gw * 0.48;

          vCol = aCol;
          vCenter = aCenter;
          vWPos = wp;
          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        }
      `,
      fragmentShader: `
        precision highp float;
        uniform vec3 uFogCol;
        varying vec3 vCol;
        varying float vCenter;
        varying vec3 vWPos;
        void main() {
          vec3 col = mix(vCol, vec3(0.98, 0.78, 0.14), smoothstep(0.45, 0.95, vCenter));
          float dist = length(vWPos - cameraPosition);
          col = mix(col, uFogCol, clamp(1.0 - exp(-pow(dist * 0.0085, 2.0)), 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }));
    scene.add(new THREE.Mesh(flowerGeo, flowerMat));

    // ── 9. Atmospheric Life: Rising Waterfall Mist, Drifting Pollen/Petals, & Soaring Birds ──
    const mistCanvas = document.createElement("canvas");
    mistCanvas.width = mistCanvas.height = 128;
    {
      const g = mistCanvas.getContext("2d")!;
      const gr = g.createRadialGradient(64, 64, 4, 64, 64, 60);
      gr.addColorStop(0, "rgba(240,250,255,0.55)");
      gr.addColorStop(0.5, "rgba(220,242,255,0.22)");
      gr.addColorStop(1, "rgba(220,242,255,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 128, 128);
    }
    const mistTex = track(new THREE.CanvasTexture(mistCanvas));
    const mistMat = track(new THREE.SpriteMaterial({ map: mistTex, transparent: true, opacity: 0.62, depthWrite: false }));
    const mists: { sp: THREE.Sprite; bx: number; bz: number; ph: number; spSpeed: number }[] = [];
    for (let i = 0; i < 14; i++) {
      const sp = new THREE.Sprite(mistMat);
      const bx = -0.75 + (i / 13) * 3.15 + (rng() - 0.5) * 0.35;
      const bz = FALL_Z + 1.08 + rng() * 0.72;
      sp.scale.set(2.3 + rng() * 1.5, 1.35 + rng() * 0.85, 1);
      scene.add(sp);
      mists.push({ sp, bx, bz, ph: rng() * Math.PI * 2, spSpeed: 0.48 + rng() * 0.35 });
    }

    // Floating sunlit pollen & floating tiny petals
    const moteCount = isCoarse ? 42 : 76;
    const motePos = new Float32Array(moteCount * 3);
    const moteSeed = new Float32Array(moteCount);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (rng() - 0.5) * 18;
      motePos[i * 3 + 1] = 0.6 + rng() * 5.2;
      motePos[i * 3 + 2] = lerp(-12, 9.5, rng());
      moteSeed[i] = rng();
    }
    const moteGeo = track(new THREE.BufferGeometry());
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    moteGeo.setAttribute("aSeed", new THREE.BufferAttribute(moteSeed, 1));
    const moteMat = track(new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime, uDpr: { value: renderer.getPixelRatio() } },
      vertexShader: `
        attribute float aSeed;
        uniform float uTime;
        uniform float uDpr;
        varying float vA;
        void main() {
          vec3 p = position;
          p.x = mod(p.x + uTime * (0.38 + aSeed * 0.35) + 9.0, 18.0) - 9.0;
          p.y += sin(uTime * (0.8 + aSeed * 0.8) + aSeed * 12.0) * 0.32;
          p.z += cos(uTime * 0.6 + aSeed * 9.0) * 0.25;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = clamp((14.0 + aSeed * 14.0) * uDpr / max(1.0, -mv.z), 2.0, 9.0);
          vA = 0.45 + 0.45 * sin(uTime * 2.4 + aSeed * 20.0);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        precision highp float;
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.08, d) * vA;
          gl_FragColor = vec4(1.0, 0.96, 0.78, a * 0.8);
        }
      `,
    }));
    scene.add(new THREE.Points(moteGeo, moteMat));

    // Tiny distant white birds soaring slowly above the valley saddle
    const birdMat = track(new THREE.MeshBasicMaterial({ color: 0xf7fbff, side: THREE.DoubleSide }));
    const birdGeo = track(new THREE.BufferGeometry());
    birdGeo.setAttribute("position", new THREE.Float32BufferAttribute([
      -0.28, 0.08, 0, 0, 0, 0.06, 0, 0, -0.06,
      0.28, 0.08, 0, 0, 0, -0.06, 0, 0, 0.06,
    ], 3));
    const birds: { g: THREE.Mesh; bx: number; by: number; bz: number; ph: number; sp: number }[] = [];
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(birdGeo, birdMat);
      const bx = -1.5 + rng() * 4.5, by = 5.4 + rng() * 2.4, bz = -18 - rng() * 8;
      scene.add(b);
      birds.push({ g: b, bx, by, bz, ph: rng() * Math.PI * 2, sp: 0.35 + rng() * 0.25 });
    }

    // ── 10. Resize, Pointer Raycast, Click/Tap Gust & Water Ripples ──
    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(devicePixelRatio, maxDpr);
      renderer.setPixelRatio(dpr);
      moteMat.uniforms.uDpr.value = dpr;
      camera.aspect = w / h;
      // Gently widen FOV on narrow portrait phones so the waterfall & orange wildflowers stay beautifully framed
      camera.fov = w / h < 1.0 ? Math.min(64, 46 + (1.0 - w / h) * 30) : 46;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();

    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const hitPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.05);
    const hitPt = new THREE.Vector3();
    const ptrTarget = new THREE.Vector3(0, -10, 0);
    const ptrPrev = new THREE.Vector2(0, 0);
    const camTarget = new THREE.Vector2(0, 0);
    const camOff = new THREE.Vector2(0, 0);
    let hoverTarget = 0, hoverCur = 0, gust = 0, lastRipAt = 0;

    const projectPointer = (clientX: number, clientY: number) => {
      const r = el.getBoundingClientRect();
      ndc.set(((clientX - r.left) / Math.max(1, r.width)) * 2 - 1, -((clientY - r.top) / Math.max(1, r.height)) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      hitPlane.constant = -Math.max(LOWER_Y, lerp(LOWER_Y, UPPER_Y, smoothstep(0.4, -0.4, ndc.y)));
      if (ray.ray.intersectPlane(hitPlane, hitPt)) {
        ptrTarget.set(hitPt.x, terrainHeight(hitPt.x, hitPt.z), hitPt.z);
        return true;
      }
      return false;
    };

    let dead = false, raf = 0, running = false, onScreen = true, time = 0, last = performance.now();

    const renderOnce = () => {
      mists.forEach((ms) => {
        const lift = ((time * ms.spSpeed + ms.ph) % 3.2) / 3.2;
        ms.sp.position.set(ms.bx + Math.sin(time * 0.7 + ms.ph) * 0.35, LOWER_Y + 0.14 + lift * 1.05, ms.bz);
        ms.sp.material.opacity = Math.sin(lift * Math.PI) * 0.32;
      });
      birds.forEach((b) => {
        const a = time * b.sp + b.ph;
        b.g.position.set(b.bx + Math.cos(a) * 3.2, b.by + Math.sin(a * 1.4) * 0.45, b.bz + Math.sin(a) * 2.2);
        b.g.rotation.y = -a;
        b.g.scale.y = 0.4 + Math.abs(Math.sin(time * 4.5 + b.ph)) * 1.0;
      });
      renderer.render(scene, camera);
    };

    const tick = (now: number) => {
      raf = 0;
      if (dead || !onScreen) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 1 / 60);
      last = now;
      time += dt;
      uTime.value = time;

      // Smooth damped camera parallax
      camOff.lerp(camTarget, Math.min(1, dt * 3.6));
      camera.position.set(camBase.x + camOff.x * 0.65, camBase.y + camOff.y * 0.28, camBase.z);
      camera.lookAt(camLook.x + camOff.x * 0.2, camLook.y + camOff.y * 0.1, camLook.z);

      // Smooth pointer parting physics
      ptrPrev.set(uPtr.value.x, uPtr.value.z);
      uPtr.value.lerp(ptrTarget, Math.min(1, dt * 11));
      uPtrVel.value.set((uPtr.value.x - ptrPrev.x) / dt, (uPtr.value.z - ptrPrev.y) / dt);
      hoverCur += (hoverTarget - hoverCur) * Math.min(1, dt * 6);
      uPtrOn.value = hoverCur;

      gust = Math.max(0, gust - dt * 0.78);
      uGust.value = gust;

      renderOnce();
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!running && onScreen && !dead && !reduce) { running = true; last = performance.now(); raf = requestAnimationFrame(tick); } };
    const stop = () => { running = false; if (raf) { cancelAnimationFrame(raf); raf = 0; } };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      camTarget.set(((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 1.0, (0.5 - (e.clientY - r.top) / Math.max(1, r.height)) * 1.0);
      if (projectPointer(e.clientX, e.clientY)) {
        hoverTarget = 1;
        if (time - lastRipAt > 0.24 && Math.abs(ptrTarget.x - waterCenterX(ptrTarget.z)) < waterHalfWidth(ptrTarget.z) + 1.2) {
          dropRipple(ptrTarget.x, ptrTarget.z, 0.72, time);
          lastRipAt = time;
        }
      }
    };
    const onLeave = () => { hoverTarget = 0; camTarget.set(0, 0); };
    const onDown = (e: PointerEvent) => {
      if (projectPointer(e.clientX, e.clientY)) {
        uPtr.value.copy(ptrTarget);
        uGustPos.value.copy(ptrTarget);
        hoverTarget = 1;
        gust = 1;
        dropRipple(ptrTarget.x, ptrTarget.z, 1.0, time);
      }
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

    renderOnce();
    setLive(true);
    start();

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
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, []);

  return (
    <div ref={wrap} style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: "#2380cf" }}>
      {/* Static fallback while WebGL initializes or if unavailable */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={FALLBACK_IMG}
        alt=""
        draggable={false}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: live ? 0 : 1, transition: "opacity .35s ease", pointerEvents: "none" }}
      />
    </div>
  );
}
