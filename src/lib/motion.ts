"use client";

/* Shared motion for the home sections below the hero.
   - skyMotion: every .sc-sky frame drifts at its own depth while it crosses the screen (sky slow, cloud bank fast),
     and its petals and grain only animate while it is on screen.
   - reveal: [data-in] elements arrive once (CSS does the motion, this adds .is-in).
   - follower: the hero preview's spring (stiffness 260, damping 28, mass 0.6) for cards that chase the pointer. */
import { gsap, ScrollTrigger, prefersReduced } from "@/lib/gsap";
import { swapSky } from "@/lib/skyPhase";

export function skyMotion(scope: HTMLElement) {
  swapSky(scope);   // the sky of the visitor's time of day, as in the hero
  scope.querySelectorAll<HTMLElement>(".sc-sky").forEach((s) => {
    /* petals and grain run only while the frame is really on screen. An IntersectionObserver, not a ScrollTrigger
       range: a frame inside a pinned section (how we work) stays on screen for the whole pin, and a scroll range
       measured on the page ended partway through it, switching the petals off at steps 4 and 5 */
    gsap.context(() => {
      const io = new IntersectionObserver(([e]) => s.classList.toggle("is-live", e.isIntersecting));
      io.observe(s);
      return () => io.disconnect();
    });
    if (prefersReduced()) return;
    const range = { trigger: s, start: "top bottom", end: "bottom top", scrub: true };
    const sky = s.querySelector(".sc-sky-layer");
    const clouds = s.querySelector(".sc-clouds");
    if (sky) gsap.fromTo(sky, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: range });
    if (clouds) gsap.fromTo(clouds, { yPercent: 24 }, { yPercent: -6, ease: "none", scrollTrigger: range });
  });
}

export function reveal(scope: HTMLElement): () => void {
  const els = [...scope.querySelectorAll<HTMLElement>("[data-in]")];
  if (prefersReduced() || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-in")); return () => {}; }
  const show = (e: Element) => { e.classList.add("is-in"); io.unobserve(e); };
  const io = new IntersectionObserver((list) => {
    list.forEach((en) => { if (en.isIntersecting) show(en.target); });
  }, { rootMargin: "0px 0px -12% 0px", threshold: 0.01 });
  els.forEach((e) => io.observe(e));
  // the same arrival from the scroll itself: in iOS Safari (seen in the claude.ai artifact on iPhone) the observer
  // stayed silent on /about and every [data-in] below the first screen stayed invisible; ScrollTrigger did fire there
  const sts = els.map((e) => ScrollTrigger.create({ trigger: e, start: "top 92%", once: true, onEnter: () => show(e) }));
  return () => { io.disconnect(); sts.forEach((t) => t.kill()); };
}

/* re-measure ScrollTrigger once the loading screen has let the page scroll */
export function onHeroReady(fn: () => void): () => void {
  window.addEventListener("hero:ready", fn);
  return () => window.removeEventListener("hero:ready", fn);
}

export type Follower = { move: (x: number, y: number, jump?: boolean) => void; stop: () => void };
/* tilt: degrees of lean per 1000 px/s of horizontal speed (0 for none), clamped to ±10° */
export function follower(el: HTMLElement, tilt = 0): Follower {
  let tx = 0, ty = 0, x = 0, y = 0, vx = 0, vy = 0, raf = 0, last = 0;
  const step = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 1 / 60);
    last = now;
    for (let t = dt; t > 1e-4; t -= 1 / 120) {
      const h = Math.min(t, 1 / 120);
      vx += ((260 * (tx - x) - 28 * vx) / 0.6) * h; x += vx * h;
      vy += ((260 * (ty - y) - 28 * vy) / 0.6) * h; y += vy * h;
    }
    const r = tilt ? Math.max(-10, Math.min(10, (vx / 1000) * tilt)) : 0;
    el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${r.toFixed(2)}deg)`;
    if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(vx) + Math.abs(vy) > 0.1) raf = requestAnimationFrame(step);
    else raf = 0;
  };
  return {
    move(cx, cy, jump = false) {
      tx = cx; ty = cy;
      if (jump) { x = tx; y = ty; vx = vy = 0; }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
    },
    stop() { cancelAnimationFrame(raf); raf = 0; },
  };
}

export const finePointer = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
