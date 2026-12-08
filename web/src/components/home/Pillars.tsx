"use client";

/* (02) What we do: each pillar is a full card in its world colour, the same colours as the hero sentence.
   On wide screens the cards are stacked: each one slides up over the last, which sinks back and darkens,
   so one pillar holds the screen at a time (one idea per screen). Each card carries live work:
   Brand a fan of reels, Marketing a fan of posts, Digital a website scrolling in a browser,
   AI a workflow ticking through. The work leans toward the pointer and the fans open on hover.
   Copy: PILLARS and STRATEGY (content.ts). */
import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { gsap, ScrollTrigger, prefersReduced } from "@/lib/gsap";
import { PILLARS, STRATEGY } from "@/lib/content";
import { finePointer, onHeroReady, reveal } from "./motion";

const FAN: Record<string, Array<{ src: string; video?: string }>> = {
  brand: [
    { src: "/hero/posters/sc3.jpg", video: "/hero/reels/sc3.mp4" },
    { src: "/hero/posters/sc1.jpg", video: "/hero/reels/sc1.mp4" },
    { src: "/hero/posters/sc5.jpg", video: "/hero/reels/sc5.mp4" },
  ],
  marketing: [
    { src: "/work/social/teddy/01.webp" },
    { src: "/work/social/moi/01.webp" },
    { src: "/work/social/hifab/01.webp" },
  ],
};
const FLOW = [
  ["New enquiry on WhatsApp", "09:41"], ["Answered by the assistant", "09:41"], ["Lead added to the CRM", "09:42"],
  ["Follow-up sent", "Day 2"], ["Counted in the monthly report", "Day 30"],
];

function Work({ k }: { k: string }) {
  if (FAN[k])
    return (
      <div className="wd-fan">
        {FAN[k].map((m, i) => (
          <figure key={i} className="wd-leaf" style={{ "--i": i - 1 } as CSSProperties}>
            {m.video
              ? <video data-src={m.video} poster={m.src} muted loop playsInline preload="none" />
              : <img src={m.src} alt="" loading="lazy" decoding="async" />}
          </figure>
        ))}
      </div>
    );
  if (k === "digital")
    return (
      <div className="wd-browser">
        <div className="wd-chrome" aria-hidden="true"><i /><i /><i /><span>auricaceramica.com</span></div>
        <div className="wd-view"><img src="/work/scroll/aurica.webp" alt="" loading="lazy" decoding="async" /></div>
      </div>
    );
  return (
    <div className="wd-system">
      <p className="wd-sys-h"><span className="sc-label">Automation</span><span className="wd-live"><i />Running</span></p>
      <ol>
        {FLOW.map(([t, w], i) => <li key={t} style={{ "--n": i } as CSSProperties}><i /><span>{t}</span><small>{w}</small></li>)}
      </ol>
    </div>
  );
}

export default function Pillars() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const stopReveal = reveal(el);
    const cards = [...el.querySelectorAll<HTMLElement>(".wd-card")];
    const ctx = gsap.context(() => {
      // reels load and play only while their card is on screen
      cards.forEach((c) => {
        const vids = [...c.querySelectorAll<HTMLVideoElement>("video[data-src]")];
        ScrollTrigger.create({
          trigger: c, start: "top 90%", end: "bottom 10%",
          onToggle: (s) => vids.forEach((v) => {
            if (s.isActive) { if (!v.src) v.src = v.dataset.src!; v.play().catch(() => {}); } else v.pause();
          }),
          onEnter: () => c.classList.add("is-on"), onEnterBack: () => c.classList.add("is-on"),
        });
      });
      if (prefersReduced()) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px) and (min-height: 600px)", () => {
        // each card sinks back and darkens as the next one slides over it
        cards.slice(0, -1).forEach((c, i) => {
          const next = cards[i + 1];
          gsap.to(c.querySelector(".wd-inner"), {
            scale: 0.9, ease: "none",
            scrollTrigger: { trigger: next, start: "top bottom", end: "top 90px", scrub: true },
          });
          gsap.to(c.querySelector(".wd-shade"), {
            opacity: 0.55, ease: "none",
            scrollTrigger: { trigger: next, start: "top bottom", end: "top 90px", scrub: true },
          });
        });
      });
    }, el);

    /* the work leans toward the pointer */
    const offs: Array<() => void> = [];
    if (finePointer() && !prefersReduced()) {
      cards.forEach((c) => {
        const w = c.querySelector<HTMLElement>(".wd-work")!;
        gsap.set(w, { transformPerspective: 1000 });
        const rx = gsap.quickTo(w, "rotateX", { duration: 0.6, ease: "power3" });
        const ry = gsap.quickTo(w, "rotateY", { duration: 0.6, ease: "power3" });
        const move = (e: PointerEvent) => {
          const r = c.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 10);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
        };
        const leave = () => { rx(0); ry(0); };
        c.addEventListener("pointermove", move); c.addEventListener("pointerleave", leave);
        offs.push(() => { c.removeEventListener("pointermove", move); c.removeEventListener("pointerleave", leave); });
      });
    }
    const off = onHeroReady(() => ScrollTrigger.refresh());
    return () => { ctx.revert(); off(); stopReveal(); offs.forEach((o) => o()); el.querySelectorAll("video").forEach((v) => v.pause()); };
  }, []);

  return (
    <section ref={ref} id="services" className="hm wd" data-theme aria-labelledby="wd-title">
      <div className="hm-head" data-in>
        <p className="sc-eyebrow"><b>(02)</b> What we do</p>
        <p className="sc-label hm-head-r">Four pillars, planned together</p>
      </div>

      <div className="wd-intro">
        <h2 id="wd-title" className="sc-display" data-in>Four pillars,<br /><i>one</i> foundation.</h2>
        <div className="wd-aside" data-in>
          <p className="sc-body">{STRATEGY.line} Strategy connects the four, so the brand, the marketing, the website and the systems pull in the same direction.</p>
          <Link className="sc-link" href="/services">All services <i aria-hidden="true">↗</i></Link>
        </div>
      </div>

      <div className="wd-stack">
        {PILLARS.map((p, i) => (
          <article key={p.key} className="wd-card" data-world={p.key} style={{ "--i": i } as CSSProperties} aria-labelledby={`wd-${p.key}`}>
            <div className="wd-inner">
              <div className="wd-text">
                <p className="wd-top"><span>{p.n} / {String(PILLARS.length).padStart(2, "0")}</span><span>{p.title}</span></p>
                <h3 id={`wd-${p.key}`} className="wd-head">{p.headline}</h3>
                <p className="wd-copy">{p.copy}</p>
                <ul className="wd-get" aria-label="What you receive">
                  {p.receive.map((r) => <li key={r}>{r}</li>)}
                </ul>
                <Link className="sc-link wd-more" href={`/services/${p.slug}`}>Explore {p.title} <i aria-hidden="true">↗</i></Link>
              </div>
              <div className="wd-work" aria-hidden="true"><Work k={p.key} /></div>
              <span className="wd-shade" aria-hidden="true" />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
