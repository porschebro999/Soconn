"use client";

/* Selected work (after the reference): an oval carousel of thin upright cards,
   seen from slightly above and turning slowly. Hover any card and a large
   preview of that project floats by the cursor; click opens the live site.
   Touch: first tap previews (with a Visit button), the button opens the site.
   The index underneath mirrors everything for keyboard and screen readers. */
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, X } from "lucide-react";
import { gsap, prefersReduced } from "@/lib/gsap";
import { PROJECTS, type Project } from "@/lib/content";

const imagesOf = (p: Project) =>
  [p.main?.src, p.second && !p.second.tall ? p.second.src : undefined, ...(p.phones ?? [])].filter(Boolean) as string[];
const previewOf = (p: Project) => (p.device === "mobile" ? p.phones?.[0] : p.main?.src);

/* ring of ~40 cards cycling through every project's screens */
const CARDS = (() => {
  const out: { p: number; src?: string }[] = [];
  const pools = PROJECTS.map(imagesOf);
  let k = 0;
  while (out.length < 40) {
    const pi = k % PROJECTS.length;
    const pool = pools[pi];
    out.push({ p: pi, src: pool.length ? pool[Math.floor(k / PROJECTS.length) % pool.length] : undefined });
    k++;
  }
  return out;
})();
const N = CARDS.length;

type Lenisish = { velocity?: number };

export default function Work() {
  const ref = useRef<HTMLElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const prevRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [touchPick, setTouchPick] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isTouch = useRef(false);
  const active = touchPick ?? hover;
  const live = useMemo(() => PROJECTS.filter((x) => x.status === "Delivered").length, []);

  /* spin: slow auto-rotation + page scroll velocity + drag; eased */
  useEffect(() => {
    const el = ref.current!;
    const ring = ringRef.current!;
    const reduce = prefersReduced();
    let spin = 0, vel = 0, tilt = 0, ttilt = 0, raf = 0, last = performance.now(), visible = false;
    let dragging = false, lx = 0, moved = 0;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: "100px" });
    io.observe(el);
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (visible) {
        const lv = (window.__lenis as unknown as Lenisish | null)?.velocity ?? 0;
        if (!dragging) vel += (lv * 0.9 - vel) * (1 - Math.exp(-dt * 3));
        const hoverSlow = hoverRef.current !== null ? 0.25 : 1;
        spin += ((reduce ? 0 : 7) * hoverSlow + vel * 6) * dt;
        tilt += (ttilt - tilt) * (1 - Math.exp(-dt * 4));
        // tilted 'bracelet' orbit that threads through the title (no z-offset, so it passes in front of and behind it)
        ring.style.transform = `rotateZ(-14deg) rotateX(${-20 + tilt}deg) rotateY(${spin}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const stage = el.querySelector(".wk3-stage") as HTMLElement;
    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      ttilt = ((e.clientY - r.top) / r.height - 0.5) * -8;
      if (dragging) { const dx = e.clientX - lx; lx = e.clientX; moved += Math.abs(dx); spin += dx * 0.18; vel = dx * 0.4; }
    };
    const onDown = (e: PointerEvent) => { isTouch.current = e.pointerType !== "mouse"; dragging = true; lx = e.clientX; moved = 0; };
    const onUp = () => { dragging = false; movedRef.current = moved; };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  const hoverRef = useRef<number | null>(null);
  const movedRef = useRef(0);
  useEffect(() => { hoverRef.current = active; }, [active]);

  /* floating preview follows the cursor (desktop) */
  useEffect(() => {
    const pv = prevRef.current;
    if (!pv || !matchMedia("(pointer: fine)").matches) return;
    const xTo = gsap.quickTo(pv, "x", { duration: 0.55, ease: "power3" });
    const yTo = gsap.quickTo(pv, "y", { duration: 0.55, ease: "power3" });
    const move = (e: PointerEvent) => {
      const w = pv.offsetWidth, h = pv.offsetHeight;
      const x = Math.min(window.innerWidth - w - 20, e.clientX + 28);
      const y = Math.min(window.innerHeight - h - 20, Math.max(20, e.clientY - h * 0.5));
      xTo(x); yTo(y);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [mounted]);

  /* intro: cards deal in around the ring */
  useEffect(() => {
    const el = ref.current!;
    if (prefersReduced()) return;
    const ctx = gsap.context(() => {
      // opacity only: each card's transform holds its place on the ring
      // explicit end value: the card's CSS opacity transition would otherwise be read as the target
      gsap.fromTo(".wk3-card", { opacity: 0 }, {
        opacity: 1, duration: 0.9, ease: "power2.out", stagger: { each: 0.025, from: "random" },
        clearProps: "opacity",
        scrollTrigger: { trigger: el, start: "top 70%" },
      });
      gsap.from(".wk3-rise", { y: 30, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.08, scrollTrigger: { trigger: el, start: "top 75%" } });
    }, el);
    return () => ctx.revert();
  }, []);

  const open = (i: number) => window.open(PROJECTS[i].url, "_blank", "noopener,noreferrer");
  const onCardClick = (i: number) => {
    if (movedRef.current > 8) return; // that was a drag
    if (isTouch.current) setTouchPick(i);
    else open(i);
  };

  const ap = active !== null ? PROJECTS[active] : null;

  return (
    <section id="work" data-theme="light" className="wk3" ref={ref} aria-labelledby="work-title">
      <div className="wk3-top wrap">
        <div className="wk3-rise">
          <span className="eyebrow">(02) Selected work</span>
          <h2 id="work-title" className="wk3-title">
            Websites we’ve <em>shipped</em>, and the ones on the bench.
          </h2>
        </div>
        <p className="wk3-hint wk3-rise" aria-hidden="true">
          {ap ? (
            <>
              <b>{ap.name}</b> · {ap.category}
            </>
          ) : (
            <><span className="wk3-hint-fine">Hover a project · click to visit</span><span className="wk3-hint-touch">Tap a project to preview</span></>
          )}
        </p>
      </div>

      <div className="wk3-stage" onPointerLeave={() => setHover(null)}>
        <div className="wk3-scene">
        <p className="wk3-word" aria-hidden="true">
          <span>Selected</span>
          <span>Work</span>
        </p>
        <div className={`wk3-ring ${active !== null ? "has-active" : ""}`} ref={ringRef}>
          {CARDS.map((c, i) => {
            const p = PROJECTS[c.p];
            return (
              <button
                key={i}
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                className={`wk3-card ${active === c.p ? "is-active" : ""}`}
                style={{ transform: `rotateY(${(i * 360) / N}deg) translateZ(var(--r))` }}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHover(c.p)}
                onClick={() => onCardClick(c.p)}
              >
                {c.src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.src} alt="" loading="lazy" decoding="async" draggable={false} />
                ) : (
                  <span className="wk3-private">{p.name.split(" ")[0]}<em>3D</em></span>
                )}
              </button>
            );
          })}
        </div>
        </div>
      </div>

      {/* preview + sheet render at the top of the page so later sections never cover them */}
      {mounted && createPortal(<>
      <div className={`wk3-preview ${hover !== null && touchPick === null ? "on" : ""}`} ref={prevRef} aria-hidden="true">
        {ap && (
          <>
            <div className={`wk3-pv-img ${ap.device === "mobile" ? "is-phone" : ""}`}>
              {previewOf(ap) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewOf(ap)} alt="" />
              ) : (
                <span className="wk3-private big">FORME<em>3D</em></span>
              )}
            </div>
            <div className="wk3-pv-meta">
              <span>{String((active ?? 0) + 1).padStart(2, "0")} — {ap.name}</span>
              <span className={ap.status === "Delivered" ? "is-live" : "is-dev"}>{ap.status === "Delivered" ? "Live" : "In development"} ↗</span>
            </div>
          </>
        )}
      </div>

      <div className={`wk3-sheet ${touchPick !== null ? "on" : ""}`} role="dialog" aria-label="Project preview" aria-hidden={touchPick === null}>
        {touchPick !== null && (
          <>
            <button className="wk3-close" onClick={() => setTouchPick(null)} aria-label="Close preview"><X size={18} /></button>
            <div className={`wk3-pv-img ${PROJECTS[touchPick].device === "mobile" ? "is-phone" : ""}`}>
              {previewOf(PROJECTS[touchPick]) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewOf(PROJECTS[touchPick])} alt="" />
              ) : (
                <span className="wk3-private big">FORME<em>3D</em></span>
              )}
            </div>
            <p className="wk3-sheet-name">{PROJECTS[touchPick].name}</p>
            <p className="wk3-sheet-cat">{PROJECTS[touchPick].category} · {PROJECTS[touchPick].status}</p>
            <a className="wk3-visit" href={PROJECTS[touchPick].url} target="_blank" rel="noopener noreferrer">
              Visit site <ArrowUpRight size={15} aria-hidden />
            </a>
          </>
        )}
      </div>

      </>, document.body)}

      <div className="wk3-index wrap">
        <span className="eyebrow">{live} live · {PROJECTS.length - live} in development</span>
        <ul>
          {PROJECTS.map((p, i) => (
            <li key={p.id}>
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className={active === i ? "is-active" : ""}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
              >
                <i className={p.status === "Delivered" ? "is-live" : "is-dev"} aria-hidden="true" />
                {p.name}
                <span className="sr-only">, {p.category}, {p.status} (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
