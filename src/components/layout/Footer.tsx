"use client";

/* The close of every page (DESIGN-RULES.md, block 6), the same everywhere, after dzinrstudio.com's footer in Soconn's
   night, paper, Instrument Serif and sky:
   - the page's closing line, a long "Let's talk" bar (a brand-blue swell rises through it on hover) and the
     new-business email;
   - on the right, two short columns (the pages, the four pillar pages) and under them the studio (Mumbai, its
     coordinates, the time there now and the calling hours), as DZINR sets its nav, socials, city and legal;
   - the legal row;
   - "Soconn" in giant serif across the whole width, whole and in the painted sky's blues, its letters rising once
     as it comes into view.
   No logo, no projects, no phone numbers (2026-12-10). */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CONTACT, NAV, PILLARS, CTA_LABEL } from "@/lib/content";
import { CALL, timeLabel, endOf } from "@/lib/booking";
import Arrow from "@/components/ui/Arrow";
import GameWord from "@/components/ui/GameWord";

const WORD = "Soconn."; // the wordmark ends in its full stop, as in the header
const LINE = "One team, one strategy, built once and built right.";

function MumbaiTime() {
  const [t, setT] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: CALL.zone });
    const tick = () => setT(fmt.format(Date.now()).replace(/\s?([ap])\.?m\.?/i, "\u00a0$1m").toLowerCase());
    tick();
    const id = window.setInterval(tick, 20000);
    return () => clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{t ? `${t} in Mumbai now` : "Mumbai, India"}</span>;
}

// the same on every page (user ask 2026-12-16); only the contact page points its Let's talk at its own booking form
export default function Footer({ className = "", talkHref = "/contact" }: {
  base?: string; className?: string; band?: boolean; talkHref?: string;
}) {
  const year = new Date().getFullYear();
  const root = useRef<HTMLElement>(null);

  /* each part arrives once as it comes into view. The wordmark's letters rise one after another from below and come up
     out of the dark (after dzinrstudio.com), every time it comes into view: it is put back once it has left */
  useEffect(() => {
    const el = root.current!;
    const parts = [...el.querySelectorAll<HTMLElement>(".fx-rise")];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      parts.forEach((p) => p.classList.add("is-in")); return;
    }
    const word = el.querySelector<HTMLElement>(".fx-word")!;
    const io = new IntersectionObserver((list) => list.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.01 });
    parts.filter((p) => p !== word).forEach((p) => io.observe(p));
    const again = new IntersectionObserver(([en]) => {
      if (en.intersectionRatio >= 0.3) word.classList.add("is-in");
      else if (!en.isIntersecting) word.classList.remove("is-in");
    }, { threshold: [0, 0.3] });
    again.observe(word);
    return () => { io.disconnect(); again.disconnect(); };
  }, []);

  return (
    <footer ref={root} id="contact" className={`fx ${className}`} data-theme="" aria-labelledby="fx-title">
      <div className="fx-top">
        <div className="fx-close">
          <p className="fx-k fx-rise">[Start a project]</p>
          <p id="fx-title" className="fx-line fx-rise">{LINE}</p>
          <Link className="fx-talk fx-rise" href={talkHref} data-world="brand">
            <span className="fx-talk-in">{CTA_LABEL} <i aria-hidden="true"><Arrow /></i></span>
          </Link>
          <p className="fx-new fx-rise">
            <span className="fx-k">New business</span>
            <a href={CONTACT.mailto}>{CONTACT.email}</a>
          </p>
        </div>

        <div className="fx-side fx-rise">
          <div className="fx-cols">
            <nav aria-label="Footer: pages">
              <p className="fx-k">Pages</p>
              <ul>
                <li><Link href="/">Home</Link></li>
                {NAV.map((n) => <li key={n.href}><Link href={n.href}>{n.label}</Link></li>)}
                <li><Link href="/contact">{CTA_LABEL}</Link></li>
                <li><Link className="fx-game" href="/play"><GameWord /></Link></li>
              </ul>
            </nav>
            <nav aria-label="Footer: what we do">
              <p className="fx-k">What we do</p>
              <ul>
                {PILLARS.map((p) => <li key={p.key}><Link href={`/services/${p.slug}`}>{p.title}</Link></li>)}
              </ul>
            </nav>
          </div>
          <div className="fx-cols fx-studio">
            <p>{CONTACT.address.replace(/^.*?,\s*/, "")}<br /><span className="fx-dim">19.08° N · 72.91° E</span></p>
            <p><MumbaiTime /><br /><span className="fx-dim">Calls Mon–Fri, {timeLabel(CALL.slots[0])} – {timeLabel(endOf(CALL.slots[CALL.slots.length - 1]))}</span></p>
            {(CONTACT.instagram || CONTACT.linkedin) && (
              <p>
                {CONTACT.instagram && <a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer">Instagram <i aria-hidden="true"><Arrow /></i></a>}
                {CONTACT.linkedin && <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <i aria-hidden="true"><Arrow /></i></a>}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="fx-bar">
        <span>© {year} Soconn Media</span>
        <span>Technology · AI · Automation · Growth</span>
        <span className="fx-bar-links">
          <Link href="/privacy">Privacy Policy</Link>
          <a href="#top" onClick={(e) => {
            e.preventDefault();
            const l = window.__lenis as unknown as { scrollTo?: (y: number, o: object) => void } | null | undefined;
            if (l?.scrollTo) l.scrollTo(0, { duration: 1.4 }); else window.scrollTo({ top: 0, behavior: "smooth" });
          }}>Back to top <i aria-hidden="true">↑</i></a>
        </span>
      </div>

      <p className="fx-word fx-rise" aria-label={WORD}>
        {[...WORD].map((ch, i) => <span key={i} aria-hidden="true" style={{ "--i": i } as React.CSSProperties}>{ch}</span>)}
      </p>
    </footer>
  );
}
