"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
}

export const prefersReduced = () =>
  typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Measure the page again, once, however many sections ask in the same moment: each refresh lays the whole page out. */
let asked = false;
export function refreshOnce() {
  if (asked) return;
  asked = true;
  queueMicrotask(() => { asked = false; ScrollTrigger.sort(); ScrollTrigger.refresh(); });
}

export { gsap, ScrollTrigger, SplitText };
