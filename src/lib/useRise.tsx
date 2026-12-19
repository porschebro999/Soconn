"use client";

/* The site's one text-reveal: any [data-rise] group inside `ref` has its masked lines (<Li>) rise in, once,
   as it scrolls into view. `extra` adds section-specific motion in the same GSAP context.
   With reduced motion nothing moves (the container gets .is-static). */
import { useEffect } from "react";
import { gsap, ScrollTrigger, prefersReduced } from "@/lib/gsap";

/* masked lines: any [data-rise] group rises in, line by line, once */
export function useRise(ref: React.RefObject<HTMLElement | null>, extra?: (el: HTMLElement) => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.classList.add("is-js");
    if (prefersReduced()) { el.classList.add("is-static"); return; }
    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>("[data-rise]").forEach((g) => {
        gsap.fromTo(g.querySelectorAll(".hm-li"), { yPercent: 108 }, {
          yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.05,
          scrollTrigger: { trigger: g, start: "top 90%", once: true },
        });
      });
      extra?.(el);
    }, el);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("hero:ready", refresh);
    return () => { ctx.revert(); window.removeEventListener("hero:ready", refresh); };
  }, [ref, extra]);
}

export const Li = ({ children }: { children: React.ReactNode }) => <span className="hm-m"><span className="hm-li">{children}</span></span>;

