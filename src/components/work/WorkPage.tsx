"use client";

/* /work, redesigned (user ask 2026-12-18, "our projects page sucks"), after the pages the user sent:
   - personaal.studio/recent and vrmstudio.ro/proiecte: a big title, then the projects as pictures with the name and
     the kind of work under each; pointing at one quiets the others;
   - artemartemartem.com/projects: the filters and a grid / list switch on one line, the grid loose and staggered, its
     pictures moving at their own speeds as you scroll;
   - michaelgatt.com/projects: the list, numbered names, with the project's picture following the pointer.
   Opening a project: the picture you clicked glides from its place to the top of the project's page while the index
   fades to paper and the name rises into place. The project page ends on the next project, which opens the same way.
   Everything in Soconn's own system (system.css): paper, ink, Instrument Serif, Geist, Geist Mono labels.
   "All" holds the websites; Forme 3D is out and Social media shows 0 for now (user ask 2026-12-18, second pass), and for
   now a project opens its live site in a new tab (the project pages below stay for later, and still open from ?p=).
   The opening card holds the /services meadow (services/Meadow.tsx).
   Pictures: the home gallery's mockups plus Teddy, Studio Yellow Pataka and Smits (WORK_COVER), warmed up before the
   visitor reaches the page (WorkPreload, lib/workPics). */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { preload } from "react-dom";
import Link from "next/link";
import Lenis from "lenis";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Cursor from "@/components/Cursor";
import CanvasReel from "@/components/ui/CanvasReel";
import PageOpen from "@/components/PageOpen";
import dynamic from "next/dynamic";
// eslint-disable-next-line @next/next/no-img-element
const MeadowFallback = () => <img src="/services/meadow-fallback.webp" alt="" decoding="async" fetchPriority="high" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", pointerEvents: "none" }} />;
// three.js is big: the stream loads after the page, on the client only (photo fallback shows immediately and if WebGL is off)
const Meadow = dynamic(() => import("@/components/services/Meadow"), { ssr: false, loading: MeadowFallback });
import Arrow from "@/components/ui/Arrow";
import { gsap } from "@/lib/gsap";
import { PROJECTS, GALLERY, SOCIAL, WORK_COVER, DISCIPLINES } from "@/lib/content";
import { coverSet, smallOf, GRID_SIZES, HERO_SIZES, SITE_H, warmWork } from "@/lib/workPics";

type Kind = "websites" | "apps" | "automations" | "social";
type Filter = "all" | Kind;
type View = "grid" | "list";
const FILTERS: [Filter, string][] = [
  ["all", "All"], ["websites", "Websites"], ["apps", "Apps"], ["automations", "Automations"], ["social", "Social media"],
];
const EMPTY: Partial<Record<Filter, string>> = {
  apps: "No apps to show here yet.",
  automations: "No automation projects to show here yet.",
  social: "No social media work to show here yet.",
};

/* the order of the index: the upright Moi picture lands in a narrow place of the grid */
const ORDER = ["niyant", "hifab", "teddy", "prashant", "pataka", "moi", "aurica", "smits", "terra"];
const SOC_ORDER: string[] = []; // was hifab, teddy, moi, twf, niyant, mayank, sheetal, ccb, runbhumi: none shown for now
const APPS: string[] = [];
/* what each of the three new sites shows on its own first screen (the mockups the user sent) */
const STORY: Record<string, string> = {
  teddy: "Eyewear for children, sold online. The site opens on the season’s collection, Shades of the Shore, with the eyeglasses and the full catalogue one click from the top.",
  pataka: "An interior design studio in Mumbai with more than 22 years of practice. The site opens inside one of its own rooms, in the studio’s colours, so the work speaks before the words do.",
  smits: "Bathware, shown the way it is bought: one line to open, Tile your dreams into reality, with the products and the catalogue downloads a click away.",
};

type Pic = { src: string; w: number; h: number; video?: string };
type Item = {
  id: string; name: string; kind: string; place?: string; status: string; url: string; urlLabel: string;
  services: string; about: string; cover: Pic | null; site: Pic | null; posts: Pic[]; kinds: Kind[]; soc: boolean;
};

const label = (k: string) => DISCIPLINES.find((d) => d.key === k)?.label ?? k;
const project = (id: string) => PROJECTS.find((p) => p.id === id)!;
const plural = (n: number, w: string) => (n ? `${n} ${w}${n > 1 ? "s" : ""}` : "");

const WORK: Item[] = ORDER.map(project).filter(Boolean).map((p) => {
  const app = APPS.includes(p.id);
  const shot = WORK_COVER[p.id];
  const kinds: Kind[] = [app ? "apps" : "websites"];
  if (p.disciplines.includes("ai")) kinds.push("automations");
  const about = p.device === "private"
    ? `${p.name} is an app still behind a sign-in, so there is nothing public to show yet. Ask us for a walkthrough.`
    : GALLERY.find((g) => g.id === p.id)?.story ?? STORY[p.id] ?? `${p.name}: ${p.category.toLowerCase()}.`;
  return {
    id: p.id, name: p.name, kind: p.category, place: p.place,
    status: p.status === "Delivered" ? "Live" : "In development",
    url: p.device === "private" ? "" : p.url, urlLabel: p.urlLabel,
    services: [app ? "App" : "Website", ...p.disciplines.filter((d) => d !== "websites" && d !== "social").map(label)].join(", "),
    about,
    cover: shot ? { src: shot[0], w: shot[1], h: shot[2] } : null,
    site: SITE_H[p.id] ? { src: `/work/scroll/${p.id}.webp`, w: 728, h: SITE_H[p.id] } : null,
    posts: [], kinds, soc: false,
  };
});
const SOC: Item[] = SOC_ORDER.filter((id) => SOCIAL[id]).map((id) => {
  const p = project(id), s = SOCIAL[id];
  const reels = s.items.filter((m) => m.video).length;
  return {
    id, name: p.name, kind: p.category, place: p.place, status: "", url: "", urlLabel: "",
    services: [plural(reels, "reel"), plural(s.items.length - reels, "post")].filter(Boolean).join(", "),
    about: s.about, cover: s.cover, site: null, posts: s.items, kinds: ["social"], soc: true,
  };
});
const listOf = (f: Filter) => (f === "social" ? SOC : f === "all" ? WORK : WORK.filter((it) => it.kinds.includes(f)));
const COUNTS = Object.fromEntries(FILTERS.map(([k]) => [k, listOf(k).length])) as Record<Filter, number>;
const pad = (n: number) => String(n).padStart(2, "0");
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
type PageLenis = { start(): void; stop(): void; scrollTo(y: number, o?: object): void };
const lenis = () => (window as unknown as { __lenis?: PageLenis | null }).__lenis ?? null;

/* a project's picture, or the block that stands in for a product behind a sign-in */
function Cover({ it, sizes = GRID_SIZES, high = false, alt = "" }: { it: Item; sizes?: string; high?: boolean; alt?: string }) {
  if (!it.cover) return <span className="wk-private">Behind a sign-in</span>;
  const c = it.cover, set = coverSet(c.src, c.w, c.h);
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={set.src} srcSet={set.srcSet} sizes={set.srcSet ? sizes : undefined} width={c.w} height={c.h} alt={alt}
    decoding="async" fetchPriority={high ? "high" : "auto"} draggable={false} />;
}
const ar = (it: Item) => (it.cover ? `${it.cover.w} / ${it.cover.h}` : "16 / 10");

type Open = { id: string; from: DOMRect | null; how: "open" | "swap" | "instant" };

export default function WorkPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const [view, setView] = useState<View>("grid");
  const [open, setOpen] = useState<Open | null>(null);
  const [hov, setHov] = useState(-1);
  const list = useMemo(() => listOf(filter), [filter]);
  const k = open ? list.findIndex((it) => it.id === open.id) : -1;
  const cur = k >= 0 ? list[k] : null;
  const next = cur && list.length > 1 ? list[(k + 1) % list.length] : null;

  const index = useRef<HTMLElement>(null);
  const caseEl = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  /* the first screen's pictures, asked for before anything else on the page */
  for (const it of list.slice(0, 4)) {
    if (!it.cover) continue;
    const s = coverSet(it.cover.src, it.cover.w, it.cover.h);
    preload(s.src, { as: "image", fetchPriority: "high", ...(s.srcSet ? { imageSrcSet: s.srcSet, imageSizes: GRID_SIZES } : {}) });
  }

  const setUrl = useCallback((id: string | null, f: Filter) => {
    const q = new URLSearchParams();
    if (f !== "all") q.set("f", f);
    if (id) q.set("p", id);
    const s = q.toString();
    history.replaceState(null, "", s ? `/work?${s}` : "/work");
  }, []);

  /* deep links: /work?f=social, /work?p=hifab, /work?f=social&p=twf; then the rest of the pictures, when idle */
  useEffect(() => {
    document.body.classList.remove("loading");
    lenis()?.start();
    const q = new URLSearchParams(location.search);
    let f = q.get("f") as Filter | null;
    if (!f || !FILTERS.some(([key]) => key === f)) f = "all";
    const id = q.get("p");
    if (id && !listOf(f).some((it) => it.id === id) && SOC.some((it) => it.id === id)) f = "social";
    setFilter(f);
    if (id && listOf(f).some((it) => it.id === id)) setOpen({ id, from: null, how: "instant" });
    const deep = () => warmWork("deep");
    if (window.requestIdleCallback) {
      const h = window.requestIdleCallback(deep, { timeout: 3000 });
      return () => window.cancelIdleCallback(h);
    }
    const t = window.setTimeout(deep, 800);
    return () => clearTimeout(t);
  }, []);

  /* ---------- the index: pictures arrive as they come on screen, and move at their own speeds ---------- */
  useEffect(() => {
    const root = index.current;
    if (!root) return;
    root.classList.add("wk-js");
    const cards = [...root.querySelectorAll<HTMLElement>(".wk-card, .wk-row")];
    let first = true;
    const io = new IntersectionObserver((es) => {
      let n = 0;
      for (const e of es) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        el.style.setProperty("--d", `${first ? n++ * 0.08 : 0}s`);
        el.classList.add("is-in");
        io.unobserve(el);
      }
      first = false;
    }, { rootMargin: "0px 0px -6% 0px" });
    cards.forEach((c) => io.observe(c));

    if (reduced() || view !== "grid") return () => io.disconnect();
    const loose = matchMedia("(min-width: 1101px)");
    let raf = 0;
    const tick = () => {
      raf = 0;
      const vh = innerHeight;
      for (const c of cards) {
        const r = c.getBoundingClientRect();
        if (r.bottom < -300 || r.top > vh + 300) continue;
        const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh)); // -1 above … 1 below the middle
        const sp = Number(c.dataset.speed || 0);
        c.style.transform = loose.matches && sp ? `translate3d(0,${(p * sp * vh).toFixed(1)}px,0)` : "";
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); };
  }, [list, view]);

  /* ---------- the list: the hovered project's picture follows the pointer ---------- */
  useEffect(() => {
    const el = float.current;
    if (view !== "list" || !el || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
    const move = (e: PointerEvent) => { xTo(e.clientX); yTo(e.clientY); };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, [view]);

  /* ---------- opening a project ---------- */
  const openCase = (id: string, from: Element | null | undefined, e?: MouseEvent) => {
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey)) return; // a new tab or window keeps the link
    e?.preventDefault();
    if (busy.current) return;
    busy.current = true;
    const r = from?.getBoundingClientRect() ?? null;
    const seen = r && r.width > 4 && r.bottom > 0 && r.top < innerHeight ? r : null;
    setOpen((o) => ({ id, from: seen, how: o ? "swap" : "open" }));
    setUrl(id, filter);
  };

  /* the case's own smooth scroll (the page's is stopped under it); a new one per project, its height changes */
  useEffect(() => {
    if (!open || !scroller.current || reduced()) return;
    const sc = scroller.current;
    const l = new Lenis({ wrapper: sc, content: sc.firstElementChild as HTMLElement, lerp: 0.1, smoothWheel: true });
    const raf = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(raf);
    return () => { gsap.ticker.remove(raf); l.destroy(); };
  }, [open]);

  useLayoutEffect(() => {
    if (!open || !cur) return;
    const root = caseEl.current!, sc = scroller.current!, h = hero.current;
    lenis()?.stop();
    sc.scrollTop = 0;
    const bg = root.querySelector<HTMLElement>(".wk-case-bg")!;
    const words = root.querySelectorAll<HTMLElement>(".wk-a");
    const lines = root.querySelectorAll<HTMLElement>(".wk-line > span");
    index.current?.querySelector<HTMLElement>(`[data-id="${cur.id}"] .wk-frame`)?.classList.add("is-away");
    root.querySelector<HTMLElement>(".wk-back")?.focus({ preventScroll: true });
    const done = () => { busy.current = false; };
    if (h) gsap.set(h, { clearProps: "transform,opacity" });
    if (open.how === "instant" || reduced()) {
      gsap.set(bg, { opacity: 1 });
      done();
      return;
    }
    const tl = gsap.timeline({ onComplete: done });
    gsap.set(words, { opacity: 0, y: 36 });
    gsap.set(lines, { yPercent: 115 });
    if (open.how === "open") tl.fromTo(bg, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "power2.inOut" }, 0);
    else gsap.set(bg, { opacity: 1 });
    if (h && open.from) {
      const to = h.getBoundingClientRect(), f = open.from;
      gsap.set(h, { transformOrigin: "0 0", x: f.left - to.left, y: f.top - to.top, scaleX: f.width / to.width, scaleY: f.height / to.height });
      tl.to(h, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 1.15, ease: "expo.inOut", clearProps: "transform" }, 0);
    } else if (h) {
      tl.fromTo(h, { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 1, ease: "expo.out", clearProps: "transform,opacity" }, 0.25);
    }
    tl.to(lines, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.07 }, 0.55);
    tl.to(words, { opacity: 1, y: 0, duration: 0.9, ease: "expo.out", stagger: 0.05, clearProps: "opacity,transform" }, 0.7);
    return () => {
      tl.kill();
      gsap.set([...words, ...lines], { clearProps: "opacity,transform" });
      done();
    };
  }, [open, cur]);

  /* the site, top to bottom: the capture scrolls inside its window as the page goes by */
  useEffect(() => {
    const sc = scroller.current;
    if (!open || !sc) return;
    const run = () => {
      const s = sc.querySelector<HTMLElement>(".wk-site");
      const img = s?.querySelector<HTMLElement>(".wk-win img");
      const win = s?.querySelector<HTMLElement>(".wk-win-v");
      if (!s || !img || !win) return;
      const r = s.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight)));
      img.style.transform = `translate3d(0,${(-p * Math.max(0, img.offsetHeight - win.offsetHeight)).toFixed(1)}px,0)`;
      const pc = s.querySelector(".wk-pct");
      if (pc) pc.textContent = `${Math.round(p * 100)}%`;
    };
    run();
    sc.addEventListener("scroll", run, { passive: true });
    addEventListener("resize", run);
    return () => { sc.removeEventListener("scroll", run); removeEventListener("resize", run); };
  }, [open]);

  const finish = useCallback(() => {
    index.current?.querySelectorAll(".is-away").forEach((el) => el.classList.remove("is-away"));
    const id = open?.id;
    setOpen(null);
    setUrl(null, filter);
    busy.current = false;
    lenis()?.start();
    requestAnimationFrame(() => index.current?.querySelector<HTMLElement>(`[data-id="${id}"]`)?.focus({ preventScroll: true }));
  }, [open, filter, setUrl]);

  const closeCase = useCallback(() => {
    if (!open || !cur || busy.current) return;
    busy.current = true;
    const root = caseEl.current!, h = hero.current;
    if (reduced()) { finish(); return; }
    /* bring the project's place in the index into view under the case, then glide the picture back to it */
    const card = view === "grid" ? index.current?.querySelector<HTMLElement>(`[data-id="${cur.id}"]`) : null;
    if (card) {
      const r0 = card.getBoundingClientRect();
      if (r0.top < 90 || r0.bottom > innerHeight) {
        const y = Math.max(0, r0.top + scrollY - Math.max(96, (innerHeight - r0.height) / 2));
        lenis()?.scrollTo(y, { immediate: true, force: true });
        scrollTo(0, y);
      }
    }
    const to = card?.querySelector<HTMLElement>(".wk-frame")?.getBoundingClientRect();
    const hr = h?.getBoundingClientRect();
    const tl = gsap.timeline({ onComplete: finish });
    tl.to(root.querySelectorAll(".wk-a, .wk-line > span, .wk-case-rest"), { opacity: 0, duration: 0.35, ease: "power2.in" }, 0);
    if (h && hr && to && to.width && hr.bottom > 0 && hr.top < innerHeight) {
      gsap.set(h, { transformOrigin: "0 0" });
      tl.to(h, { x: to.left - hr.left, y: to.top - hr.top, scaleX: to.width / hr.width, scaleY: to.height / hr.height, duration: 1, ease: "expo.inOut" }, 0.1);
      tl.to(root.querySelector(".wk-case-bg"), { opacity: 0, duration: 0.6, ease: "power2.inOut" }, 0.4);
    } else {
      tl.to(root, { opacity: 0, duration: 0.5, ease: "power2.inOut" }, 0.1);
    }
  }, [open, cur, view, finish]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") closeCase(); };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open, closeCase]);

  const pick = (f: Filter) => { setFilter(f); setHov(-1); setUrl(null, f); };
  const pickView = (v: View) => { setView(v); setHov(-1); };
  const href = (it: Item) => `/work?${filter !== "all" ? `f=${filter}&` : ""}p=${it.id}`;
  /* the index's links: straight to the live site in a new tab when there is one */
  const go = (it: Item, from: () => Element | null | undefined) => it.url
    ? { href: it.url, target: "_blank", rel: "noreferrer" }
    : { href: href(it), onClick: (e: MouseEvent) => openCase(it.id, from(), e) };
  /* places in the loose grid: wide left, narrow right and low, narrow left, wide right; the narrow ones move faster */
  const slot = (i: number) => (filter === "social" ? ["s0", "s1", "s2"][i % 3] : ["a", "b", "c", "d"][i % 4]);
  const speed = (s: string) => (s === "b" || s === "s1" ? -0.09 : s === "c" || s === "s2" ? -0.05 : 0);
  const floatOn = () => float.current?.querySelector(".wk-float-p.is-on");

  return (
    <>
      <Header />
      <Cursor />
      <main className="wk" id="main" ref={index} aria-hidden={open ? true : undefined}>
        <PageOpen at="/work" title="Work" label="Our work" lede="Websites we planned, designed and built in-house. Each one opens live."
          scene={<><Meadow /><span className="sc-open-shade" /></>} />

        <div className="wk-bar">
          <div className="wk-filters" role="group" aria-label="Filter projects">
            {FILTERS.map(([key, l]) => (
              <button key={key} type="button" className="wx-f" aria-pressed={filter === key} onClick={() => pick(key)}>
                {l}<sup>{COUNTS[key]}</sup>
              </button>
            ))}
          </div>
          <div className="wk-views" role="group" aria-label="Show as">
            {(["grid", "list"] as View[]).map((v) => (
              <button key={v} type="button" className="wx-f" aria-pressed={view === v} onClick={() => pickView(v)}>{v === "grid" ? "Grid" : "List"}</button>
            ))}
          </div>
        </div>

        {!list.length ? (
          <div className="wk-empty">
            <p>{EMPTY[filter]}</p>
            <Link className="sc-pill" href="/contact">Tell us what you need <i aria-hidden="true"><Arrow /></i></Link>
          </div>
        ) : view === "grid" ? (
          <div className={`wk-grid${filter === "social" ? " is-soc" : ""}`} key={`g-${filter}`}>
            {list.map((it, i) => {
              const s = slot(i);
              return (
                <a key={it.id} {...go(it, () => index.current?.querySelector(`[data-id="${it.id}"] .wk-frame`))}
                  className={`wk-card s-${s}`} data-id={it.id} data-speed={speed(s)} data-cursor="View project">
                  <span className="wk-frame" style={{ aspectRatio: ar(it) }}>
                    <span className="wk-par"><Cover it={it} high={i < 4} /></span>
                  </span>
                  <span className="wk-cap">
                    <span className="wk-n">{pad(i + 1)}</span>
                    <span className="wk-name">{it.name}</span>
                    <span className="wk-kind">{it.kind}{it.place ? `, ${it.place}` : ""}</span>
                  </span>
                </a>
              );
            })}
          </div>
        ) : (
          <>
            <ol className="wk-list" key={`l-${filter}`} onPointerLeave={() => setHov(-1)}>
              {list.map((it, i) => (
                <li key={it.id}>
                  <a {...go(it, () => (hov === i && floatOn()) || index.current?.querySelector(`[data-id="${it.id}"] .wk-thumb`))}
                    className="wk-row" data-id={it.id} onPointerEnter={(e) => e.pointerType === "mouse" && setHov(i)}>
                    <span className="wk-n">{pad(i + 1)}</span>
                    <span className="wk-thumb" style={{ aspectRatio: ar(it) }}><Cover it={it} /></span>
                    <span className="wk-name">{it.name}</span>
                    <span className="wk-kind">{it.kind}</span>
                    <span className="wk-svc">{it.services}</span>
                    <span className="wk-go" aria-hidden="true"><Arrow /></span>
                  </a>
                </li>
              ))}
            </ol>
            <div className={`wk-float${hov >= 0 ? " is-on" : ""}`} ref={float} aria-hidden="true">
              {list.map((it, i) => (
                <span key={it.id} className={`wk-float-p${i === hov ? " is-on" : ""}`} style={{ aspectRatio: ar(it) }}><Cover it={it} /></span>
              ))}
            </div>
          </>
        )}
      </main>
      <Footer />

      {open && cur && (
        <div className="wk-case" ref={caseEl} role="dialog" aria-modal="true" aria-label={`${cur.name}, the project`}>
          <div className="wk-case-bg" />
          <div className="wk-case-scroll" ref={scroller} data-lenis-prevent>
            <div className="wk-case-in" key={cur.id}>
              <div className="wk-case-bar wk-a">
                <button type="button" className="wk-back" onClick={closeCase}><i aria-hidden="true"><Arrow /></i>All work</button>
                <span className="sc-label">{pad(k + 1)} / {pad(list.length)}</span>
              </div>
              <header className="wk-case-head">
                <div>
                  <p className="sc-label wk-a">[{cur.soc ? "Social media" : cur.services}]</p>
                  <h2 className="wk-case-title"><span className="wk-line"><span>{cur.name}</span></span></h2>
                </div>
                <dl className="wk-meta wk-a">
                  <div><dt>Client</dt><dd>{cur.kind}</dd></div>
                  {cur.place && <div><dt>Place</dt><dd>{cur.place}</dd></div>}
                  <div><dt>{cur.soc ? "Made" : "Services"}</dt><dd>{cur.services}</dd></div>
                  {cur.status && <div><dt>Status</dt><dd>{cur.status}</dd></div>}
                </dl>
              </header>

              <figure className={`wk-hero${cur.soc ? " is-soc" : ""}`} ref={hero}
                style={{ aspectRatio: ar(cur), "--ar": cur.cover ? cur.cover.w / cur.cover.h : 1.6, backgroundImage: cur.cover ? `url(${smallOf(cur.cover.src)})` : undefined } as CSSProperties}>
                {cur.cover
                  ? <Cover it={cur} sizes={HERO_SIZES} high alt={`${cur.name}${cur.soc ? ", social post" : ", the site on screen"}`} />
                  : <span className="wk-private">Behind a sign-in</span>}
              </figure>

              <div className="wk-case-rest">
                <section className="wk-about wk-a">
                  <p className="sc-label">[The project]</p>
                  <div>
                    <p className="wk-lead">{cur.about}</p>
                    {cur.url && <a className="sc-pill" href={cur.url} target="_blank" rel="noreferrer">Visit {cur.urlLabel} <i aria-hidden="true"><Arrow /></i></a>}
                    {!cur.url && !cur.soc && <Link className="sc-pill" href="/contact">Ask for a walkthrough <i aria-hidden="true"><Arrow /></i></Link>}
                  </div>
                </section>

                {cur.site && (
                  <section className="wk-site" aria-label="The site, top to bottom">
                    <div className="wk-site-in">
                      <div className="wk-site-txt">
                        <p className="sc-label">[The site, top to bottom]</p>
                        <p className="wk-site-h">The home page as it is live, every section in order.</p>
                        <span className="wk-pct" aria-hidden="true">0%</span>
                      </div>
                      <div className="wk-win">
                        <div className="wk-win-bar"><i /><i /><i /><span>{cur.urlLabel}</span></div>
                        <div className="wk-win-v">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={cur.site.src} width={cur.site.w} height={cur.site.h} alt={`${cur.name}, the home page from top to bottom`} decoding="async" draggable={false} />
                        </div>
                      </div>
                    </div>
                  </section>
                )}

                {cur.soc && (
                  <section className="wk-posts" aria-label="The posts and reels">
                    {cur.posts.map((m) => (
                      <span key={m.src} className="wk-post" style={{ aspectRatio: `${m.w} / ${m.h}` }}>
                        {m.video
                          ? <CanvasReel src={m.video} poster={m.src} label={`${cur.name} reel`} />
                          // eslint-disable-next-line @next/next/no-img-element
                          : <img src={m.src} width={m.w} height={m.h} alt={`${cur.name}, social post`} loading="lazy" decoding="async" />}
                      </span>
                    ))}
                  </section>
                )}

                {next && (
                  <a className="wk-next" href={href(next)} data-cursor="View project" onClick={(e) => openCase(next.id, e.currentTarget.querySelector(".wk-next-p"), e)}>
                    <span className="wk-next-t">
                      <span className="sc-label">[Next project]</span>
                      <span className="wk-next-name">{next.name}</span>
                      <span className="wk-kind">{next.kind}{next.place ? `, ${next.place}` : ""}</span>
                    </span>
                    <span className="wk-next-p" style={{ aspectRatio: ar(next) }}><Cover it={next} /></span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
