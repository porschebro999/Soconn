"use client";

/* Light / dark mode.
   The mode lives on <html data-mode="light|dark">. It is set before first paint by MODE_SCRIPT (modeScript.ts),
   from the visitor's saved choice, else their system setting, and switched by switchMode().

   The switch is the ink transition from the client's reference reel: the new mode spreads out from the
   toggle like ink dropped in water, a wobbling blot with fingers and stray droplets, until it covers the
   screen. It runs on the View Transitions API: the browser snapshots the page in the old mode, the page
   changes mode, and the new page is revealed through a clip-path in the shape of the ink.

   The ink's outline is generated up front as ~30 path() keyframes with the same number of points, and the
   browser animates the clip-path itself (Web Animations on ::view-transition-new(root)). Nothing is decoded
   or redrawn per frame, so it plays smoothly in Safari as well as Chrome.
   Without view transitions the same ink, in the new background colour, floods over the page on a canvas
   and the mode changes under it. With reduced motion the mode just changes. */

import { MODE_KEY as KEY } from "./modeScript";

export type Mode = "light" | "dark";

export const getMode = (): Mode => (document.documentElement.dataset.mode === "dark" ? "dark" : "light");

const setMode = (m: Mode) => {
  document.documentElement.dataset.mode = m;
  try { localStorage.setItem(KEY, m); } catch { /* private mode: the choice lasts for this page only */ }
  window.dispatchEvent(new CustomEvent("soconn:mode", { detail: m }));
};

const DURATION = 1500;
const FRAMES = 32;
const easeIn = (t: number) => 1 - Math.pow(1 - t, 1.7); // bursts out, then slows as it spreads, like ink

/* The ink at progress p (0..1) as lists of points: one blot with fingers, plus droplets that land ahead
   of it and get swallowed. Every frame has the same number of points, so the shapes interpolate. */
function inkShape(ox: number, oy: number, w: number, h: number) {
  const rnd = (() => { let s = (Math.random() * 2 ** 31) | 0; return () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); })();
  const far = Math.max(...[[0, 0], [w, 0], [0, h], [w, h]].map(([x, y]) => Math.hypot(x - ox, y - oy)));
  const N = 220;
  // edge wobble: a few periodic waves around the blot, each drifting at its own speed
  const waves = [2, 3, 5, 8, 13, 21].map((k, i) => ({ k, a: 0.13 / (i * 0.6 + 1), ph: rnd() * 6.283, sp: (rnd() - 0.5) * 3 }));
  // fingers: rounded lobes of uneven size that run ahead of the edge
  const fingers = Array.from({ length: 9 }, () => ({ at: rnd() * 6.283, width: 0.14 + rnd() * 0.26, reach: 0.1 + rnd() * 0.3 }));
  const angDist = (a: number, b: number) => { const d = Math.abs(a - b) % 6.283; return d > 3.1416 ? 6.283 - d : d; };
  // droplets
  const drops = Array.from({ length: 14 }, () => {
    const a = rnd() * 6.283, d = (0.18 + rnd() * 0.85) * far;
    return { x: ox + Math.cos(a) * d, y: oy + Math.sin(a) * d, d, r: 6 + rnd() * 30, jag: Array.from({ length: 12 }, () => 0.75 + rnd() * 0.5) };
  });
  // the blot's base radius; at p = 1 even its deepest dip (f >= 0.3) is past every corner
  const R = (p: number) => far * (p * 1.1 + Math.pow(p, 5) * 2.5);

  return (p: number): [number, number][][] => {
    const base = R(p);
    const blot: [number, number][] = [];
    for (let i = 0; i < N; i++) {
      const t = (i / N) * 6.283;
      let f = 0.72;
      for (const wv of waves) f += wv.a * Math.sin(wv.k * t + wv.ph + p * wv.sp);
      for (const fg of fingers) {
        const d = angDist(t, fg.at) / fg.width;
        if (d < 1) f += fg.reach * Math.pow(0.5 + 0.5 * Math.cos(d * Math.PI), 1.4) * Math.min(1, p * 3);
      }
      const r = base * Math.max(0.3, f);
      blot.push([ox + Math.cos(t) * r, oy + Math.sin(t) * r]);
    }
    const shapes = [blot];
    for (const dp of drops) {
      // lands when the edge is getting close, grows, and is swallowed as the blot passes
      const g = Math.max(0, Math.min(1, (base * 0.62 - dp.d * 0.55) / (dp.d * 0.35)));
      const rr = dp.r * g;
      shapes.push(dp.jag.map((j, k) => {
        const t = (k / dp.jag.length) * 6.283;
        return [dp.x + Math.cos(t) * rr * j, dp.y + Math.sin(t) * rr * j] as [number, number];
      }));
    }
    return shapes;
  };
}

const toPath = (shapes: [number, number][][]) =>
  shapes.map((pts) => "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z").join("");

type VT = { ready: Promise<void>; finished: Promise<void> };

let busy = false;
/** Switch to the other mode, with the ink spreading out from `from` (the toggle). */
export async function switchMode(from?: HTMLElement | null) {
  if (busy) return;
  const next: Mode = getMode() === "dark" ? "light" : "dark";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setMode(next); return; }

  const w = innerWidth, h = innerHeight;
  const r = from?.getBoundingClientRect();
  const ox = r ? r.left + r.width / 2 : w, oy = r ? r.top + r.height / 2 : 0;
  const shape = inkShape(ox, oy, w, h);
  const doc = document as Document & { startViewTransition?: (cb: () => void) => VT };
  busy = true;
  const root = document.documentElement;

  try {
    if (typeof doc.startViewTransition === "function") {
      const frames = Array.from({ length: FRAMES + 1 }, (_, i) => ({
        clipPath: `path("${toPath(shape(easeIn(i / FRAMES)))}")`,
      }));
      root.classList.add("vt-ink");
      const vt = doc.startViewTransition(() => setMode(next));
      await vt.ready;
      root.animate(frames, { duration: DURATION, easing: "linear", fill: "both", pseudoElement: "::view-transition-new(root)" });
      await vt.finished;
    } else {
      // no view transitions: ink in the new background colour floods the screen, the page changes under it
      const cv = document.createElement("canvas");
      const k = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(w * k); cv.height = Math.round(h * k);
      cv.className = "mode-ink";
      document.body.appendChild(cv);
      const ctx = cv.getContext("2d")!;
      ctx.scale(k, k);
      ctx.fillStyle = next === "dark" ? "#000" : "#f8f8f6";
      await new Promise<void>((done) => {
        const t0 = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - t0) / DURATION);
          ctx.clearRect(0, 0, w, h);
          ctx.fill(new Path2D(toPath(shape(easeIn(t)))));
          if (t < 1) requestAnimationFrame(tick); else done();
        };
        requestAnimationFrame(tick);
      });
      setMode(next);
      cv.style.opacity = "0";
      await new Promise((d) => setTimeout(d, 460));
      cv.remove();
    }
  } catch {
    if (getMode() !== next) setMode(next);
  } finally {
    root.classList.remove("vt-ink");
    busy = false;
  }
}
