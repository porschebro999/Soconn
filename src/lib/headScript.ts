/* Runs in <head> before first paint. The site has no light / dark switch any more: it is always light.
   It also sets --vh and keeps pictures from being saved, below. */
import { SKY_PHASE_JS } from "./skyPhase";
export const HEAD_SCRIPT = `document.documentElement.dataset.mode="light";` + SKY_PHASE_JS
  /* on a desktop the hero is exactly the window's inner height (--vh): some maximised Windows Chrome windows resolve
     100svh to the whole screen, which pushed the sentence, the numbers and the loading counter below the fold.
     Phones keep 100svh, so the hero does not jump as their address bar slides. */
  + `(function(){if(!matchMedia("(hover:hover) and (pointer:fine)").matches)return;var r=document.documentElement,s=function(){r.style.setProperty("--vh",innerHeight+"px")};s();addEventListener("resize",s)})();`
  /* .touch while a finger is in use, .touch gone with a mouse: every :hover style looks at it, because a phone keeps
     "hovering" whatever was tapped last, even on the next page (user ask 2026-12-24). Taps have .is-tap (Header.tsx) */
  + `(function(){var c=document.documentElement.classList,t=function(e){c.toggle("touch",e.pointerType!=="mouse")};if(matchMedia("(hover:none)").matches)c.add("touch");addEventListener("pointerover",t,true);addEventListener("pointerdown",t,true)})();`
  /* our pictures are not for the taking (user ask 2026-12-22): no right-click menu (or long press), no dragging a picture
     out, text only when a page is copied, no Ctrl/Cmd+S. Form fields and links made of words keep their menu.
     shortcut: this stops the browser's own ways, not screenshots or developer tools; nothing on a web page can */
  + `(function(){var d=document,m="img,picture,video,canvas,svg",f=function(e){return e.target.closest&&e.target.closest("input,textarea,select,[contenteditable]")};`
  + `d.addEventListener("contextmenu",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(f(e)||(a&&!a.querySelector(m)&&!a.closest(m)))return;e.preventDefault()},true);`
  + `d.addEventListener("dragstart",function(e){if(!f(e))e.preventDefault()},true);`
  + `d.addEventListener("copy",function(e){if(f(e)||!e.clipboardData)return;e.clipboardData.setData("text/plain",String(getSelection()));e.preventDefault()},true);`
  + `d.addEventListener("keydown",function(e){if((e.ctrlKey||e.metaKey)&&!e.altKey&&(e.key||"").toLowerCase()==="s")e.preventDefault()},true)})();`;
