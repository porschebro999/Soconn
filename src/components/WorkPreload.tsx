"use client";

import { useEffect } from "react";
import { warmWork } from "@/lib/workPics";

/* Loads the Work page's pictures while the visitor is still on another page: once the page they are on has finished
   loading and the browser is idle, or at once when they point at or touch a link to /work. Not on Save-Data. */
export default function WorkPreload() {
  useEffect(() => {
    const go = () => warmWork("grid");
    const near = (e: Event) => {
      if ((e.target as Element | null)?.closest?.('a[href^="/work"]')) go();
    };
    addEventListener("pointerover", near, { passive: true });
    addEventListener("touchstart", near, { passive: true });
    addEventListener("focusin", near);

    let t = 0;
    const later = () => {
      t = window.setTimeout(() => {
        if (window.requestIdleCallback) window.requestIdleCallback(go, { timeout: 4000 });
        else go();
      }, 2000);
    };
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!saveData) {
      if (document.readyState === "complete") later();
      else addEventListener("load", later, { once: true });
    }
    return () => {
      clearTimeout(t);
      removeEventListener("load", later);
      removeEventListener("pointerover", near);
      removeEventListener("touchstart", near);
      removeEventListener("focusin", near);
    };
  }, []);
  return null;
}
