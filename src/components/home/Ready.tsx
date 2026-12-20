"use client";

/* The last word before the footer, its motion matched to dzinrstudio.com (frame by frame from the user's recording),
   its words Soconn's own (user ask 2026-12-14: DZINR's line felt copied). On the footer's night ground, one upright
   line, "Ideas are easy. Let's ship yours." (the second line hands the reader straight to the footer's Let's talk). The band holds while the scroll slides the line straight
   across: it starts just off the right edge, so the letters come in one by one at the edge, crosses the screen and
   leaves at the left; then a beat of empty ground and the band lets go into the footer.
   Each letter's lift depends only on where it is on screen: as on DZINR it is thrown straight up or down (no sideways
   move, barely a tilt, neighbours often the same way) at the right edge and is back on the baseline a little past the
   middle. Words keep a full space between them, so a thrown last letter never reads as part of the next word.
   So scrolling back plays it exactly in reverse.
   With reduced motion it is simply the line. */
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, prefersReduced } from "@/lib/gsap";
import { onHeroReady } from "./motion";

const TEXT = "Ideas are easy. Let’s ship yours.";
const LEAD = 0.04, TRAIL = 0.06; // empty ground before the first letter enters and after the last one leaves

export default function Ready() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current!;
    if (prefersReduced()) { el.classList.add("is-still"); return; }
    const stage = el.querySelector<HTMLElement>(".rd-stage")!;
    const line = el.querySelector<HTMLElement>(".rd-line")!;
    const chars = [...line.querySelectorAll<HTMLElement>("span")];
    // each letter's own throw, fixed so it moves the same way every time: up or down by 0.1–0.45 em (read off the
    // reference: "nd" both low, "S" high, "y" high, "o" low), with at most a 4° tilt
    const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const throwOf = chars.map((_, i) => ({
      y: (hash(i + 7) < 0.45 ? -1 : 1) * (0.1 + 0.35 * hash(i)), // em
      r: (hash(i + 50) * 2 - 1) * 4, // deg
    }));
    let vw = 0, lw = 0, mids: number[] = [];
    const measure = () => {
      vw = stage.clientWidth;
      lw = line.scrollWidth;
      mids = chars.map((c) => c.offsetLeft + c.offsetWidth / 2);
    };
    const last: string[] = [];
    const draw = (p: number) => {
      const q = Math.min(1, Math.max(0, (p - LEAD) / (1 - LEAD - TRAIL)));
      const x = vw * 1.03 - q * (vw * 1.03 + lw); // starts just clear of the right edge, ends just clear of the left
      line.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      chars.forEach((ch, i) => {
        const s = (x + mids[i]) / vw; // the letter's place on screen, 0 = left edge, 1 = right edge
        const f0 = Math.min(1, Math.max(0, (s - 0.55) / 0.45));
        const f = f0 * f0 * (3 - 2 * f0); // fully thrown at the right edge, settled a little past the middle (reference)
        const v = f < 0.002 ? "" : `translate3d(0,${(throwOf[i].y * f).toFixed(3)}em,0) rotate(${(throwOf[i].r * f).toFixed(2)}deg)`;
        if (last[i] === v) return;
        last[i] = v;
        ch.style.transform = v;
      });
    };
    const state = { p: 0 };
    measure();
    draw(0);
    const ctx = gsap.context(() => {
      gsap.to(state, {
        p: 1, ease: "none",
        scrollTrigger: {
          // the scroll moves the line at about 1.6 px across for every px down
          trigger: stage, start: "top top", end: () => "+=" + Math.round((innerWidth + line.scrollWidth) / 1.6 / (1 - LEAD - TRAIL)),
          pin: true, scrub: true, refreshPriority: 1,
          invalidateOnRefresh: true, onRefresh: () => { measure(); draw(state.p); },
        },
        onUpdate: () => draw(state.p),
      });
    }, el);
    const offHero = onHeroReady(() => { measure(); draw(state.p); ScrollTrigger.sort(); ScrollTrigger.refresh(); });
    document.fonts?.ready.then(() => { measure(); draw(state.p); ScrollTrigger.sort(); ScrollTrigger.refresh(); });
    return () => { offHero(); ctx.revert(); };
  }, []);

  return (
    <section ref={ref} className="rd" data-theme>
      <div className="rd-stage">
        <h2 className="rd-line" aria-label={TEXT}>
          {[...TEXT].map((ch, i) => (
            <span key={i} aria-hidden="true" className={ch === " " ? "rd-sp" : undefined}>{ch === " " ? "\u00a0" : ch}</span>
          ))}
        </h2>
      </div>
    </section>
  );
}
