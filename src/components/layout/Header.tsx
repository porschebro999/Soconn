"use client";

/* The site header, on every page: "Soconn." on its own at the left (42px serif; hovering it swaps in the one-line promise);
   on the right the pages as a muted slash list (26px), each filling with its world colour on hover, then "Let's talk".
   The current page's link is underlined in its world colour (What We Do blue, Our Work red, About yellow).
   Once scrolled, a paper band drops in behind it on every page (ink over the footer).
   Scrolling down hides the bar; scrolling up brings it back smaller (after dzinrstudio.com). */
import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CTA_LABEL, NAV, POSITIONING } from "@/lib/content";
import { WORLDS } from "@/lib/worlds";
import "@/app/header.css";
import Arrow from "@/components/ui/Arrow";
import GameWord from "@/components/ui/GameWord";

const NAV_WORLD = [WORLDS.blue, WORLDS.red, WORLDS.yellow];

export default function Header() {
  const head = useRef<HTMLElement>(null);
  const path = usePathname();

  /* band + text colour from whatever section sits under the bar. The sections' places on the page are measured
     once (and again when the page changes size), so scrolling only compares numbers: reading layout on every
     scroll frame forced the browser to lay the page out each frame, which made scrolling heavy on slow laptops */
  // the floating phone "Let's talk" is on every page and every screen (user ask 2026-12-18); it steps aside only while
  // the footer's own Let's talk bar is in view, so there is always exactly one
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("footer#contact .fx-talk")];
    if (!els.length) return;
    const seen = new Set<Element>();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      document.body.classList.toggle("talk-off", seen.size > 0);
    }, { rootMargin: "0px 0px 80px 0px" }); // gone before the bar arrives, so the two never overlap
    els.forEach((el) => io.observe(el));
    // over the night footer the black pill would vanish: it turns paper where it sits on the footer
    const foot = document.querySelector("footer#contact");
    const io2 = new IntersectionObserver(([e]) => document.body.classList.toggle("talk-dark", e.isIntersecting), { rootMargin: "0px 0px -40px 0px", threshold: 0 });
    if (foot) io2.observe(foot);
    return () => { io.disconnect(); io2.disconnect(); document.body.classList.remove("talk-off", "talk-dark"); };
  }, [path]);

  // every button's fill grows from where the pointer came in and drains to where it left (the circle is in system.css)
  useEffect(() => {
    const SEL = ".sc-pill,.fx-talk,.hd-talk,.b-pri,.mn-cta,.b-sec,.pg-btn,.ab-pass-btn,.fm-sound,.wx-f";
    const mark = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(SEL);
      if (!el || el.contains(e.relatedTarget as Node | null)) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--fx-x", `${e.clientX - r.left}px`);
      el.style.setProperty("--fx-y", `${e.clientY - r.top}px`);
    };
    /* touch has no hover (user ask 2026-12-18: the same animation on phones and tablets): a tap starts the fill from
       the finger, and a link waits a moment before it goes, so the fill is seen first. Read from the click, which a
       scroll that begins on a button never sends (user ask 2026-12-24) */
    const tap = (e: MouseEvent) => {
      if (!e.detail || !document.documentElement.classList.contains("touch")) return; // a mouse, the keyboard or a.click() below
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(SEL);
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--fx-x", `${e.clientX - r.left}px`);
      el.style.setProperty("--fx-y", `${e.clientY - r.top}px`);
      el.classList.add("is-tap");
      window.setTimeout(() => el.classList.remove("is-tap"), 1200);
    };
    const go = (e: MouseEvent) => {
      tap(e);
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a.is-tap");
      if (!a || a.dataset.tapGo || a.target === "_blank" || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      e.stopImmediatePropagation(); // before Next's link: the same click comes again below
      a.dataset.tapGo = "1";
      window.setTimeout(() => { a.click(); delete a.dataset.tapGo; }, 480);
    };
    document.addEventListener("pointerover", mark);
    document.addEventListener("pointerout", mark);
    document.addEventListener("click", go, true);
    return () => {
      document.removeEventListener("pointerover", mark); document.removeEventListener("pointerout", mark);
      document.removeEventListener("click", go, true);
    };
  }, []);

  useEffect(() => {
    const h = head.current!;
    const home = location.pathname === "/";
    if (!home) document.body.classList.remove("loading"); // only the home page has a loader
    // only a colour the bar can stand on: see-through ones (a 12% rule tint, a fading layer) are looked through
    const solid = (c: string) => { const a = /rgba\([^)]*,\s*([\d.]+)\)/.exec(c); return !!c && c !== "transparent" && (!a || +a[1] >= 0.9); };
    const PAPER = "rgb(243, 243, 241)"; // --sc-paper
    let raf = 0, lastBg = "", lastBand = false, lastY = scrollY, mini = false, hidden = false;
    type Box = { top: number; bottom: number; hero: boolean; bg: string };
    let boxes: Box[] = [];
    /* a section without a colour of its own (they are see-through, so the page's grain runs on) stands on the page's
       paper: that is resolved here, once, and never by probing the page while it scrolls (elementsFromPoint on every
       frame was the costliest thing in scrolling) */
    const measure = () => {
      boxes = [...document.querySelectorAll<HTMLElement>("[data-theme]")].map((el) => {
        const box = el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el; // a pinned section spans its spacer
        const r = box.getBoundingClientRect(), own = getComputedStyle(el).backgroundColor;
        return { top: r.top + scrollY, bottom: r.bottom + scrollY, hero: el.classList.contains("hero"), bg: solid(own) ? own : PAPER };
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
      const locked = document.body.classList.contains("loading") || h.contains(document.activeElement);
      const hid = m && !locked && (dy > 4 ? sy > 240 : dy < -4 ? false : hidden);
      if (m !== mini) { h.classList.toggle("is-mini", m); mini = m; }
      if (hid !== hidden) { h.classList.toggle("is-hidden", hid); hidden = hid; }
      const y = sy + (mini ? 26 : 34); // the middle of the bar, on the page
      let band = false, bg = "";
      for (const b of boxes) {
        if (b.top <= y && b.bottom > y) {
          if (mini || !b.hero) { band = true; bg = b.bg; }
          break;
        }
      }
      // everywhere else, on every page, the band is the paper, as on the reference (user ask 2026-12-16: the header the
      // same on all pages; it had taken a white card's or a picture's colour). No band at the top of a page: the grain
      // runs on behind the bar; once scrolled there always is one, so the links never sit straight on a picture
      if (!band && mini) { band = true; bg = PAPER; }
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
          <Link className="site-mark" href={path === "/" ? "#top" : "/"} aria-label={path === "/" ? "Soconn. Back to top" : "Soconn. Home"}>
            <span className="site-wordmark" aria-hidden="true">
              <span className="wordmark-name">
                <span className="wordmark-first">Soconn</span>.
              </span>
              <span className="wordmark-name wordmark-line">{POSITIONING.promise}</span>
            </span>
          </Link>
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

          {/* the game, on every page (user ask 2026-12-22: in the header and footer, not only on About's pass) */}
          <Link className="hd-game" href="/play" aria-current={path === "/play" ? "page" : undefined}><GameWord /></Link>

          <Link className="hd-talk" href="/contact">{CTA_LABEL} <i aria-hidden="true"><Arrow /></i></Link>
        </div>
      </header>

      {/* phones and small tablets: the bar has no room left, so "Let's talk" rides at the bottom right of the screen */}
      <Link className="hd-talk hd-talk-m" href="/contact">{CTA_LABEL} <i aria-hidden="true"><Arrow /></i></Link>
    </>
  );
}
