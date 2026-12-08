"use client";

/* (03) How we work: the hero's sky comes back as a rounded frame that opens as it arrives, then holds while the
   five steps slide past as white cards over the cloud bank (pinned, scrubbed). Phones and reduced motion get
   the same cards stacked, without the pin. Copy: PROCESS and STRATEGY (content.ts). */
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { PROCESS, STRATEGY } from "@/lib/content";
import SkyFrame from "./SkyFrame";
import { onHeroReady, reveal, skyMotion } from "./motion";

const pad = (n: number) => String(n).padStart(2, "0");

export default function Process() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const stopReveal = reveal(el);
    const ctx = gsap.context(() => {
      skyMotion(el);
      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
        const sky = el.querySelector<HTMLElement>(".sc-sky")!;
        const inner = el.querySelector<HTMLElement>(".pr-in")!;
        const track = el.querySelector<HTMLElement>(".pr-track")!;
        const cur = el.querySelector<HTMLElement>(".pr-cur")!;
        const cards = [...track.querySelectorAll<HTMLElement>(".pr-card")];
        const dist = () => Math.max(0, track.scrollWidth - sky.clientWidth + 2 * parseFloat(getComputedStyle(inner).paddingLeft));
        // the frame opens from a smaller window, as the hero's world frame does
        gsap.fromTo(sky, { clipPath: "inset(7% 6% 0% 6% round 28px)" }, {
          clipPath: "inset(0% 0% 0% 0% round 28px)", ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: true },
        });
        gsap.fromTo(cards, { y: 80, rotate: (i) => (i % 2 ? 3 : -3) }, {
          y: 0, rotate: 0, ease: "none", stagger: 0.06,
          scrollTrigger: { trigger: el, start: "top 80%", end: "top top", scrub: true },
        });
        gsap.to(track, {
          x: () => -dist(), ease: "none",
          scrollTrigger: {
            trigger: el, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true,
            onUpdate: (s) => { cur.textContent = pad(1 + Math.min(PROCESS.length - 1, Math.floor(s.progress * PROCESS.length))); },
          },
        });
      });
    }, el);
    const off = onHeroReady(() => ScrollTrigger.refresh());
    return () => { ctx.revert(); off(); stopReveal(); };
  }, []);

  return (
    <section ref={ref} id="process" className="hm pr" data-theme aria-labelledby="pr-title">
      <SkyFrame className="pr-sky">
        <div className="pr-in">
          <p className="pr-count" aria-hidden="true"><span className="pr-cur">01</span> / {pad(PROCESS.length)}</p>
          <ol className="pr-track">
            {/* the heading rides in the track as its first panel, so the cards get the frame's full height */}
            <li className="pr-head">
              <p className="sc-eyebrow pr-eyebrow"><b>(03)</b> How we work</p>
              <h2 id="pr-title" className="sc-display">From the first call to <i>what goes live.</i></h2>
              <p className="pr-lede">Every engagement runs on the same five steps. Scroll to walk through them.</p>
            </li>
            {PROCESS.map((s, i) => (
              <li className="pr-card" key={s.n}>
                <div className="pr-card-top">
                  <span className="sc-label">Step {s.n}</span>
                  <span className="pr-bar" aria-hidden="true">
                    {PROCESS.map((_, j) => <i key={j} data-on={j <= i ? "" : undefined} />)}
                  </span>
                </div>
                <h3 className="pr-title">{s.title}</h3>
                <p className="pr-copy">{s.copy}</p>
                <ul className="pr-out">
                  {s.out.map((o) => <li key={o}>{o}</li>)}
                </ul>
              </li>
            ))}
            <li className="pr-card pr-end">
              <p className="pr-end-line">{STRATEGY.line}</p>
              <a className="sc-pill" href="#contact" data-contact data-world="brand">Start a project <i aria-hidden="true">↗</i></a>
            </li>
          </ol>
        </div>
      </SkyFrame>
    </section>
  );
}
