"use client";

import { useEffect } from "react";
import { warmWork } from "@/lib/workPics";

/* Warms the Work page's pictures only when the visitor shows intent (hover, touch or focus on a /work link),
   instead of downloading them in the background on every page load. */
export default function WorkPreload() {
  useEffect(() => {
    const near = (e: Event) => {
      if ((e.target as Element | null)?.closest?.('a[href^="/work"]')) warmWork("grid");
    };
    addEventListener("pointerover", near, { passive: true });
    addEventListener("touchstart", near, { passive: true });
    addEventListener("focusin", near);
    return () => {
      removeEventListener("pointerover", near);
      removeEventListener("touchstart", near);
      removeEventListener("focusin", near);
    };
  }, []);
  return null;
}
