"use client";

/* (01) The studio, told as a before and after (the visitor's problem first, then the guide: StoryBrand).
   Pinned: four pieces of real work arrive scattered, tilted and grey, each tagged with a different supplier
   ("Agency A", "Agency B"…). As the page scrolls they pull into one straight row, take their world colours,
   get re-tagged as Soconn's four pillars and are joined by one line: one studio instead of four.
   The sentence above swaps from the problem to the answer at the same moment.
   Phones get the same story in a 2 × 2 grid; reduced motion shows the finished state. */
import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap, ScrollTrigger, prefersReduced } from "@/lib/gsap";
import { FOUNDERS, PILLARS } from "@/lib/content";
import { onHeroReady } from "./motion";

const BEFORE = ["Agency A", "Agency B", "A freelancer", "No one"];
/* where each piece starts, relative to its place in the row: [x vw, y vh, rotate deg, scale] */
const SCATTER: Array<[number, number, number, number]> = [
  [14, 14, -13, 0.84], [-12, 4, 9, 0.9], [16, 16, -6, 0.8], [-18, 6, 15, 0.86],
];
const SCATTER_SM: Array<[number, number, number, number]> = [
  [18, 10, -12, 0.84], [-16, -8, 9, 0.88], [14, 8, -7, 0.82], [-18, -10, 14, 0.86],
];

const FLOW = ["New enquiry", "Answered", "Follow-up sent", "In the report"];

function Media({ k }: { k: string }) {
  if (k === "brand") return <video className="sd-vid" src="/hero/reels/sc1.mp4" poster="/hero/posters/sc1.jpg" muted loop playsInline preload="none" />;
  if (k === "marketing") return <img src="/work/social/moi/01.webp" alt="" loading="lazy" decoding="async" />;
  if (k === "digital") return <img className="sd-site" src="/work/scroll/aurica.webp" alt="" loading="lazy" decoding="async" />;
  return (
    <ol className="sd-flow" aria-hidden="true">
      {FLOW.map((f, i) => <li key={f} style={{ "--n": i } as React.CSSProperties}><i />{f}</li>)}
    </ol>
  );
}

export default function Studio() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const vids = [...el.querySelectorAll("video")];
    if (prefersReduced()) { el.classList.add("is-done", "is-static"); return; }
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add({ wide: "(min-width: 760px)", narrow: "(max-width: 759px)" }, (c) => {
        const pieces = gsap.utils.toArray<HTMLElement>(".sd-piece", el);
        const from = c.conditions!.wide ? SCATTER : SCATTER_SM;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el, start: "top top", end: () => "+=" + innerHeight * 1.6, pin: true, scrub: 0.7, invalidateOnRefresh: true,
            onUpdate: (s) => el.classList.toggle("is-done", s.progress > 0.62),
          },
        });
        pieces.forEach((p, i) => {
          const [x, y, r, sc] = from[i];
          tl.fromTo(p, { x: () => (x * innerWidth) / 100, y: () => (y * innerHeight) / 100, rotate: r, scale: sc },
            { x: 0, y: 0, rotate: 0, scale: 1, duration: 1, ease: "power2.inOut" }, i * 0.06);
          tl.fromTo(p.querySelector(".sd-tint"), { opacity: 0.72 }, { opacity: 0, duration: 0.5 }, 0.55 + i * 0.05);
        });
        // the problem leaves word by word, the answer rises in its place
        tl.to(el.querySelectorAll(".sd-a .sd-w > span"), { yPercent: -110, stagger: 0.012, duration: 0.3 }, 0.38);
        // (y: 0 clears the CSS start position, which GSAP would otherwise keep as a pixel offset)
        tl.fromTo(el.querySelectorAll(".sd-b .sd-w > span"), { y: 0, yPercent: 110 }, { y: 0, yPercent: 0, stagger: 0.012, duration: 0.3 }, 0.62);
        tl.fromTo(el.querySelector(".sd-line"), { scaleX: 0 }, { scaleX: 1, duration: 0.5 }, 0.9);
        tl.fromTo(el.querySelectorAll(".sd-foot > *"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.3 }, 1.05);
        tl.to({}, { duration: 0.25 });
      });
      ScrollTrigger.create({
        trigger: el, start: "top bottom", end: "bottom top",
        onToggle: (s) => vids.forEach((v) => (s.isActive ? v.play().catch(() => {}) : v.pause())),
      });
    }, el);
    const off = onHeroReady(() => ScrollTrigger.refresh());
    return () => { ctx.revert(); off(); vids.forEach((v) => v.pause()); };
  }, []);

  const words = (s: string) =>
    s.split(" ").map((w, i) => (
      <span key={i} className="sd-w"><span>{w.startsWith("_") ? <i>{w.slice(1)}</i> : w}</span></span>
    ));

  return (
    <section ref={ref} id="studio" className="hm sd" data-theme aria-labelledby="sd-title">
      <div className="sd-stage">
        <div className="hm-head">
          <p className="sc-eyebrow"><b>(01)</b> The studio</p>
          <p className="sc-label hm-head-r">Mumbai · one team, four disciplines</p>
        </div>

        <h2 id="sd-title" className="sd-copy sc-statement">
          <span className="sd-a" aria-hidden="true">{words("A brand from one agency, posts from another, a website from a third. _Nothing quite matches.")}</span>
          <span className="sd-b">{words("Soconn is one studio for all four, planned together and built _under _one _roof.")}</span>
        </h2>

        <div className="sd-board">
          <span className="sd-line" aria-hidden="true" />
          {PILLARS.map((p, i) => (
            <div className="sd-piece" key={p.key} data-world={p.key}>
              <div className={`sd-media sd-media-${p.key}`}>
                <Media k={p.key} />
                <span className="sd-tint" aria-hidden="true" />
              </div>
              <p className="sd-tag">
                <span className="sd-tag-a" aria-hidden="true">{BEFORE[i]}</span>
                <span className="sd-tag-b"><i />{p.n} {p.short}</span>
              </p>
            </div>
          ))}
        </div>

        <div className="sd-foot">
          <p className="sd-founders"><span className="sc-label">Founded by</span> {FOUNDERS.slice(0, -1).join(", ")} and {FOUNDERS[FOUNDERS.length - 1]}</p>
          <Link className="sc-link" href="/about">About the studio <i aria-hidden="true">↗</i></Link>
        </div>
      </div>
    </section>
  );
}
