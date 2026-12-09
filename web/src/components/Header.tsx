"use client";

/* Home header, after avivashishta.com: the serif wordmark (42px), then the pages as a muted slash list (26px),
   each filling with its world colour on hover; on the right a Light / Dark switch in the same style.
   Hovering the wordmark swaps it for the one-line promise and hides the nav.
   Over any section below the hero a band in that section's colour drops in behind it.
   Scrolling down hides the bar; scrolling up brings it back smaller (after dzinrstudio.com). */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CTA_LABEL, NAV, POSITIONING } from "@/lib/content";
import { getMode, switchMode, type Mode } from "@/lib/theme";
import { WORLDS } from "@/lib/worlds";
import "@/app/header.css";

const NAV_WORLD = [WORLDS.blue, WORLDS.red, WORLDS.yellow];

function ModeSwitch() {
  const [mode, setMode] = useState<Mode>("light");
  const btn = useRef<Record<Mode, HTMLButtonElement | null>>({ light: null, dark: null });
  useEffect(() => {
    setMode(getMode());
    const on = (e: Event) => setMode((e as CustomEvent<Mode>).detail);
    window.addEventListener("soconn:mode", on);
    return () => window.removeEventListener("soconn:mode", on);
  }, []);
  const opt = (m: Mode, label: string, slash: boolean) => (
    <span className="mode-option">
      {slash && <span className="mode-slash" aria-hidden="true">/</span>}
      <button
        type="button"
        ref={(el) => { btn.current[m] = el; }}
        aria-pressed={mode === m}
        onClick={() => { if (mode !== m) switchMode(btn.current[m]); }}
      >
        {label}
      </button>
    </span>
  );
  return (
    <div className="mode-switch" role="group" aria-label="Colour mode">
      {opt("light", "Light", false)}
      {opt("dark", "Dark", true)}
    </div>
  );
}

export default function Header() {
  const head = useRef<HTMLElement>(null);
  const path = usePathname();

  /* band + text colour from whatever section sits under the bar */
  useEffect(() => {
    const h = head.current!;
    let raf = 0, lastBg = "", lastBand = false, lastY = scrollY, mini = false, hidden = false;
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
      const y = Math.min(34, h.offsetHeight / 2);
      let band = false, bg = "";
      for (const el of document.querySelectorAll<HTMLElement>("[data-theme]")) {
        const r = el.getBoundingClientRect();
        if (r.top <= y && r.bottom > y) {
          if (mini || !el.classList.contains("hero")) { band = true; bg = getComputedStyle(el).backgroundColor; }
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
    // a mode switch recolours the sections under the bar
    const onMode = () => { lastBg = ""; onScroll(); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("soconn:mode", onMode);
    update();
    return () => {
      window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll);
      window.removeEventListener("soconn:mode", onMode); cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <header className="hd site-header" ref={head}>
        <div className="site-left">
          <a className="site-mark" href="#top" aria-label="Soconn Media, back to top">
            <span className="site-wordmark" aria-hidden="true">
              <span className="wordmark-name">
                <span className="wordmark-first">Soconn</span>
                <span className="wordmark-last"> Media</span>.
              </span>
              <span className="wordmark-name wordmark-line">{POSITIONING.promise}</span>
            </span>
          </a>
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
        </div>
        <div className="hd-r">
          <ModeSwitch />
          <Link className="hd-talk" href="/contact">{CTA_LABEL} <i aria-hidden="true">↗</i></Link>
        </div>
      </header>

      {/* phones and small tablets: the bar has no room left, so "Let's talk" rides at the bottom right of the screen */}
      <Link className="hd-talk hd-talk-m" href="/contact">{CTA_LABEL} <i aria-hidden="true">↗</i></Link>
      <div className="pill" aria-hidden="true">Play</div>
    </>
  );
}
