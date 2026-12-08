"use client";

/* (01) The studio: who Soconn is, in one big paragraph that lights up word by word as it scrolls through,
   with the four pillars marked in their world colours and two small windows onto real work between the words.
   Copy: POSITIONING (content.ts). */
import { Fragment, useEffect, useRef } from "react";
import Link from "next/link";
import { gsap, ScrollTrigger, prefersReduced } from "@/lib/gsap";
import { FOUNDERS, POSITIONING } from "@/lib/content";
import { onHeroReady, reveal } from "./motion";

type Part = string | { mark: string; world: string } | { chip: "reel" | "site" };
const TEXT: Part[] = [
  "Soconn is a creative and digital growth studio in Mumbai.", { chip: "reel" },
  "We bring strategy, creativity, marketing and", { mark: "technology", world: "digital" }, { chip: "site" },
  "together to help businesses build", { mark: "stronger brands,", world: "brand" },
  "reach", { mark: "the right audiences", world: "marketing" },
  "and", { mark: "operate smarter.", world: "ai" },
];

export default function Studio() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const stopReveal = reveal(el);
    el.classList.add("is-js");
    const vids = [...el.querySelectorAll("video")];
    if (prefersReduced()) {
      el.classList.add("is-static");
      return stopReveal;
    }
    const ctx = gsap.context(() => {
      const p = el.querySelector(".st-par")!;
      const tl = gsap.timeline({ scrollTrigger: { trigger: p, start: "top 82%", end: "bottom 48%", scrub: 0.6 } });
      p.querySelectorAll<HTMLElement>(".st-w, .st-chip, .st-mark").forEach((n, i) => {
        if (n.classList.contains("st-mark")) {
          // the phrase lights up, then its marker wipes in and the words take the world's "on" colour
          const words = n.querySelectorAll(".st-w");
          const at = (i + words.length) * 0.5;
          tl.to(n, { "--fill": "100%", duration: 1.4, ease: "power2.out" }, at);
          tl.to(n, { "--lit": 1, duration: 0.6 }, at + 0.3);
        } else if (n.classList.contains("st-chip")) {
          tl.fromTo(n, { opacity: 0.12, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1.2, ease: "back.out(1.6)" }, i * 0.5);
        } else tl.to(n, { opacity: 1, duration: 0.5 }, i * 0.5);
      });
      // reels play only while the paragraph is on screen
      ScrollTrigger.create({
        trigger: p, start: "top bottom", end: "bottom top",
        onToggle: (s) => vids.forEach((v) => (s.isActive ? v.play().catch(() => {}) : v.pause())),
      });
    }, el);
    const off = onHeroReady(() => ScrollTrigger.refresh());
    return () => { ctx.revert(); off(); stopReveal(); vids.forEach((v) => v.pause()); };
  }, []);

  const words = (s: string) => s.split(" ").map((w, i) => <Fragment key={i}>{i > 0 && " "}<span className="st-w">{w}</span></Fragment>);

  return (
    <section ref={ref} id="studio" className="hm st" data-theme aria-labelledby="st-title">
      <div className="hm-head" data-in>
        <p className="sc-eyebrow"><b>(01)</b> The studio</p>
        <p className="sc-label hm-head-r">{POSITIONING.line}</p>
      </div>

      <h2 id="st-title" className="sr-only">The studio</h2>
      <p className="st-par sc-statement">
        {TEXT.map((t, i) => {
          const sep = i > 0 ? " " : null;
          if (typeof t === "string") return <Fragment key={i}>{sep}{words(t)}</Fragment>;
          if ("mark" in t)
            return (
              <Fragment key={i}>{sep}<span className="st-mark" data-world={t.world}>{words(t.mark)}</span></Fragment>
            );
          return (
            <Fragment key={i}>{sep}<span className={`st-chip st-chip-${t.chip}`} aria-hidden="true">
              {t.chip === "reel"
                ? <video src="/hero/reels/sc3.mp4" poster="/hero/posters/sc3.jpg" muted loop playsInline preload="none" />
                : <img src="/work/scroll/aurica.webp" alt="" loading="lazy" decoding="async" />}
            </span></Fragment>
          );
        })}
      </p>

      <div className="st-foot">
        <div className="st-founders" data-in>
          <p className="sc-label">Founded by</p>
          <p className="sc-h3">{FOUNDERS.slice(0, -1).join(", ")} and {FOUNDERS[FOUNDERS.length - 1]}</p>
        </div>
        <p className="st-note sc-body" data-in>{POSITIONING.short}</p>
        <Link className="sc-link st-more" href="/about" data-in>About the studio <i aria-hidden="true">↗</i></Link>
      </div>
    </section>
  );
}
