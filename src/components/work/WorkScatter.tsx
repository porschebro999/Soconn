"use client";

/* /work's projects, as a scatter (user asks 2026-12-21, after a clip of hertel.studio's hero): one small frame in the
   middle flicks through the projects' pictures, then the whole cloud expands out of it into place, a line of words
   set between them and a few small squares around; a label at the bottom left runs through what we do.
   It plays once the scatter is in view (the page's top card sits above it). Afterwards it floats: each picture bobs on
   its own, the cloud leans a little with the pointer (nearer things more), and it drifts at its own speeds as it scrolls
   past, everything in its place when the scatter is in the middle of the screen.
   Each piece is three layers: the outer one is placed, drifts and leans (CSS translate), .wh-g carries the expand (GSAP,
   which would otherwise drop that translate while it runs and make everything jump at the end), .wh-f the float. The filters above pick which projects are in it (WorkPage).
   Each picture opens its project; pointing at the picture itself (not the space around it) names it and quiets the rest. Computers only: phones and tablets keep
   the grid of cards (work.css, at 1100 px).
   Pictures: the home gallery's six and the Work grid's Teddy, Smits and Studio Yellow Pataka (WORK_COVER), the 960 px
   copies (lib/workPics). On Soconn's own paper, type and colours (system.css). */
import { useEffect, useRef, useState, type AnchorHTMLAttributes, type CSSProperties } from "react";
import { gsap } from "@/lib/gsap";
import { DISCIPLINES } from "@/lib/content";
import { smallOf } from "@/lib/workPics";

export type HeroItem = { id: string; name: string; kind: string; place?: string; cover: { src: string; w: number; h: number } | null };

/* places, by the project's place in the list: [x %, y %, width].
   shortcut: nine places, the tenth project and on reuse them lower down; add places when the list grows past nine */
const DESK: [number, number, number][] = [[14, 18, 15], [44, 14, 12], [76, 16, 14], [27, 50, 13], [58, 46, 11], [88, 50, 12], [10, 82, 13], [45, 82, 15], [76, 84, 12]];
const DEPTH = [14, 24, 10, 20, 28, 12, 22, 16, 26]; // how far each leans with the pointer, px
const SPEED = [0.08, 0.2, 0.12, 0.26, 0.16, 0.06, 0.22, 0.1, 0.18]; // how fast each drifts with the scroll
const WORDS: { t: string; d: [number, number] }[] = [ // [x %, y %]
  // each in a gap beside the pictures of its row, never under one, where the project's name comes up
  { t: "Built", d: [30, 15] }, { t: "to", d: [60, 21] }, { t: "move", d: [43, 47] },
  { t: "your", d: [73, 51] }, { t: "business", d: [27, 80] }, { t: "forward", d: [61, 85] },
];
const DOTS: { d: [number, number]; c?: string }[] = [ // [x %, y %]
  { d: [6, 34] }, { d: [36, 8], c: "var(--sc-brand)" }, { d: [52, 30] }, { d: [67, 8] }, { d: [96, 30] }, { d: [20, 66], c: "var(--sc-marketing)" },
  { d: [40, 62] }, { d: [70, 64] }, { d: [94, 72] }, { d: [56, 95] }, { d: [24, 96], c: "var(--sc-marketing)" }, { d: [84, 40] },
];
const TICK = DISCIPLINES.map((d) => d.label);
const v = (o: Record<string, number | string | undefined>) => o as CSSProperties;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function WorkScatter({ items, flick, linkOf }: {
  items: HeroItem[];
  flick: boolean; // the first time only: the frame runs through the pictures before the cloud expands
  linkOf: (it: HeroItem) => AnchorHTMLAttributes<HTMLAnchorElement>;
}) {
  const root = useRef<HTMLElement>(null);
  const [tick, setTick] = useState(0);
  const shown = items.filter((it) => it.cover);

  /* the label at the bottom left runs through what we do */
  useEffect(() => {
    if (reduced()) return;
    const t = window.setInterval(() => setTick((n) => (n + 1) % TICK.length), 1800);
    return () => clearInterval(t);
  }, []);

  /* the flick, the expand, then the float: pointer lean and scroll drift */
  useEffect(() => {
    const el = root.current!;
    const frame = el.querySelector<HTMLElement>(".wh-flick")!;
    const frames = [...frame.querySelectorAll("img")];
    const show = () => el.classList.remove("is-pre", "is-flick");
    const live = () => el.classList.add("is-live"); // from here the pictures answer the pointer
    let dead = false, iv = 0;
    const tl = gsap.timeline({ paused: true });

    /* the cloud grows out of the middle as one: every piece starts near the centre, small, and travels out as it grows */
    const expand = () => {
      if (dead) return;
      const parts = [...el.querySelectorAll<HTMLElement>(".wh-p, .wh-d")].filter((p) => p.offsetParent);
      const s = frame.getBoundingClientRect(), cx = s.left + s.width / 2, cy = s.top + s.height / 2; // out of the frame
      const at = parts.map((p) => {
        const r = p.getBoundingClientRect();
        return { p: p.querySelector<HTMLElement>(".wh-g")!, dx: cx - (r.left + r.width / 2), dy: cy - (r.top + r.height / 2) };
      });
      const o = { k: 0.06 };
      const place = () => at.forEach(({ p, dx, dy }) => gsap.set(p, { x: dx * (1 - o.k), y: dy * (1 - o.k), scale: o.k }));
      place();
      tl.to(frame, { opacity: 0, scale: 0.6, duration: 0.3, ease: "power2.in" }, 0);
      tl.to(o, { k: 1, duration: 1.6, ease: "expo.out", onUpdate: place, onComplete: () => { gsap.set(at.map((a) => a.p), { clearProps: "transform" }); live(); } }, 0);
      tl.from(at.map((a) => a.p), { opacity: 0, duration: 0.45, ease: "power1.out", stagger: 0.035, clearProps: "opacity" }, 0);
      tl.from(el.querySelectorAll(".wh-w .wh-g"), { opacity: 0, y: 18, duration: 0.9, ease: "expo.out", stagger: 0.09, clearProps: "transform,opacity" }, 0.55);
      show();
      tl.play();
    };

    /* the pictures, decoded (a second and a half at most), then the frame runs through them twice and the cloud expands */
    const start = () => {
      Promise.race([Promise.all(frames.map((f) => f.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 1500))]).then(() => {
        if (dead) return;
        el.classList.add("is-flick");
        let n = 0;
        iv = window.setInterval(() => {
          frames.forEach((f, i) => { f.style.opacity = i === n % frames.length ? "1" : "0"; });
          if (++n > frames.length * 2) { clearInterval(iv); expand(); }
        }, 80);
      });
    };
    let safety = 0;
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      if (flick) start(); else expand();
      safety = window.setTimeout(() => { if (el.classList.contains("is-pre")) { clearInterval(iv); show(); live(); } }, 7000);
    }, { threshold: 0.35 });
    if (reduced() || !shown.length) { show(); live(); }
    else seen.observe(el);
    if (reduced()) return () => { dead = true; seen.disconnect(); };

    /* the scroll drift: each piece at its own speed, all in place when the scatter is in the middle of the screen */
    const movers = [...el.querySelectorAll<HTMLElement>("[data-sp]")];
    let raf = 0;
    const drift = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) return;
      const y = r.top + r.height / 2 - innerHeight / 2; // above the middle: negative
      for (const m of movers) m.style.setProperty("--sy", `${(y * Number(m.dataset.sp)).toFixed(1)}px`);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(drift); };
    drift();
    addEventListener("scroll", onScroll, { passive: true });

    /* the lean: the cloud follows the pointer a little, eased */
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const aim = { x: 0, y: 0 }, now = { x: 0, y: 0 };
    let lr = 0;
    const lean = () => {
      now.x += (aim.x - now.x) * 0.06; now.y += (aim.y - now.y) * 0.06;
      el.style.setProperty("--mx", now.x.toFixed(4)); el.style.setProperty("--my", now.y.toFixed(4));
      lr = Math.abs(aim.x - now.x) + Math.abs(aim.y - now.y) > 0.001 ? requestAnimationFrame(lean) : 0;
    };
    const move = (e: PointerEvent) => {
      aim.x = (e.clientX / innerWidth) * 2 - 1; aim.y = (e.clientY / innerHeight) * 2 - 1;
      if (!lr) lr = requestAnimationFrame(lean);
    };
    if (fine) addEventListener("pointermove", move, { passive: true });

    return () => {
      dead = true;
      seen.disconnect(); clearInterval(iv); clearTimeout(safety); cancelAnimationFrame(raf); cancelAnimationFrame(lr); tl.kill();
      removeEventListener("scroll", onScroll); removeEventListener("pointermove", move);
    };
  }, [flick, shown.length]);

  return (
    <section className="wh is-pre" ref={root} aria-label="The projects">
      <div className="wh-stage">
        <div className="wh-flick" aria-hidden="true">
          {shown.map((it) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={it.id} src={smallOf(it.cover!.src)} alt="" loading="lazy" decoding="async" draggable={false} />
          ))}
        </div>
        {shown.map((it, i) => {
          const d = DESK[i % 9], lap = Math.floor(i / 9) * 8; // shortcut: see DESK
          return (
            <a key={it.id} {...linkOf(it)} className="wh-p" data-id={it.id} data-sp={SPEED[i % 9]} data-cursor="View project"
              aria-label={`${it.name}, ${it.kind}`}
              style={v({ "--x": d[0], "--y": d[1] + lap, "--w": d[2], "--dz": DEPTH[i % 9],
                "--fd": `${5 + (i % 4) * 0.9}s`, "--fdl": `${-(i * 0.7).toFixed(1)}s` })}>
              <span className="wh-g"><span className="wh-f">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={smallOf(it.cover!.src)} width={it.cover!.w} height={it.cover!.h} alt="" loading="lazy" decoding="async" draggable={false} />
              </span></span>
              <span className="wh-cap" aria-hidden="true"><b>{it.name}</b> {it.kind}{it.place ? `, ${it.place}` : ""}</span>
            </a>
          );
        })}
        {WORDS.map((w, i) => (
          <span key={w.t} className="wh-w" aria-hidden="true" data-sp={0.1 + (i % 3) * 0.06}
            style={v({ "--x": w.d[0], "--y": w.d[1], "--dz": 8 + i * 4, "--fd": `${6 + i * 0.5}s`, "--fdl": `${-i}s` })}>
            <span className="wh-g"><span className="wh-f">{w.t}</span></span>
          </span>
        ))}
        {DOTS.map((d, i) => (
          <i key={i} className="wh-d" aria-hidden="true" data-sp={0.05 + (i % 4) * 0.07}
            style={v({ "--x": d.d[0], "--y": d.d[1], "--c": d.c, "--dz": 30 })}><b className="wh-g" /></i>
        ))}
      </div>
      <div className="wh-foot">
        <p className="wh-tick"><span className="sc-label">[What we do]</span><span className="wh-tick-v" key={tick}>{TICK[tick]}</span></p>
        <p className="sc-label wh-meta">{shown.length} projects, each opens live <span aria-hidden="true">↓</span></p>
      </div>
    </section>
  );
}
