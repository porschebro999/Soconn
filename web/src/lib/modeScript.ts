/* Runs in <head> before first paint. The site has no light / dark switch any more: it is always light.
   It also sets --vh, below. */
export const MODE_KEY = "soconn-mode";
import { SKY_PHASE_JS } from "./skyPhase";
export const MODE_SCRIPT = `document.documentElement.dataset.mode="light";` + SKY_PHASE_JS
  /* on a desktop the hero is exactly the window's inner height (--vh): some maximised Windows Chrome windows resolve
     100svh to the whole screen, which pushed the sentence, the numbers and the loading counter below the fold.
     Phones keep 100svh, so the hero does not jump as their address bar slides. */
  + `(function(){if(!matchMedia("(hover:hover) and (pointer:fine)").matches)return;var r=document.documentElement,s=function(){r.style.setProperty("--vh",innerHeight+"px")};s();addEventListener("resize",s)})();`;
