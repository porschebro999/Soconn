"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/* A label that follows the pointer over elements with [data-cursor]. It also follows a change of the attribute itself:
   the gallery is one canvas that says View, Drag or Sound on / off by what is under the pointer.
   Fine pointers only; touch devices never see it. */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    const el = ref.current!, lab = tag.current!;
    const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });
    let at: HTMLElement | null = null, shown = "";
    const sync = () => {
      const text = at?.closest?.<HTMLElement>("[data-cursor]")?.dataset.cursor ?? "";
      if (text === shown) return;
      shown = text;
      if (text) lab.textContent = text;
      lab.classList.toggle("on", !!text);
    };
    const over = (e: PointerEvent) => { at = e.target as HTMLElement | null; sync(); };
    const move = (e: PointerEvent) => { xTo(e.clientX); yTo(e.clientY); over(e); };
    const mo = new MutationObserver(sync);
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["data-cursor"] });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", over, { passive: true });   // the page moved under a still pointer
    return () => { mo.disconnect(); window.removeEventListener("pointermove", move); window.removeEventListener("pointerover", over); };
  }, []);
  return <div ref={ref} className="cursor-at" aria-hidden="true"><div ref={tag} className="cursor-label" /></div>;
}
