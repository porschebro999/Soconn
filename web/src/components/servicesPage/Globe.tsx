"use client";

/* The globe on /services (user ask 2026-12-16, the Trust step of the page's flow; 2026-12-17: after Originkit's globe,
   in the middle of the section with no card behind it, India and the UK in view and marked). A dotted Earth with a
   faint graticule drawn on a canvas in the page's own ink and brand blue: the studio in Mumbai lit, the cities our
   named clients are in marked, and an arc from the studio to the visitor (worked out from their time zone only, see
   lib/tzPlace.ts). It swings slowly between India and the UK, keeps moving under the pointer, and can be dragged any
   way, round and up and down, with a little glide after letting go. It stops drawing
   when off screen; with reduced motion it holds still (dragging still works). */
import { useEffect, useRef } from "react";
import { LAND, INDIA, UK } from "@/lib/landDots";

export type Pin = { lat: number; lon: number; label: string; kind: "studio" | "client" | "you" | "country" };

const RAD = Math.PI / 180;
const vec = (lat: number, lon: number) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];

export default function Globe({ pins, arcs, center }: { pins: Pin[]; arcs: [Pin, Pin][]; center: [number, number] }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext("2d")!;
    /* every dot as cos/sin of its latitude and its longitude; the marked countries' dots come last */
    const ALL = [...LAND, ...INDIA, ...UK], n = ALL.length / 2, mark = LAND.length / 2;
    const cl = new Float32Array(n), sl = new Float32Array(n), lo = new Float32Array(n);
    for (let i = 0; i < n; i++) { const la = ALL[2 * i] * RAD; cl[i] = Math.cos(la); sl[i] = Math.sin(la); lo[i] = ALL[2 * i + 1] * RAD; }
    const css = getComputedStyle(cv);
    const mono = css.getPropertyValue("--sc-mono").trim() || "monospace";
    const brand = css.getPropertyValue("--sc-brand").trim() || "#2F55FF";
    const fg = css.color || "rgb(17,17,17)", bg = css.getPropertyValue("--sc-bg").trim() || "#F3F3F1";
    const ink = (a: number) => fg.replace(/^rgba?\(([^,]+),([^,]+),([^,)]+).*$/, `rgba($1,$2,$3,${a.toFixed(3)})`);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const t0 = performance.now();
    let W = 0, R = 0, dpr = 1, raf = 0, on = false, last = 0;
    /* on its own it swings slowly between a little east of India and a little west of the UK (user ask 2026-12-17),
       centre[1] ± SWING; a drag can turn it anywhere, and a few seconds after letting go it drifts back into that swing */
    const SWING = 52, PERIOD = 44, BACK = 2.5, tilt0 = Math.max(-10, Math.min(36, center[0]));
    let spin = 0, tilt = tilt0, vx = 0, vy = 0, held = false, lastX = 0, lastY = 0, ph = Math.PI / 2, idle = 99;   // starts on India

    const size = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth; cv.width = cv.height = Math.round(W * dpr);
      R = W * 0.47;
    };

    const draw = (now: number) => {
      const t = (now - t0) / 1000, dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (!held) {
        spin += vx; tilt = Math.max(-80, Math.min(80, tilt + vy));
        const f = Math.pow(0.94, dt * 60); vx *= f; vy *= f;
        idle += dt;
        if (!still) ph += (dt * Math.PI * 2) / PERIOD;
        if (idle > BACK) {   // ease the drag back out: the shorter way round, and the tilt back level
          const k = Math.min(1, dt * 0.9);
          spin -= (((spin % 360) + 540) % 360 - 180) * k; tilt += (tilt0 - tilt) * k;
        }
      }
      const lon0 = (center[1] + (still ? 0 : Math.sin(ph) * SWING) + spin) * RAD, lat0 = tilt * RAD;
      const c0 = Math.cos(lon0), s0 = Math.sin(lon0), ct = Math.cos(lat0), st = Math.sin(lat0);
      const k = W / 2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, W);

      /* a world-space point (unit vector times lift) to the screen, with its depth */
      const proj = (v: number[], lift = 1) => {
        const x1 = v[0] * c0 + v[1] * s0, y1 = -v[0] * s0 + v[1] * c0, z = v[2];
        const depth = x1 * ct + z * st;
        return { x: k + R * lift * y1, y: k - R * lift * (z * ct - x1 * st), depth, lift };
      };

      /* no ocean fill: the page shows through. A hairline rim and a 15-degree graticule, on the near side only */
      ctx.beginPath(); ctx.arc(k, k, R, 0, Math.PI * 2); ctx.strokeStyle = ink(0.22); ctx.lineWidth = 1; ctx.stroke();
      ctx.strokeStyle = ink(0.07); ctx.beginPath();
      const line = (f: (u: number) => number[]) => {
        let pen = false;
        for (let j = 0; j <= 96; j++) {
          const q = proj(f(j / 96));
          if (q.depth < 0) { pen = false; continue; }
          if (pen) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y);
          pen = true;
        }
      };
      for (let la = -75; la <= 75; la += 15) line((u) => vec(la, u * 360 - 180));
      for (let lg = -180; lg < 180; lg += 15) line((u) => vec(u * 180 - 90, lg));
      ctx.stroke();

      /* land: one dot per point on the near side, darker the nearer it faces; India and the UK in the brand blue */
      const dot = Math.max(1.4, R / 150);
      for (let i = 0; i < n; i++) {
        const dl = lo[i] - lon0, cd = Math.cos(dl);
        const depth = cl[i] * cd * ct + sl[i] * st;
        if (depth <= 0.02) continue;
        const x = k + R * cl[i] * Math.sin(dl), y = k - R * (sl[i] * ct - cl[i] * cd * st);
        if (i < mark) { ctx.fillStyle = ink(0.1 + depth * 0.55); ctx.fillRect(x - dot / 2, y - dot / 2, dot, dot); }
        else { ctx.fillStyle = brand; ctx.globalAlpha = 0.45 + depth * 0.55; ctx.fillRect(x - dot * 0.65, y - dot * 0.65, dot * 1.3, dot * 1.3); ctx.globalAlpha = 1; }
      }
      const shown = (p: { x: number; y: number; depth: number }) => p.depth > 0 || Math.hypot(p.x - k, p.y - k) > R;

      /* the arcs: a great circle lifted off the surface, drawn faintly whole, with a bright pulse running along it */
      arcs.forEach(([a, b], ai) => {
        const va = vec(a.lat, a.lon), vb = vec(b.lat, b.lon);
        const om = Math.acos(Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
        if (om < 1e-3) return;
        const steps = 64, pts = [];
        for (let j = 0; j <= steps; j++) {
          const u = j / steps, sa = Math.sin((1 - u) * om) / Math.sin(om), sb = Math.sin(u * om) / Math.sin(om);
          const v = [va[0] * sa + vb[0] * sb, va[1] * sa + vb[1] * sb, va[2] * sa + vb[2] * sb];
          pts.push(proj(v, 1 + Math.sin(Math.PI * u) * Math.min(0.32, 0.06 + om * 0.22)));
        }
        const head = still ? 1 : ((t * 0.35 + ai * 0.5) % 1.4);
        ctx.lineCap = "round";
        for (let j = 1; j < pts.length; j++) {
          const p = pts[j - 1], q = pts[j];
          if (!shown(p) || !shown(q)) continue;
          const u = j / steps, lit = still ? 1 : Math.max(0, 1 - Math.abs(head - u) / 0.22);
          ctx.strokeStyle = brand; ctx.globalAlpha = 0.35 + lit * 0.65;
          ctx.lineWidth = 1.2 + lit * 1.4;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      });

      /* the pins: a dot with a ring that breathes, and a mono label on a chip of the page colour; a country is a label only */
      const fs = Math.max(10, Math.round(R / 24));
      ctx.font = `400 ${fs}px ${mono}`;
      ctx.textBaseline = "middle";
      pins.forEach((p, pi) => {
        const s = proj(vec(p.lat, p.lon));
        if (s.depth <= 0.05) return;
        const text = p.label.toUpperCase(), tw = ctx.measureText(text).width;
        if (p.kind === "country") {
          ctx.fillStyle = bg; ctx.globalAlpha = 0.85; ctx.fillRect(s.x - tw / 2 - 5, s.y - fs * 0.85, tw + 10, fs * 1.7); ctx.globalAlpha = 1;
          ctx.fillStyle = brand; ctx.textAlign = "center"; ctx.fillText(text, s.x, s.y + 0.5); ctx.textAlign = "left";
          return;
        }
        const big = p.kind !== "client", r = big ? 4.5 : 3.2;
        const pulse = still ? 0.5 : (t * 0.6 + pi * 0.3) % 1;
        ctx.beginPath(); ctx.arc(s.x, s.y, r + pulse * 12, 0, Math.PI * 2);
        ctx.strokeStyle = brand; ctx.globalAlpha = 0.7 * (1 - pulse); ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fillStyle = p.kind === "client" ? bg : brand; ctx.fill();
        ctx.strokeStyle = p.kind === "client" ? brand : bg; ctx.lineWidth = 1.5; ctx.stroke();
        const right = p.kind !== "client" || p.lon > 72.7;
        const tx = right ? s.x + r + 8 : s.x - r - 8 - tw;
        ctx.fillStyle = bg; ctx.globalAlpha = 0.85; ctx.fillRect(tx - 5, s.y - fs * 0.85, tw + 10, fs * 1.7); ctx.globalAlpha = 1;
        ctx.fillStyle = fg; ctx.fillText(text, tx, s.y + 0.5);
      });
    };

    const loop = (now: number) => { draw(now); raf = on && !still ? requestAnimationFrame(loop) : 0; };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

    const down = (e: PointerEvent) => { held = true; lastX = e.clientX; lastY = e.clientY; vx = vy = 0; cv.setPointerCapture(e.pointerId); cv.dataset.held = ""; };
    const move = (e: PointerEvent) => {
      if (!held) return;
      const k = 57 / Math.max(1, R), dx = (e.clientX - lastX) * -k, dy = (e.clientY - lastY) * k;
      lastX = e.clientX; lastY = e.clientY;
      spin += dx; tilt = Math.max(-80, Math.min(80, tilt + dy)); vx = dx; vy = dy;
      if (still) requestAnimationFrame(draw);
    };
    const up = () => { held = false; idle = 0; delete cv.dataset.held; if (still) vx = vy = 0; };
    cv.addEventListener("pointerdown", down); cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);

    const ro = new ResizeObserver(() => { size(); requestAnimationFrame(draw); });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) { last = 0; kick(); } });
    io.observe(cv);
    size(); draw(performance.now());
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerup", up); cv.removeEventListener("pointercancel", up); };
  }, [pins, arcs, center]);

  return <canvas ref={ref} className="svw-globe" role="img"
    aria-label={`A globe: ${pins.map((p) => p.label).join(", ")}. Drag to turn it.`} />;
}
