"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, refreshOnce } from "@/lib/gsap";

/* One smooth-scroll + ScrollTrigger clock for the whole page.
   Native anchors keep working: clicks on #links are routed through Lenis. */
export default function SmoothScroll() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis: Lenis | null = null;
    const raf = (t: number) => lenis?.raf(t * 1000);

    if (!reduce) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      window.__lenis = lenis;
      if (document.body.classList.contains("loading")) lenis.stop();
    }

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const id = a.getAttribute("href")!;
      const el = id === "#top" ? document.body : document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      // force: the mobile menu stops Lenis while open; its links must still scroll
      if (lenis) { lenis.start(); lenis.scrollTo(el as HTMLElement, { offset: 0, duration: 1.4, force: true }); }
      else (el as HTMLElement).scrollIntoView();
      history.replaceState(null, "", id === "#top" ? location.pathname : id);
      // move focus for keyboard / screen-reader users
      if (el instanceof HTMLElement && id !== "#top") {
        el.setAttribute("tabindex", "-1");
        el.focus({ preventScroll: true });
      }
    };
    document.addEventListener("click", onClick);

    const refresh = () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); };
    window.addEventListener("load", refresh);
    // arriving from another page with a #section: the browser jumps before the pinned sections
    // have their real height, so go there again once the intro is done and the layout is measured
    const toHash = () => {
      refreshOnce();
      const id = location.hash;
      if (!id || id === "#top") return;
      const el = document.querySelector(id) as HTMLElement | null;
      if (!el) return;
      requestAnimationFrame(() => {
        if (lenis) { lenis.start(); lenis.scrollTo(el, { offset: 0, immediate: true, force: true }); }
        else el.scrollIntoView();
      });
    };
    window.addEventListener("hero:ready", toHash);

    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("load", refresh);
      window.removeEventListener("hero:ready", toHash);
      if (lenis) {
        gsap.ticker.remove(raf);
        lenis.destroy();
        window.__lenis = null;
      }
    };
  }, []);

  return null;
}
