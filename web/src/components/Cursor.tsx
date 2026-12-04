"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/* A label that follows the pointer over elements with [data-cursor].
   Fine pointers only; touch devices never see it. */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    const el = ref.current!;
    const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const t = (e.target as HTMLElement).closest?.("[data-cursor]") as HTMLElement | null;
      if (t) {
        el.textContent = t.dataset.cursor!;
        el.classList.add("on");
      } else el.classList.remove("on");
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return <div ref={ref} className="cursor-label" aria-hidden="true" />;
}
