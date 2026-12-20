"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/* A label that follows the pointer over elements with [data-cursor].
   Fine pointers only; touch devices never see it. */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    const el = ref.current!, lab = tag.current!;
    const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });
    let last: HTMLElement | null = null;
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const t = (e.target as HTMLElement | null)?.closest?.("[data-cursor]") as HTMLElement | null;
      if (t !== last) {
        last = t;
        if (t) {
          lab.textContent = t.dataset.cursor!;
          lab.classList.add("on");
        } else lab.classList.remove("on");
      }
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return <div ref={ref} className="cursor-at" aria-hidden="true"><div ref={tag} className="cursor-label" /></div>;
}
