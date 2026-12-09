"use client";

/* (01) The studio, straight after the hero, on the same paper: text only, after dzinrstudio.com and madeinevolve.com.
   One big paragraph with a small label in its first-line indent, its words filling in from grey as it scrolls through,
   then a hairline and a short line with a note and a link. */
import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap, ScrollTrigger, prefersReduced } from "@/lib/gsap";
import { reveal } from "./motion";

const TEXT =
  "Soconn is a creative and digital growth studio in Mumbai. We bring strategy, creativity, marketing and technology together to help businesses build stronger brands, reach the right audiences and operate smarter.";

export default function Studio() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const stop = reveal(el);
    if (prefersReduced()) return stop;
    const ctx = gsap.context(() => {
      gsap.fromTo(el.querySelectorAll(".st-w"), { opacity: 0.16 }, {
        opacity: 1, ease: "none", stagger: 0.05,
        scrollTrigger: { trigger: el.querySelector(".st-txt"), start: "top 80%", end: "bottom 55%", scrub: true },
      });
    }, el);
    requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => { stop(); ctx.revert(); };
  }, []);

  return (
    <section ref={ref} id="studio" className="hm st" data-theme aria-labelledby="st-title">
      <div className="hm-head" data-in>
        <p className="sc-eyebrow"><b>(01)</b> The studio</p>
        <p className="sc-label hm-head-r">Creative &amp; digital growth · Mumbai</p>
      </div>

      <h2 id="st-title" className="st-txt" aria-label={TEXT}>
        <span className="st-k sc-label" aria-hidden="true">[ Soconn Media ]</span>
        {TEXT.split(" ").map((w, i) => (
          <span className="st-w" key={i} aria-hidden="true">{w} </span>
        ))}
      </h2>

      <div className="st-foot" data-in>
        <p className="st-line">From the first idea to the last report, <i>one studio.</i></p>
        <div className="st-side">
          <p className="sc-body">Not isolated services: four connected pillars on one strategy, planned together, made in-house and measured on what they do for your business.</p>
          <Link className="sc-link" href="/about">About the studio <i aria-hidden="true">↗</i></Link>
        </div>
      </div>
    </section>
  );
}
