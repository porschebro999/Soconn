"use client";

/* What we believe (About), as a bento of five cards (after originkit's Features 04, 2026-12-16). Each card has a
   halftone object made of dots that turns slowly; the pointer scatters the dots and they spring back.
   The objects say the belief: one sphere in the four pillars' colours (one team), a target (strategy first),
   a house (made in-house), a doughnut that becomes a façade and back (a dessert studio and a façade engineer get
   very different work), bars that rise (measured on what goes live). Words are WHY in lib/content.ts. */
import { useEffect, useRef } from "react";
import { WHY } from "@/lib/content";

type P = [number, number, number, string?];
const INK = "#111111";
const WORLD = ["#2F55FF", "#EF3B2D", "#FFC81A", INK];

const fib = (n: number, r = 1): P[] => Array.from({ length: n }, (_, i) => {
  const y = 1 - (i / (n - 1)) * 2, rr = Math.sqrt(1 - y * y), t = i * 2.399963;
  const x = Math.cos(t) * rr, z = Math.sin(t) * rr;
  return [x * r, y * r, z * r, WORLD[(x > 0 ? 1 : 0) + (z > 0 ? 2 : 0)]];
});
const ring = (r: number, n: number): P[] => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return [Math.cos(a) * r, 0, Math.sin(a) * r];
});
const target = (): P[] => [...ring(1, 96), ...ring(0.68, 66), ...ring(0.36, 36),
  ...Array.from({ length: 18 }, (_, i): P => [0, -0.05 - i * 0.06, 0, "#2F55FF"])]; // the arrow, straight in
const face = (n: number, f: (u: number, v: number) => P): P[] => {
  const out: P[] = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) out.push(f(i / n * 2 - 1, j / n * 2 - 1));
  return out;
};
const house = (): P[] => {
  const s = 0.62, pts: P[] = [];
  pts.push(...face(9, (u, v) => [u * s, v * s + 0.25, s]), ...face(9, (u, v) => [u * s, v * s + 0.25, -s]),
    ...face(9, (u, v) => [s, v * s + 0.25, u * s]), ...face(9, (u, v) => [-s, v * s + 0.25, u * s]));
  for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) { // the roof: four triangles up to a point
    const t = i / 10, w = (1 - t) * s, x = (j / 10 * 2 - 1) * w, y = -s + 0.25 - t * 0.62;
    pts.push([x, y, w], [x, y, -w], [w, y, x], [-w, y, x]);
  }
  return pts.map((p) => [p[0], p[1], p[2], Math.abs(p[0]) < 0.12 && p[1] > 0.45 && p[2] > 0.5 ? "#FFC81A" : undefined] as P); // a lit door
};
const torus = (n: number): P[] => Array.from({ length: n }, (_, i) => {
  const a = (i % 20) / 20 * Math.PI * 2, b = Math.floor(i / 20) / (n / 20) * Math.PI * 2;
  return [(0.66 + 0.3 * Math.cos(a)) * Math.cos(b), 0.3 * Math.sin(a), (0.66 + 0.3 * Math.cos(a)) * Math.sin(b), "#EF3B2D"];
});
const facade = (n: number): P[] => Array.from({ length: n }, (_, i) => { // a glass tower, window by window
  const f = i % 4, k = Math.floor(i / 4), col = k % 8, row = Math.floor(k / 8) % 15;
  const u = col / 7 * 2 - 1, y = row / 14 * 2 - 1, w = 0.5;
  const xz: [number, number] = f === 0 ? [u * w, w] : f === 1 ? [u * w, -w] : f === 2 ? [w, u * w] : [-w, u * w];
  return [xz[0], y * 0.95, xz[1], "#2F55FF"];
});
const bars = (t: number): P[] => {
  const pts: P[] = [];
  [0.35, 0.55, 0.5, 0.8, 1].forEach((h0, b) => {
    const h = h0 * (0.55 + 0.45 * Math.min(1, Math.max(0, Math.sin(t * 0.9 - b * 0.35) * 0.5 + 0.7)));
    const x0 = -0.9 + b * 0.42;
    for (let i = 0; i <= 4; i++) for (let j = 0; j <= 14; j++) {
      const y = 0.85 - (j / 14) * h * 1.7;
      pts.push([x0 + i * 0.06, y, 0.12, b === 4 ? "#2F55FF" : undefined], [x0 + i * 0.06, y, -0.12, b === 4 ? "#2F55FF" : undefined]);
    }
  });
  return pts;
};

const SHAPES: ((t: number) => P[])[] = (() => {
  const s1 = fib(520), s2 = target(), s3 = house(), a = torus(480), b = facade(480);
  const ease = (x: number) => x * x * (3 - 2 * x);
  return [
    () => s1,
    () => s2,
    () => s3,
    (t) => { // doughnut, hold, tower, hold
      const c = (t % 8) / 8, m = c < 0.35 ? 0 : c < 0.5 ? ease((c - 0.35) / 0.15) : c < 0.85 ? 1 : 1 - ease((c - 0.85) / 0.15);
      return a.map((p, i) => [p[0] + (b[i][0] - p[0]) * m, p[1] + (b[i][1] - p[1]) * m, p[2] + (b[i][2] - p[2]) * m, m < 0.5 ? p[3] : b[i][3]]);
    },
    bars,
  ];
})();
const TILT = [0.35, 0.95, 0.42, 0.3, 0.12];

function Dots({ k }: { k: number }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current!, x = c.getContext("2d")!, box = c.parentElement!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    let w = 0, h = 0, dpr = 1, raf = 0, on = false;
    const ptr = { x: -9999, y: -9999 };
    let off: Float32Array = new Float32Array(0); // each dot's push from the pointer, and its speed: x, y, vx, vy
    const size = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      w = box.clientWidth; h = box.clientHeight; // the box, never the canvas itself (see the return below)
      c.width = w * dpr; c.height = h * dpr;
    };
    const draw = (now: number) => {
      const t = (now - t0) / 1000, pts = SHAPES[k](t);
      if (off.length !== pts.length * 4) off = new Float32Array(pts.length * 4);
      const ry = reduce ? 0.6 : t * 0.35, rx = TILT[k], cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
      const sc = Math.min(w, h) * 0.36, ox = w / 2, oy = h / 2;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, w, h);
      const proj: [number, number, number, string][] = [];
      pts.forEach((p, i) => {
        const X = p[0] * cy + p[2] * sy, Z0 = -p[0] * sy + p[2] * cy;
        const Y = p[1] * cx - Z0 * sx, Z = p[1] * sx + Z0 * cx;
        const f = 3.2 / (3.2 + Z);
        let px = ox + X * sc * f, py = oy + Y * sc * f;
        const j = i * 4, dx = px + off[j] - ptr.x, dy = py + off[j + 1] - ptr.y, d2 = dx * dx + dy * dy;
        if (d2 < 4900) { const d = Math.sqrt(d2) || 1, push = (70 - d) * 0.9; off[j + 2] += (dx / d) * push; off[j + 3] += (dy / d) * push; }
        off[j + 2] += -off[j] * 0.5; off[j + 3] += -off[j + 1] * 0.5; // spring home
        off[j + 2] *= 0.82; off[j + 3] *= 0.82;
        off[j] += off[j + 2] * 0.08; off[j + 1] += off[j + 3] * 0.08;
        px += off[j]; py += off[j + 1];
        proj.push([px, py, Z, p[3] || INK]);
      });
      proj.sort((a, b) => b[2] - a[2]); // far dots first
      for (const [px, py, z, col] of proj) {
        const near = (1 - z) / 2; // 0 far .. 1 near
        x.globalAlpha = 0.25 + near * 0.75;
        x.fillStyle = col;
        x.beginPath();
        x.arc(px, py, 0.7 + near * 1.6, 0, 6.2832);
        x.fill();
      }
      x.globalAlpha = 1;
      if (on && !reduce) raf = requestAnimationFrame(draw);
    };
    const start = () => { if (!raf) raf = requestAnimationFrame((n) => { raf = 0; draw(n); }); };
    const ro = new ResizeObserver(() => { size(); start(); });
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) start(); else { cancelAnimationFrame(raf); raf = 0; } });
    io.observe(c);
    const card = c.closest("li")!;
    const mv = (e: PointerEvent) => { const r = c.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; if (reduce) start(); };
    const lv = () => { ptr.x = ptr.y = -9999; };
    card.addEventListener("pointermove", mv);
    card.addEventListener("pointerleave", lv);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); card.removeEventListener("pointermove", mv); card.removeEventListener("pointerleave", lv); };
  }, [k]);
  // the canvas sits out of flow in a box CSS sizes: its pixel size must never feed back into the card's height. In a
  // grid row sized by content, WebKit (iPhone) took the canvas's own height, each resize doubled it, and the cards grew
  // until iOS ran out of canvas memory: blank cards, black tiles, the page reloading (2026-12-19). As Meadow does it.
  return <div className="ab-dots" aria-hidden="true"><canvas ref={cv} /></div>;
}

export default function Beliefs() {
  return (
    <ol className="ab-bento">
      {WHY.map((w, k) => (
        <li key={w.t} data-in="">
          <Dots k={k} />
          <div className="ab-bento-t">
            <span className="sc-label">{String(k + 1).padStart(2, "0")} / {String(WHY.length).padStart(2, "0")}</span>
            <h3>{w.t}</h3>
            <p className="sc-small">{w.d}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
