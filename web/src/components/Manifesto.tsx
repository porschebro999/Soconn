"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, SplitText, prefersReduced } from "@/lib/gsap";
import { FOUNDERS } from "@/lib/content";

export default function Manifesto() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current!;
    if (prefersReduced()) return;
    const ctx = gsap.context(() => {
      // 1. Hero stays put while the manifesto slides over it, receding like a card
      const hero = document.querySelector(".hero") as HTMLElement | null;
      const inner = document.querySelector(".hero-inner") as HTMLElement | null;
      if (hero && inner) {
        ScrollTrigger.create({ trigger: hero, start: "top top", end: "bottom top", pin: true, pinSpacing: false });
        const st = { trigger: el, start: "top bottom", end: "top top", scrub: true };
        gsap.fromTo(inner, { scale: 1 }, { scale: 0.9, ease: "none", scrollTrigger: st });
        gsap.fromTo(hero.querySelector(".hero-dim"), { opacity: 0 }, { opacity: 0.6, ease: "none", scrollTrigger: { ...st } });
      }

      // 2. Manifesto words light up as you read
      const split = new SplitText(el.querySelector(".mf-title"), { type: "words", wordsClass: "mf-word" });
      gsap.fromTo(
        split.words,
        { opacity: 0.12 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: { trigger: el.querySelector(".mf-title"), start: "top 80%", end: "bottom 45%", scrub: true },
        },
      );

      // 3. Supporting lines rise in
      gsap.from(el.querySelectorAll(".mf-rise"), {
        y: 40,
        opacity: 0,
        duration: 1.1,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: { trigger: el.querySelector(".mf-foot"), start: "top 85%" },
      });

      // 4. Capability rail slides with scroll
      gsap.fromTo(
        el.querySelector(".mf-rail-track"),
        { xPercent: 0 },
        { xPercent: -30, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="manifesto" data-theme="light" className="manifesto" ref={ref} aria-labelledby="mf-title">
      <div className="wrap">
        <div className="mf-top">
          <span className="eyebrow">(01) Manifesto</span>
          <span className="eyebrow">Creative &amp; digital growth studio · Mumbai</span>
        </div>
        <h2 id="mf-title" className="mf-title display">
          We don’t just build a digital presence. We build the <em>reason</em> people remember it.
        </h2>
        <div className="mf-foot">
          <p className="mf-rise mf-lede">
            From the first idea to the final execution, we bring strategy, creative thinking and technology together to
            create digital experiences that move businesses forward.
          </p>
          <div className="mf-rise mf-founders">
            <span className="eyebrow">Founded by</span>
            <ul>
              {FOUNDERS.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="mf-rail" aria-hidden="true">
        <div className="mf-rail-track">
          {Array.from({ length: 3 }).map((_, k) => (
            <span key={k}>
              Social Media <i>✶</i> Branding <i>✶</i> Websites <i>✶</i> SEO <i>✶</i> Strategy <i>✶</i>{" "}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
