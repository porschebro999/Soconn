"use client";

/* The About page's text moves (about.css):
   - Words: a headline rises word by word out of a mask once its .ab-rise[data-in] parent is revealed (motion.ts reveal);
   - Lit + lit(): a statement's words light up from faint to full, one after another, as it scrolls past;
   - decode: a mono label settles out of scrambled characters the first time it comes into view. */
import { Fragment, type CSSProperties } from "react";
import { gsap } from "@/lib/gsap";

export function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <Fragment key={i}>
          <span className="ab-w"><span style={{ "--i": i } as CSSProperties}>{w}</span></span>{" "}
        </Fragment>
      ))}
    </>
  );
}

export function Lit({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((w, i, a) => (
        <Fragment key={i}><span className="ab-lw">{w}</span>{i < a.length - 1 ? " " : ""}</Fragment>
      ))}
    </>
  );
}

export function lit(scope: HTMLElement): () => void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const ctx = gsap.context(() => {
    scope.querySelectorAll<HTMLElement>("[data-lit]").forEach((el) => {
      gsap.fromTo(el.querySelectorAll(".ab-lw"), { opacity: 0.16 }, {
        opacity: 1, ease: "none", stagger: 0.1,
        scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 55%", scrub: 0.5 },
      });
    });
  }, scope);
  return () => ctx.revert();
}

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789/#+";

export function decode(scope: HTMLElement): () => void {
  const els = [...scope.querySelectorAll<HTMLElement>("[data-decode]")];
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return () => {};
  const raf = new Set<number>();
  const run = (el: HTMLElement) => {
    const final = el.textContent || "";
    const start = performance.now(), dur = 650;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const fixed = Math.floor(p * final.length); // letters settle left to right
      el.textContent = [...final].map((c, i) => (i < fixed || c === " " ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("");
      if (p < 1) raf.add(requestAnimationFrame(step)); else el.textContent = final;
    };
    raf.add(requestAnimationFrame(step));
  };
  const io = new IntersectionObserver((list) => list.forEach((en) => {
    if (en.isIntersecting) { io.unobserve(en.target); run(en.target as HTMLElement); }
  }), { rootMargin: "0px 0px -10% 0px" });
  els.forEach((e) => io.observe(e));
  return () => { io.disconnect(); raf.forEach(cancelAnimationFrame); };
}
