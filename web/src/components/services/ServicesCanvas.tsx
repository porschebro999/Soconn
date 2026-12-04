"use client";

/* Paper-card gallery (after the reel reference): a row of tilted posters that
   bend and flutter like paper. Pointer speed and scroll speed bend the sheets;
   switching service flips the row card by card with the new artwork. */
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { gsap } from "gsap";
import { drawPoster } from "./posters";

const COUNT = 5;
const CARD_W = 1.5, CARD_H = 2.0;

const vert = /* glsl */ `
uniform float uTime, uBend, uSeed, uHover, uFlip;
varying vec2 vUv; varying float vShade;
void main(){
  vUv = uv;
  vec3 p = position;
  float x = uv.x - 0.5, y = uv.y - 0.5;
  float calm = 1.0 - uHover;
  float wave = sin(uv.y * 3.2 + uTime * 1.3 + uSeed) * 0.045 * calm;
  float curl = x * x * (uBend + uFlip) * 1.6;
  float peel = pow(max(0.0, uv.x - 0.55), 2.0) * sin(uTime * 0.9 + uSeed * 2.0) * 0.5 * calm;
  float sag  = y * y * uBend * 0.5;
  p.z += wave + curl + peel + sag;
  vShade = 1.0 - clamp(abs(curl + peel) * 0.9, 0.0, 0.3) + wave * 1.6;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const frag = /* glsl */ `
uniform sampler2D uTex; uniform float uAlpha;
varying vec2 vUv; varying float vShade;
void main(){
  vec4 c = texture2D(uTex, vUv);
  gl_FragColor = vec4(c.rgb * vShade, uAlpha);
}`;

type CardState = {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> | null;
  base: { x: number; y: number; rz: number };
  hover: number;
};

const texCache = new Map<string, THREE.Texture>();
async function getTex(s: number, i: number) {
  const k = `${s}-${i}`;
  if (texCache.has(k)) return texCache.get(k)!;
  await document.fonts.ready;
  const c = await drawPoster(s, i);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  t.colorSpace = THREE.NoColorSpace;
  texCache.set(k, t);
  return t;
}

function Cards({ active, reduce }: { active: number; reduce: boolean }) {
  const group = useRef<THREE.Group>(null);
  const { viewport, pointer } = useThree();
  const geo = useMemo(() => new THREE.PlaneGeometry(CARD_W, CARD_H, 40, 40), []);
  const cards = useRef<CardState[]>(
    Array.from({ length: COUNT }, (_, i) => ({
      mesh: null,
      base: {
        x: (i - (COUNT - 1) / 2) * 1.78,
        y: [0.12, -0.1, 0.18, -0.06, 0.08][i],
        rz: [0.1, -0.06, 0.12, -0.11, 0.07][i],
      },
      hover: 0,
    })),
  );
  const mats = useMemo(
    () =>
      Array.from({ length: COUNT }, (_, i) =>
        new THREE.ShaderMaterial({
          vertexShader: vert,
          fragmentShader: frag,
          transparent: true,
          side: THREE.DoubleSide,
          uniforms: {
            uTex: { value: null },
            uTime: { value: 0 },
            uBend: { value: 0 },
            uSeed: { value: i * 1.7 },
            uHover: { value: 0 },
            uFlip: { value: 0 },
            uAlpha: { value: 0 },
          },
        }),
      ),
    [],
  );
  const first = useRef(true);
  const lastPointer = useRef({ x: 0, y: 0 });
  const bend = useRef(0);

  // swap artwork: flip each card edge-on, change texture, flip back
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const texes = await Promise.all(Array.from({ length: COUNT }, (_, i) => getTex(active, i)));
      if (cancelled) return;
      cards.current.forEach((c, i) => {
        const m = c.mesh;
        if (!m) return;
        const u = mats[i].uniforms;
        if (first.current || reduce) {
          u.uTex.value = texes[i];
          gsap.to(u.uAlpha, { value: 1, duration: reduce ? 0 : 0.8, delay: reduce ? 0 : i * 0.08 });
          if (!reduce) gsap.from(m.position, { y: c.base.y - 1.2, duration: 1.2, delay: i * 0.08, ease: "power3.out" });
          return;
        }
        const tl = gsap.timeline({ delay: i * 0.07 });
        tl.to(m.rotation, { y: Math.PI / 2, duration: 0.35, ease: "power2.in" }, 0)
          .to(u.uFlip, { value: 0.9, duration: 0.35, ease: "power2.in" }, 0)
          .to(m.position, { y: c.base.y + 0.25, duration: 0.35, ease: "power2.in" }, 0)
          .add(() => { u.uTex.value = texes[i]; })
          .set(m.rotation, { y: -Math.PI / 2 })
          .to(m.rotation, { y: 0, duration: 0.6, ease: "power3.out" })
          .to(u.uFlip, { value: 0, duration: 0.8, ease: "elastic.out(1,0.5)" }, "<")
          .to(m.position, { y: c.base.y, duration: 0.6, ease: "power3.out" }, "<");
      });
      first.current = false;
      // warm the cache for neighbours
      [active + 1, active - 1].forEach((s) => s >= 0 && s < 5 && Array.from({ length: COUNT }, (_, i) => getTex(s, i)));
    })();
    return () => { cancelled = true; };
  }, [active, mats, reduce]);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    // narrow screens fan the cards into an overlapping hand instead of a row
    const narrow = viewport.width / viewport.height < 1.15;
    const spacing = narrow ? 0.78 : 1.78;
    const fit = Math.min(1, viewport.width / ((COUNT - 1) * spacing + CARD_W + 0.3));
    g.scale.setScalar(fit);

    // bend from pointer speed + page scroll speed
    const dx = pointer.x - lastPointer.current.x, dy = pointer.y - lastPointer.current.y;
    lastPointer.current = { x: pointer.x, y: pointer.y };
    const lv = (window.__lenis as unknown as { velocity?: number } | null)?.velocity ?? 0;
    const target = reduce ? 0 : THREE.MathUtils.clamp(Math.hypot(dx, dy) * 18 + Math.abs(lv) * 0.02, 0, 1.4);
    bend.current += (target - bend.current) * Math.min(1, dt * 3);

    cards.current.forEach((c, i) => {
      const m = c.mesh;
      if (!m) return;
      const u = mats[i].uniforms;
      if (!reduce) u.uTime.value += dt;
      u.uBend.value = bend.current * (i % 2 ? -1 : 1) * 0.6;
      const h = u.uHover.value;
      m.rotation.z += ((c.base.rz * (1 - h)) - m.rotation.z) * Math.min(1, dt * 6);
      m.position.x = (i - (COUNT - 1) / 2) * spacing + pointer.x * 0.12 * (i - 2) * 0.3;
      const zBase = narrow ? -Math.abs(i - 2) * 0.12 : 0;
      m.position.z += ((zBase + h * 0.6) - m.position.z) * Math.min(1, dt * 6);
      const s = 1 + h * 0.08;
      m.scale.setScalar(m.scale.x + (s - m.scale.x) * Math.min(1, dt * 6));
      m.rotation.x += (-pointer.y * 0.12 - m.rotation.x) * Math.min(1, dt * 4);
    });
  });

  return (
    <group ref={group}>
      {cards.current.map((c, i) => (
        <mesh
          key={i}
          geometry={geo}
          material={mats[i]}
          position={[c.base.x, c.base.y, 0]}
          rotation={[0, 0, c.base.rz]}
          ref={(m) => { c.mesh = m as CardState["mesh"]; }}
          onPointerOver={() => gsap.to(mats[i].uniforms.uHover, { value: 1, duration: 0.4 })}
          onPointerOut={() => gsap.to(mats[i].uniforms.uHover, { value: 0, duration: 0.6 })}
        />
      ))}
    </group>
  );
}

export default function ServicesCanvas({ active }: { active: number }) {
  const reduce = typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <Canvas
      flat
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 5.2], fov: 32 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden="true"
    >
      <Cards active={active} reduce={reduce} />
    </Canvas>
  );
}
