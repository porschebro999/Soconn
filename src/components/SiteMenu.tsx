"use client";

/* The full-screen site menu, shared by every page (moved out of Header unchanged in look and motion).
   Renders its own "Menu" button where it is placed, and the menu itself in a portal on <body>,
   so it sits above any page's header. While open the menu carries its own top bar (logo + Close),
   page headers hide (body.menu-open), scrolling stops, Tab stays inside, Escape closes.
   A spiral of work images turns behind the list and re-deals per hovered item. */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowDownRight } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { CONTACT, PROJECTS, PILLARS, CTA_LABEL } from "@/lib/content";

const shots = PROJECTS.flatMap((p) => [p.main?.src, p.second && !p.second.tall ? p.second.src : undefined, ...(p.phones ?? [])]).filter(Boolean) as string[];
const reels = ["sc1", "sc5", "sc2", "sc11", "sc6", "sc7", "sc3", "sc8", "sc12", "sc4", "sc10"].map((id) => `/hero/posters/${id}.jpg`);
const pad2 = (n: number) => String(n).padStart(2, "0");
const ITEMS = [
  { label: "Home", href: "/", meta: ["Soconn", "Media"], set: [...reels.slice(0, 6), ...shots.slice(0, 6)] },
  { label: "What We Do", href: "/services", meta: ["Strategy +", `${pad2(PILLARS.length)} pillars`], set: reels },
  { label: "Our Work", href: "/work", meta: ["Selected", `${pad2(PROJECTS.length)} projects`], set: shots },
  { label: "About", href: "/about", meta: ["The studio", "Mumbai"], set: [...shots].reverse() },
  { label: CTA_LABEL, href: "#contact", meta: ["Start", "a project"], set: [...reels.slice(5), ...shots.slice(6)] },
];
const N = 28;

const openContact = (from: Element | null) => window.dispatchEvent(new CustomEvent("soconn:contact", { detail: { from } }));

export default function SiteMenu({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [mounted, setMounted] = useState(false);
  const helix = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => setMounted(true), []);

  /* open / close */
  useEffect(() => {
    if (!mounted) return;
    document.body.classList.toggle("menu-open", open);
    if (open) window.__lenis?.stop();
    else if (!document.body.classList.contains("loading")) window.__lenis?.start();
    // focus goes back to "Menu" once the page header is visible again (it hides while the menu is open)
    if (!open && wasOpen.current) setTimeout(() => btnRef.current?.focus({ preventScroll: true }), 0);
    wasOpen.current = open;
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "Escape") { close(); return; }
      if (e.key !== "Tab") return;
      const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>("a[href],button:not([disabled])") ?? [])
        .filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      const i = items.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (i === -1 || i === items.length - 1)) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);

    const m = menuRef.current;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (open && m) {
      setActive(0);
      m.querySelector<HTMLAnchorElement>(".mn-item a")?.focus({ preventScroll: true });
      if (!reduce) {
        gsap.fromTo(m.querySelectorAll(".mn-card"), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, ease: "power3.out", stagger: { each: 0.025, from: "start" }, delay: 0.15 });
        gsap.fromTo(m.querySelectorAll(".mn-row"), { yPercent: 110 }, { yPercent: 0, duration: 1, ease: "power4.out", stagger: 0.06, delay: 0.25 });
        gsap.fromTo(m.querySelectorAll(".mn-meta, .mn-foot"), { opacity: 0 }, { opacity: 1, duration: 0.8, delay: 0.6, stagger: 0.04 });
      }
    }
    return () => window.removeEventListener("keydown", onKey);
  }, [open, mounted]);

  /* leaving the page with the menu open (route change) must not leave the page locked */
  useEffect(() => () => document.body.classList.remove("menu-open"), []);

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

  const menu = (
    <div
      id="site-menu"
      ref={menuRef}
      className={`site-menu ${open ? "is-open" : ""}`}
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      aria-hidden={!open}
      inert={!open}
    >
      <div className="mn-bar">
        <Link href="/" className="mn-logo" aria-label="Soconn Media, home" onClick={() => setOpen(false)}>
          <span className="brand-logo" aria-hidden="true" />
        </Link>
        <button ref={closeRef} type="button" className="mn-close" onClick={() => setOpen(false)}>
          Close
        </button>
      </div>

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
          {ITEMS.map((it, i) => {
            const inner = (<><span className="mn-label">{it.label}</span><ArrowDownRight className="mn-arrow" aria-hidden strokeWidth={1.2} /></>);
            const props = {
              className: "mn-row",
              onFocus: () => setActive(i),
              onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
                setOpen(false);
                // "Let's Talk" opens the contact panel instead of following a link
                if (it.href === "#contact") { e.preventDefault(); e.stopPropagation(); openContact(btnRef.current); }
              },
            };
            return (
              <li key={it.href} className={`mn-item ${active === i ? "is-active" : ""}`} onPointerEnter={() => setActive(i)}>
                <span className="mn-meta" aria-hidden="true">
                  {it.meta[0]}{" "}
                  <br />
                  {it.meta[1]}
                </span>
                <span className="mn-mask">
                  {it.href.startsWith("/") ? <Link href={it.href} {...props}>{inner}</Link> : <a href={it.href} {...props}>{inner}</a>}
                </span>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="mn-foot">
        <a href={CONTACT.mailto}>{CONTACT.email}</a>
        {CONTACT.phones.map((p) => <a key={p} href={`tel:+91${p}`}>{p}</a>)}
        <span>{CONTACT.address}</span>
        <a href="#contact" className="mn-cta" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(false); openContact(btnRef.current); }}>Start a project</a>
      </div>
    </div>
  );

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className={`site-menu-btn ${className}`}
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen(true)}
      >
        Menu
      </button>
      {mounted && createPortal(menu, document.body)}
    </>
  );
}
