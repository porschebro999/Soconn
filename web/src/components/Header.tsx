"use client";

/* Site header, after madeinevolve.com: one thin fixed bar in small Helvetica.
   - Over the hero it has no background and light text.
   - Over any other section a 34px band in that section's own colour drops in
     (clip-path, 0.4s, cubic-bezier(1,0,0,1)) and the text takes the contrast colour.
   - Left: the wordmark.
   - Desktop: inline links; on the right the light/dark switch, "Contact Us" (phone numbers pop-up) and "Menu".
     Under 1024px: logo, the switch and "Menu".
     "Menu" opens the full-screen menu. */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDownRight } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { NAV, CONTACT, PROJECTS, PILLARS, CTA_LABEL } from "@/lib/content";
import "@/app/header.css";
import ThemeToggle from "@/components/ui/ThemeToggle";
import ContactPop from "@/components/ui/ContactPop";

const shots = PROJECTS.flatMap((p) => [p.main?.src, p.second && !p.second.tall ? p.second.src : undefined, ...(p.phones ?? [])]).filter(Boolean) as string[];
const reels = ["sc1", "sc5", "sc2", "sc11", "sc6", "sc7", "sc3", "sc8", "sc12", "sc4", "sc10"].map((id) => `/hero/posters/${id}.jpg`);

const pad2 = (n: number) => String(n).padStart(2, "0");
const ITEMS = [
  { label: "Home", href: "/", meta: ["Soconn", "Media"], set: [...reels.slice(0, 6), ...shots.slice(0, 6)] },
  { label: "What We Do", href: "/services", meta: ["Strategy +", `${pad2(PILLARS.length)} pillars`], set: reels },
  { label: "Our Work", href: "/work", meta: ["Selected", `${pad2(PROJECTS.length)} projects`], set: shots },
  { label: CTA_LABEL, href: "#contact", meta: ["Mumbai", "India"], set: [...reels.slice(5), ...shots.slice(6)] },
];
const N = 28;


export default function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const head = useRef<HTMLElement>(null);
  const helix = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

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

  /* open / close the menu */
  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    if (open) window.__lenis?.stop();
    else if (window.__heroReady) window.__lenis?.start();
    const onKey = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "Escape") { setOpen(false); btnRef.current?.focus(); return; }
      // keep Tab inside the open menu (plus the Menu/Close button, so it can always be closed)
      if (e.key !== "Tab") return;
      const items = [btnRef.current, ...Array.from(menuRef.current?.querySelectorAll<HTMLElement>("a[href],button:not([disabled])") ?? [])]
        .filter((el): el is HTMLElement => !!el && el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      const i = items.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && (i <= 0)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (i === -1 || i === items.length - 1)) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);

    const m = menuRef.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (open) {
      setActive(0);
      m.querySelector<HTMLAnchorElement>(".mn-item a")?.focus({ preventScroll: true });
      if (!reduce) {
        gsap.fromTo(m.querySelectorAll(".mn-card"), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, ease: "power3.out", stagger: { each: 0.025, from: "start" }, delay: 0.15 });
        gsap.fromTo(m.querySelectorAll(".mn-row"), { yPercent: 110 }, { yPercent: 0, duration: 1, ease: "power4.out", stagger: 0.06, delay: 0.25 });
        gsap.fromTo(m.querySelectorAll(".mn-meta, .mn-foot"), { opacity: 0 }, { opacity: 1, duration: 0.8, delay: 0.6, stagger: 0.04 });
      }
    }
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  /* spin the spiral while open */
  useEffect(() => {
    if (!open) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let a = 0, raf = 0, last = performance.now(), mx = 0, my = 0, tx = 0, ty = 0;
    const move = (e: PointerEvent) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; };
    window.addEventListener("pointermove", move);
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (!reduce) a += dt * 9;
      mx += (tx - mx) * dt * 3; my += (ty - my) * dt * 3;
      if (helix.current) helix.current.style.transform = `rotateZ(-16deg) rotateX(${10 - my * 8}deg) rotateY(${a + mx * 20}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", move); };
  }, [open]);

  /* deal a new image set onto the spiral */
  useEffect(() => {
    const cards = helix.current?.querySelectorAll<HTMLImageElement>(".mn-card img");
    if (!cards) return;
    const set = ITEMS[active].set;
    cards.forEach((img, i) => {
      const src = set[i % set.length];
      if (img.getAttribute("src") === src) return;
      gsap.to(img, {
        opacity: 0, duration: 0.18, delay: i * 0.012, overwrite: true,
        onComplete: () => { img.src = src; gsap.to(img, { opacity: 1, duration: 0.35 }); },
      });
    });
  }, [active]);

  return (
    <>
      <header className="hd" ref={head}>
        <a className="hd-logo" href="#top" aria-label="Soconn Media, back to top">
          <span className="brand-logo" aria-hidden="true" />
        </a>
        <nav className="hd-nav" aria-label="Main">
          {NAV.map((n) => n.href.startsWith("/")
            ? <Link key={n.href} href={n.href}>{n.label}</Link>
            : <a key={n.href} href={n.href}>{n.label}</a>)}
        </nav>
        <div className="hd-r">
          <ThemeToggle className="hd-mode" />
          <ContactPop className="hd-cta" label={CTA_LABEL} />
          <button
            ref={btnRef}
            className="hd-menu"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      <div
        id="site-menu"
        ref={menuRef}
        className={`site-menu ${open ? "is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
        inert={!open}
      >
        <div className="mn-stage" aria-hidden="true">
          <div className="mn-helix" ref={helix}>
            {Array.from({ length: N }, (_, i) => (
              <div
                key={i}
                className="mn-card"
                style={{ transform: `rotateY(${i * (360 / 14)}deg) translateZ(var(--r)) translateY(calc((${i} - ${N / 2}) * var(--rise)))` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ITEMS[0].set[i % ITEMS[0].set.length]} alt="" loading="lazy" decoding="async" />
              </div>
            ))}
          </div>
        </div>

        <nav className="mn-list" aria-label="Menu">
          <ol>
            {ITEMS.map((it, i) => (
              <li key={it.href} className={`mn-item ${active === i ? "is-active" : ""}`} onPointerEnter={() => setActive(i)}>
                <span className="mn-meta" aria-hidden="true">
                  {it.meta[0]}{" "}
                  <br />
                  {it.meta[1]}
                </span>
                <span className="mn-mask">
                  {(() => {
                    const inner = (<><span className="mn-label">{it.label}</span><ArrowDownRight className="mn-arrow" aria-hidden strokeWidth={1.2} /></>);
                    const props = {
                      className: "mn-row", onFocus: () => setActive(i),
                      onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
                        setOpen(false);
                        // "Let's Talk" opens the contact panel instead of scrolling
                        if (it.href === "#contact") { e.preventDefault(); window.dispatchEvent(new CustomEvent("soconn:contact", { detail: { from: btnRef.current } })); }
                      },
                    };
                    // page routes go through Next's router; in-page #anchors stay plain for the smooth scroller
                    return it.href.startsWith("/") ? <Link href={it.href} {...props}>{inner}</Link> : <a href={it.href} {...props}>{inner}</a>;
                  })()}
                </span>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mn-foot">
          <a href={CONTACT.mailto}>{CONTACT.email}</a>
          {CONTACT.phones.map((p) => <a key={p} href={`tel:+91${p}`}>{p}</a>)}
          <span>{CONTACT.address}</span>
          <a href="#contact" className="mn-cta" onClick={(e) => { e.preventDefault(); setOpen(false); window.dispatchEvent(new CustomEvent("soconn:contact", { detail: { from: btnRef.current } })); }}>Start a project</a>
        </div>
      </div>

      <div className="pill" aria-hidden="true">PLAY</div>
    </>
  );
}
