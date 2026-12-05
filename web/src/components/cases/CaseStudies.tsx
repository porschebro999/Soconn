"use client";

/* Selected case studies (after madeinevolve.com's homepage section), in black.
   The page turns black as the section arrives; three cards, then a wide one beside a narrow one
   that holds its place while the wide one scrolls by.
   - Entrance (replays every time a card comes into view): each photo sits under a mask of 3px cells in
     the section's colour; the cells drop out as grain, from the bottom when scrolling down and from the
     top when scrolling up, the cards one after another.
   - Hover: one site preview follows the cursor. Every card draws its own copy at the same spot and
     clips it, so where the preview crosses a gap it shows both sites. Inside, the live site scrolls
     page by page, like a screen recording. Click opens the project on /work. */
import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap, ScrollTrigger, prefersReduced } from "@/lib/gsap";
import { PROJECTS, DISCIPLINES } from "@/lib/content";

// [project id, cover image, crop of the photographic part: x, y, w, h as fractions of the source]
// each crop already has its card's shape (1.6·w/h ≈ 0.86, the wide card ≈ 1.05), so no UI text shows
type Crop = [number, number, number, number];
const PICKS: [string, string, Crop][] = [
  ["hifab", "/work/hifab_hero.webp", [0.17, 0.05, 0.25, 0.465]],
  ["aurica", "/work/aurica_d_00.webp", [0.58, 0.15, 0.41, 0.76]],
  ["pataka", "/work/pataka_cover.webp", [0, 0.07, 1, 0.858]],
  ["terra", "/work/terra_cover.webp", [0.25, 0.05, 0.6, 0.914]],
  ["moi", "/work/moi2_hero.webp", [0.55, 0.13, 0.43, 0.8]],
];
const cropStyle = ([x, y, w, h]: Crop) => ({
  width: `${(100 / w).toFixed(3)}%`, height: `${(100 / h).toFixed(3)}%`,
  left: `${((-x / w) * 100).toFixed(3)}%`, top: `${((-y / h) * 100).toFixed(3)}%`,
});
const CASES = PICKS.map(([id, cover, crop]) => {
  const p = PROJECTS.find((x) => x.id === id)!;
  return {
    id, cover, crop, name: p.name, status: p.status,
    // what Soconn did for this client, then the client's field
    list: [...p.disciplines.map((d) => DISCIPLINES.find((x) => x.key === d)!.label), p.category, p.place].filter(Boolean) as string[],
    // full-page capture of the live site, scrolled inside the preview
    site: `/work/scroll/${id}.webp`,
  };
});
// the reference's sparse dot frame (px inside a 394 × 217 box around the 364 × 201 preview)
const DOTS: [number, number][] = [[0, 0], [0, 214], [55.86, 0], [167.57, 107], [223.43, 0], [335.14, 0], [391, 107]];

export default function CaseStudies() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const reduce = prefersReduced();
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const cards = [...el.querySelectorAll<HTMLElement>(".cs-card")];
    const stops: (() => void)[] = [];
    let nextAt = 0; // when the next queued reveal may start
    el.classList.add("is-js");

    const ctx = gsap.context(() => {

      // masked lines rise in
      el.querySelectorAll<HTMLElement>("[data-lines]").forEach((group) => {
        if (reduce) return;
        gsap.fromTo(group.querySelectorAll(".cs-li"), { yPercent: 105 }, {
          yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.035,
          scrollTrigger: { trigger: group, start: "top 92%", once: true },
        });
      });

      cards.forEach((card) => {
        const img = card.querySelector<HTMLImageElement>(".cs-ph")!;
        if (reduce) { card.classList.add("rv", "in"); return; }
        // image drifts inside its frame
        gsap.fromTo(img, { yPercent: -2 }, {
          yPercent: 2, ease: "none",
          scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true },
        });
        // grain entrance, every time the card comes into view: scrolling down the grain clears from the
        // bottom up, scrolling up it clears from the top down. Cards arriving together go one after another.
        let stop: (() => void) | null = null;
        const play = (fromBottom: boolean) => {
          stop?.();
          const now = performance.now();
          const delay = Math.max(0, nextAt - now);
          nextAt = now + delay + 140;
          stop = grainReveal(el, card, delay, fromBottom);
        };
        const reset = () => { stop?.(); stop = null; card.classList.remove("rv", "in"); };
        stops.push(() => stop?.());
        ScrollTrigger.create({
          trigger: card, start: "top 85%", end: "bottom 15%",
          onEnter: () => play(true),
          onEnterBack: () => play(false),
        });
        // once it is fully off screen it hides again, ready to replay
        ScrollTrigger.create({
          trigger: card, start: "top bottom", end: "bottom top",
          onLeave: reset, onLeaveBack: reset,
        });
      });
    }, el);

    // ---- hover: one preview, drawn by every card at the same viewport spot and clipped by each
    const offs: (() => void)[] = [];
    if (fine && !reduce) {
      const fls = cards.map((c) => c.querySelector<HTMLElement>(".cs-fl")!);
      const tos = fls.map((f) => ({
        x: gsap.quickTo(f, "x", { duration: 0.5, ease: "power3.out" }),
        y: gsap.quickTo(f, "y", { duration: 0.5, ease: "power3.out" }),
      }));
      // the site inside each preview scrolls like a screen recording: hold, scroll down, hold, start over
      const tls = fls.map((f) => {
        const strip = f.querySelector<HTMLImageElement>(".cs-site")!;
        const tl = gsap.timeline({ repeat: -1, paused: true });
        const build = () => {
          tl.clear();
          const fh = f.offsetHeight, sh = strip.offsetHeight;
          const travel = Math.max(0, sh - fh);
          const pages = travel / Math.max(1, fh);
          tl.set(strip, { y: 0 })
            .to(strip, { y: -travel, duration: Math.max(2.5, pages * 1.25), ease: "none", delay: 0.7 })
            .to({}, { duration: 1 });
        };
        if (strip.complete && strip.naturalWidth) build();
        else strip.addEventListener("load", build, { once: true });
        return { tl, build };
      });
      let mx = -1, my = -1, over = false, first = true;
      const place = (instant: boolean) => {
        cards.forEach((c, k) => {
          const r = c.getBoundingClientRect(), f = fls[k];
          const x = mx - r.left - f.offsetWidth / 2, y = my - r.top - f.offsetHeight / 2;
          if (instant) gsap.set(f, { x, y });
          tos[k].x(x); tos[k].y(y);
        });
      };
      const onMove = (e: PointerEvent) => {
        mx = e.clientX; my = e.clientY;
        const hit = (e.target as HTMLElement).closest?.(".cs-card");
        if (hit && !over) {
          over = true;
          // the strips load on the first hover only
          if (first) {
            first = false;
            fls.forEach((f) => { const s = f.querySelector<HTMLImageElement>(".cs-site")!; if (!s.src) s.src = s.dataset.src!; });
          }
          place(true);
          el.classList.add("hov");
          tls.forEach((t) => t.tl.play());
        } else if (!hit && over) {
          over = false;
          el.classList.remove("hov");
          tls.forEach((t) => t.tl.pause());
        }
        if (over) place(false);
      };
      const onLeave = () => { over = false; el.classList.remove("hov"); tls.forEach((t) => t.tl.pause()); };
      // scrolling under a still cursor: keep the preview under it
      const onScroll = () => { if (over) place(false); };
      const onResize = () => tls.forEach((t) => t.build());
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onResize);
      offs.push(() => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
        tls.forEach((t) => t.tl.kill());
      });
    }

    return () => { ctx.revert(); offs.forEach((f) => f()); stops.forEach((f) => f()); el.classList.remove("is-js", "hov"); };
  }, []);

  const card = (c: (typeof CASES)[number], i: number) => (
    <div className={`cs-wrap cs-w${i}`} key={c.id}>
      <div className="cs-stick">
        <Link href={`/work?p=${c.id}`} className="cs-card" aria-label={`${c.name}: view the case study`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="cs-ph" src={c.cover} alt="" style={cropStyle(c.crop)} loading={i > 2 ? "lazy" : undefined} />
          <canvas className="cs-px" aria-hidden="true" />
          <div className="cs-fl" aria-hidden="true">
            <div className="cs-prev">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="cs-site" data-src={c.site} alt="" />
            </div>
            <div className="cs-dots">
              {DOTS.map(([x, y], k) => <i key={k} style={{ left: x, top: y }} />)}
            </div>
          </div>
        </Link>
        <div className="cs-info" data-lines>
          <div>
            <p className="cs-n"><span className="cs-li">{c.name}</span></p>
            <p className="cs-sb"><span className="cs-li">{c.status}</span></p>
          </div>
          <ul>
            {c.list.map((l) => <li key={l}><span className="cs-li">{l}</span></li>)}
          </ul>
        </div>
      </div>
    </div>
  );

  return (
    <section id="work" data-theme="dark" className="cs" ref={ref} aria-labelledby="cs-title">
      <h2 id="cs-title" className="cs-title" data-lines><span className="cs-li">Selected case studies</span></h2>
      <div className="cs-grid">
        {CASES.map(card)}
      </div>
      <p className="cs-all" data-lines><span className="cs-li"><Link href="/work">All work →</Link></span></p>
    </section>
  );
}

/* A mask of 3px cells in the section's current colour sits over the photo; the cells drop out over
   0.8s in a grainy sweep: random order, biased so the edge the card arrives from clears first
   (fromBottom: the bottom edge, else the top). Returns a cancel function. */
function grainReveal(sec: HTMLElement, card: HTMLElement, delay: number, fromBottom: boolean) {
  const cv = card.querySelector<HTMLCanvasElement>(".cs-px")!;
  const gw = Math.max(1, Math.ceil(card.offsetWidth / 3)), gh = Math.max(1, Math.ceil(card.offsetHeight / 3));
  cv.width = gw; cv.height = gh;
  card.classList.remove("in");
  const ctx = cv.getContext("2d");
  if (!ctx) { card.classList.add("rv", "in"); return () => {}; }
  const n = gw * gh;
  // order: key = noise + row position, bucketed (a counting sort keeps it O(n) for ~100k cells)
  const B = 1024, K = 1.1;
  const keys = new Uint16Array(n), counts = new Uint32Array(B + 1);
  for (let k = 0; k < n; k++) {
    const yn = Math.floor(k / gw) / gh;
    const edge = fromBottom ? 1 - yn : yn;
    const b = Math.min(B - 1, ((Math.random() * K + edge) / (K + 1)) * B) | 0;
    keys[k] = b; counts[b + 1]++;
  }
  for (let b = 0; b < B; b++) counts[b + 1] += counts[b];
  const ord = new Uint32Array(n);
  for (let k = 0; k < n; k++) ord[counts[keys[k]]++] = k;
  const img = ctx.createImageData(gw, gh), d = img.data;
  let lastBg = "";
  // the cells are the section's ground, light or dark with the mode
  const tint = () => {
    const bg = getComputedStyle(sec).backgroundColor;
    if (bg === lastBg) return;
    lastBg = bg;
    const m = /(\d+),\s*(\d+),\s*(\d+)/.exec(bg) || ["", "0", "0", "0"];
    for (let k = 0; k < n; k++) { d[k * 4] = +m[1]; d[k * 4 + 1] = +m[2]; d[k * 4 + 2] = +m[3]; }
  };
  for (let k = 0; k < n; k++) d[k * 4 + 3] = 255;
  tint();
  ctx.putImageData(img, 0, 0);
  card.classList.add("rv"); // mask on and photo on in the same frame: nothing flashes
  const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const MS = 800, t0 = performance.now() + delay;
  let shown = 0, raf = 0;
  const frame = (now: number) => {
    const k = Math.max(0, Math.min(1, (now - t0) / MS));
    const target = Math.floor(ease(k) * n);
    for (; shown < target; shown++) d[ord[shown] * 4 + 3] = 0;
    tint();
    ctx.putImageData(img, 0, 0);
    if (k < 1) raf = requestAnimationFrame(frame);
    else card.classList.add("in");
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
