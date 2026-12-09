"use client";

/* (02) What we do: the four pillars as big rows. Hovering a row floods it with its world colour, dims the others
   and brings up the hero's preview card beside the pointer, showing that pillar's real work.
   Each row opens the pillar's page. Copy: PILLARS and STRATEGY (content.ts). */
import { useEffect, useRef } from "react";
import Link from "next/link";
import { PILLARS, STRATEGY } from "@/lib/content";
import { finePointer, follower, reveal } from "./motion";

type Media = { video?: string; poster?: string; site?: string; ask?: string; meta: string };
const MEDIA: Record<string, Media> = {
  brand: { video: "/hero/reels/sc1.mp4", poster: "/hero/posters/sc1.jpg", meta: "Identity, campaigns and content, made in-house." },
  marketing: { video: "/hero/reels/sc7.mp4", poster: "/hero/posters/sc7.jpg", meta: "Social, reels and paid campaigns." },
  digital: { site: "/work/scroll/aurica.webp", meta: "Websites and search, Aurica Ceramica." },
  ai: { ask: "What should run on its own?", meta: "Assistants, follow-ups and reporting." },
};

export default function Pillars() {
  const ref = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const stopReveal = reveal(el);
    if (!finePointer()) return stopReveal;

    const anchor = card.current!;
    const box = anchor.firstElementChild as HTMLElement;
    const f = follower(anchor);
    const rows = [...el.querySelectorAll<HTMLElement>(".pl-row")];
    let current: string | null = null, warmed = false, px = -1, py = -1;
    /* everything the card can show is made ready before the first hover: the image decoded, and each reel loaded and
       played for a moment out of sight, so its decoder is up. Without this the first hover waited for the decode
       and the card stuttered while it chased the pointer. */
    const warm = () => {
      if (warmed) return;
      warmed = true;
      anchor.querySelectorAll<HTMLElement>("[data-src]").forEach((m) => {
        m.setAttribute("src", m.dataset.src!);
        if (m instanceof HTMLImageElement) m.decode().catch(() => {});
        if (m instanceof HTMLVideoElement) {
          m.addEventListener("playing", () => { if (!m.hasAttribute("data-on")) m.pause(); }, { once: true });
          m.play().catch(() => {});
        }
      });
    };
    const show = (k: string | null, row?: HTMLElement) => {
      if (k === current) return;
      current = k;
      anchor.querySelectorAll<HTMLElement>(".hp-media > *").forEach((m) => {
        const on = m.dataset.k === k;
        m.toggleAttribute("data-on", on);
        if (m instanceof HTMLVideoElement) { if (on) m.play().catch(() => {}); else m.pause(); } // no seek back: it would stall and blink
      });
      if (!k || !row) { box.removeAttribute("data-on"); return; }
      box.style.setProperty("--world", getComputedStyle(row).getPropertyValue("--world"));
      box.toggleAttribute("data-ai", k === "ai");
      (box.querySelector(".hp-meta b span") as HTMLElement).textContent = row.dataset.label!;
      (box.querySelector(".hp-meta > span") as HTMLElement).textContent = MEDIA[k].meta;
      box.setAttribute("data-on", "");
    };
    // the reels buffer while the section is still on its way up the screen, so a hover shows them at once
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { warm(); near.disconnect(); } }, { rootMargin: "800px 0px" });
    near.observe(el);
    const offs: Array<() => void> = [];
    rows.forEach((r) => {
      const k = r.dataset.world!;
      const enter = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; px = e.clientX; py = e.clientY; warm(); f.move(px, py, current === null); show(k, r); };
      const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { px = e.clientX; py = e.clientY; f.move(px, py, current === null); show(k, r); } };
      const leave = () => show(null);
      r.addEventListener("pointerenter", enter); r.addEventListener("pointermove", move); r.addEventListener("pointerleave", leave);
      offs.push(() => { r.removeEventListener("pointerenter", enter); r.removeEventListener("pointermove", move); r.removeEventListener("pointerleave", leave); });
    });
    /* scrolling under a still pointer: the card stays at the pointer (it is fixed) and shows whichever row is now under it */
    let sraf = 0;
    const track = (e: PointerEvent) => { if (e.pointerType === "mouse") { px = e.clientX; py = e.clientY; } };
    window.addEventListener("pointermove", track, { passive: true });
    let inView = false;
    const seen = new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (!inView && current) show(null); });
    seen.observe(el);
    const onScroll = () => {
      if (px < 0 || sraf || !inView) return;
      sraf = requestAnimationFrame(() => {
        sraf = 0;
        const row = (document.elementFromPoint(px, py) as Element | null)?.closest<HTMLElement>(".pl-row");
        if (row && el.contains(row)) { f.move(px, py, current === null); show(row.dataset.world!, row); }
        else show(null);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      offs.forEach((o) => o()); f.stop(); stopReveal(); near.disconnect();
      window.removeEventListener("scroll", onScroll); window.removeEventListener("pointermove", track); cancelAnimationFrame(sraf); seen.disconnect();
      anchor.querySelectorAll("video").forEach((v) => v.pause());
    };
  }, []);

  return (
    <section ref={ref} id="services" className="hm pl" data-theme aria-labelledby="pl-title">
      <div className="hm-head" data-in>
        <p className="sc-eyebrow"><b>(02)</b> What we do</p>
        <p className="sc-label hm-head-r">Four pillars, planned together</p>
      </div>

      <div className="pl-intro">
        <h2 id="pl-title" className="sc-display" data-in>Four pillars,<br /><i>one</i> foundation.</h2>
        <div className="pl-aside" data-in>
          <p className="sc-body">{STRATEGY.line} Strategy connects the four, so the brand, the marketing, the website and the systems pull in the same direction.</p>
          <Link className="sc-link" href="/services">All services <i aria-hidden="true">↗</i></Link>
        </div>
      </div>

      <ol className="pl-list">
        {PILLARS.map((p) => (
          <li key={p.key} data-in>
            <Link className="pl-row" href={`/services/${p.slug}`} data-world={p.key} data-label={p.short.toUpperCase()}>
              <span className="pl-fill" aria-hidden="true" />
              <span className="pl-n">{p.n}</span>
              <span className="pl-title">{p.title}</span>
              <span className="pl-line">{p.headline}</span>
              <span className="pl-arrow" aria-hidden="true">↗</span>
            </Link>
          </li>
        ))}
      </ol>

      {/* the hero's preview card (same .hp styles), following the pointer over the rows */}
      <div ref={card} className="hp-anchor" aria-hidden="true">
        <div className="hp">
          <div className="hp-media">
            {Object.entries(MEDIA).map(([k, m]) =>
              m.video ? <video key={k} data-k={k} data-src={m.video} poster={m.poster} muted loop playsInline preload="auto" />
              : m.site ? <img key={k} data-k={k} className="hp-site" data-src={m.site} alt="" decoding="async" />
              : null)}
          </div>
          <p className="hp-ask">{MEDIA.ai.ask}<span className="hp-caret" /></p>
          <p className="hp-meta"><b><i /><span /></b><span /></p>
        </div>
      </div>
    </section>
  );
}
