"use client";

/* Home header: "Soconn." on its own at the left (42px serif; hovering it swaps in the one-line promise);
   on the right the pages as a muted slash list (26px), each filling with its world colour on hover, then "Let's talk".
   Over any section below the hero a band in that section's colour drops in behind it.
   Scrolling down hides the bar; scrolling up brings it back smaller (after dzinrstudio.com). */
import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CTA_LABEL, NAV, POSITIONING } from "@/lib/content";
import { WORLDS } from "@/lib/worlds";
import "@/app/header.css";

const NAV_WORLD = [WORLDS.blue, WORLDS.red, WORLDS.yellow];

export default function Header() {
  const head = useRef<HTMLElement>(null);
  const path = usePathname();

  /* band + text colour from whatever section sits under the bar. The sections' places on the page are measured
     once (and again when the page changes size), so scrolling only compares numbers: reading layout on every
     scroll frame forced the browser to lay the page out each frame, which made scrolling heavy on slow laptops */
  useEffect(() => {
    const h = head.current!;
    let raf = 0, lastBg = "", lastBand = false, lastY = scrollY, mini = false, hidden = false;
    type Box = { top: number; bottom: number; hero: boolean; bg: string };
    let boxes: Box[] = [];
    const measure = () => {
      boxes = [...document.querySelectorAll<HTMLElement>("[data-theme]")].map((el) => {
        const box = el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el; // a pinned section spans its spacer
        const r = box.getBoundingClientRect();
        return { top: r.top + scrollY, bottom: r.bottom + scrollY, hero: el.classList.contains("hero"), bg: getComputedStyle(el).backgroundColor };
      });
    };
    let measureRaf = 0;
    const remeasure = () => { if (!measureRaf) measureRaf = requestAnimationFrame(() => { measureRaf = 0; measure(); onScroll(); }); };
    const update = () => {
      raf = 0;
      /* after dzinrstudio.com: the full bar at the top of the page; scrolling down puts it away,
         scrolling up brings back a smaller one on a band */
      const sy = scrollY, dy = sy - lastY;
      lastY = sy;
      const m = sy > 80;
      const locked = document.body.classList.contains("loading") || h.matches(":focus-within");
      const hid = m && !locked && (dy > 4 ? sy > 240 : dy < -4 ? false : hidden);
      if (m !== mini) { h.classList.toggle("is-mini", m); mini = m; }
      if (hid !== hidden) { h.classList.toggle("is-hidden", hid); hidden = hid; }
      const y = sy + (mini ? 24 : 34); // the middle of the bar, on the page
      let band = false, bg = "";
      for (const b of boxes) {
        if (b.top <= y && b.bottom > y) {
          if (mini || !b.hero) { band = true; bg = b.bg; }
          break;
        }
      }
      if (band !== lastBand) { h.classList.toggle("hb", band); lastBand = band; }
      if (band && bg !== lastBg) {
        lastBg = bg;
        const c = /(\d+),\s*(\d+),\s*(\d+)/.exec(bg);
        const lum = c ? (0.2126 * +c[1] + 0.7152 * +c[2] + 0.0722 * +c[3]) / 255 : 1;
        h.style.setProperty("--hd-band", bg);
        h.classList.toggle("on-light", lum > 0.55);
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    const ro = new ResizeObserver(remeasure); // the page's height changes as sections load, pin or reflow
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", remeasure);
    window.addEventListener("hero:ready", remeasure);
    measure();
    update();
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", remeasure);
      window.removeEventListener("hero:ready", remeasure);
      cancelAnimationFrame(raf); cancelAnimationFrame(measureRaf);
    };
  }, []);

  return (
    <>
      <header className="hd site-header" ref={head}>
        <div className="site-left">
          <a className="site-mark" href="#top" aria-label="Soconn Media, back to top">
            <span className="site-wordmark" aria-hidden="true">
              <span className="wordmark-name">
                <span className="wordmark-first">Soconn</span>.
              </span>
              <span className="wordmark-name wordmark-line">{POSITIONING.promise}</span>
            </span>
          </a>
        </div>
        <div className="hd-r">
          <nav className="world-nav" aria-label="Main">
            {NAV.map((n, i) => (
              <span className="world-option" key={n.href}>
                <span className="mode-slash" aria-hidden="true">/</span>
                <Link
                  className="world-link"
                  href={n.href}
                  style={{ "--world": NAV_WORLD[i % 3].world, "--world-on": NAV_WORLD[i % 3].on } as CSSProperties}
                  aria-current={path === n.href || path.startsWith(n.href + "/") ? "page" : undefined}
                >
                  {n.label}
                </Link>
              </span>
            ))}
          </nav>

          <Link className="hd-talk" href="/contact">{CTA_LABEL} <i aria-hidden="true">↗</i></Link>
        </div>
      </header>

      {/* phones and small tablets: the bar has no room left, so "Let's talk" rides at the bottom right of the screen */}
      <Link className="hd-talk hd-talk-m" href="/contact">{CTA_LABEL} <i aria-hidden="true">↗</i></Link>
      <div className="pill" aria-hidden="true">Play</div>
    </>
  );
}
