"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap, SplitText, prefersReduced } from "@/lib/gsap";
import { CONTACT } from "@/lib/content";

const WORDS = ["Social media", "Branding", "Websites", "SEO", "Strategy", "Creative direction", "E-commerce", "UI/UX"];

export default function Contact() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const btn = el.querySelector(".talk") as HTMLElement;
    const ctx = gsap.context(() => {
      if (prefersReduced()) return;
      const split = new SplitText(el.querySelector(".ct-title"), { type: "chars,words" });
      gsap.from(split.chars, {
        yPercent: 120, rotate: 6, duration: 1, ease: "power4.out", stagger: 0.018,
        scrollTrigger: { trigger: el, start: "top 65%" },
      });
      el.querySelectorAll<HTMLElement>(".ct-marquee-track").forEach((t, i) => {
        gsap.fromTo(t, { xPercent: i % 2 ? -40 : 0 }, {
          xPercent: i % 2 ? 0 : -40, ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
      gsap.from(btn, { scale: 0.4, opacity: 0, duration: 1.2, ease: "elastic.out(1,0.6)", scrollTrigger: { trigger: btn, start: "top 90%" } });
    }, el);

    // magnetic button (fine pointers only)
    const fine = matchMedia("(pointer: fine)").matches && !prefersReduced();
    let mv: ((e: PointerEvent) => void) | null = null, lv: (() => void) | null = null;
    if (fine) {
      const xTo = gsap.quickTo(btn, "x", { duration: 0.6, ease: "elastic.out(1,0.4)" });
      const yTo = gsap.quickTo(btn, "y", { duration: 0.6, ease: "elastic.out(1,0.4)" });
      mv = (e) => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy);
        if (d < r.width) { xTo(dx * 0.35); yTo(dy * 0.35); } else { xTo(0); yTo(0); }
      };
      lv = () => { xTo(0); yTo(0); };
      el.addEventListener("pointermove", mv);
      el.addEventListener("pointerleave", lv);
    }
    return () => {
      ctx.revert();
      if (mv) el.removeEventListener("pointermove", mv);
      if (lv) el.removeEventListener("pointerleave", lv);
    };
  }, []);

  return (
    <section id="contact" data-theme="light" className="contact" ref={ref} aria-labelledby="ct-title">
      <div className="ct-marquees" aria-hidden="true">
        {[0, 1].map((k) => (
          <div className="ct-marquee" key={k}>
            <div className="ct-marquee-track">
              {Array.from({ length: 3 }).flatMap((_, j) =>
                WORDS.map((w) => (
                  <span key={`${j}-${w}`}>
                    {w} <i>✶</i>
                  </span>
                )),
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="wrap ct-inner">
        <span className="eyebrow">(06) Let’s talk</span>
        <h2 id="ct-title" className="ct-title display">
          Have something
          <br />
          worth <em>building?</em>
        </h2>
        <div className="ct-row">
          <p>Let’s turn your next idea into something people notice, remember and interact with.</p>
          <a className="talk" href={CONTACT.mailto} aria-label={`Let's talk: email ${CONTACT.email}`}>
            <span>Let’s talk</span>
            <ArrowUpRight size={28} strokeWidth={1.4} aria-hidden />
          </a>
        </div>
        <a className="ct-mail" href={CONTACT.mailto}>
          {CONTACT.email}
        </a>
      </div>
    </section>
  );
}
