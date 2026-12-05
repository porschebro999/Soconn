"use client";

/* Site header, after madeinevolve.com: one thin fixed bar in small Helvetica.
   - Over the hero it has no background and light text.
   - Over any other section a 34px band in that section's own colour drops in
     (clip-path, 0.4s, cubic-bezier(1,0,0,1)) and the text takes the contrast colour.
   - Left: the logo. Desktop: the shared nav links; on the right the light/dark switch, "Let's Talk" and "Menu".
     Under 1024px: logo, the switch and "Menu". The menu itself is SiteMenu, shared by every page. */
import { useEffect, useRef } from "react";
import { CTA_LABEL } from "@/lib/content";
import "@/app/header.css";
import ThemeToggle from "@/components/ui/ThemeToggle";
import ContactPop from "@/components/ui/ContactPop";
import SiteMenu from "@/components/SiteMenu";
import NavLinks from "@/components/NavLinks";

export default function Header() {
  const head = useRef<HTMLElement>(null);

  /* band + text colour from whatever section sits under the bar */
  useEffect(() => {
    const h = head.current!;
    let raf = 0, lastBg = "", lastBand = false;
    const update = () => {
      raf = 0;
      const y = Math.min(17, h.offsetHeight / 2);
      let band = false, bg = "";
      for (const el of document.querySelectorAll<HTMLElement>("[data-theme]")) {
        const r = el.getBoundingClientRect();
        if (r.top <= y && r.bottom > y) {
          if (!el.classList.contains("hero")) { band = true; bg = getComputedStyle(el).backgroundColor; }
          break;
        }
      }
      if (band !== lastBand) { h.classList.toggle("hb", band); lastBand = band; }
      if (band && bg !== lastBg) {
        lastBg = bg;
        const m = /(\d+),\s*(\d+),\s*(\d+)/.exec(bg);
        const lum = m ? (0.2126 * +m[1] + 0.7152 * +m[2] + 0.0722 * +m[3]) / 255 : 1;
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
      <header className="hd" ref={head}>
        <a className="hd-logo" href="#top" aria-label="Soconn Media, back to top">
          <span className="brand-logo" aria-hidden="true" />
        </a>
        <nav className="hd-nav" aria-label="Main">
          <NavLinks />
        </nav>
        <div className="hd-r">
          <ThemeToggle className="hd-mode" />
          <ContactPop className="hd-cta" label={CTA_LABEL} />
          <SiteMenu className="hd-menu" />
        </div>
      </header>

      <div className="pill" aria-hidden="true">PLAY</div>
    </>
  );
}
