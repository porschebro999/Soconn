"use client";

/* /about on the shared page skeleton (user ask 2026-12-16: the earlier editorial page, kept, with the studio pass,
   more tech, less scrolling, interactive parts and text animation, one continuous page like home and services):
   The order follows the conversion flow the user sent (2026-12-16): attention, interest, desire, trust, action.
   1. attention: the shared opening card with India Gate (the picture the page transition lands in)
   2. interest: who we are, the problem we solve; the statement lights up word by word as it scrolls past
   3. desire: what we believe, a bento of five cards, each with a dotted object that answers the pointer (Beliefs.tsx)
   4. trust: the three founders, and the studio pass beside them (Pass.tsx): it hangs on a lanyard the visitor can
      tug, carries their name, and its code opens the game at /play
   5. action: start a project, then whether calls are open, the address, email and phones, and Mumbai's time in dots
   How we work and the client list are not here: home and Work already carry them (user ask 2026-12-16).
   Everything is verified content from lib/content.ts: no bios, roles, photos or numbers are invented. */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ScrollTrigger, gsap } from "@/lib/gsap";
import { CONTACT, FOUNDERS } from "@/lib/content";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PageOpen from "@/components/PageOpen";
import { reveal, skyMotion } from "@/components/home/motion";
import { Lit, Words, decode, lit } from "./textfx";
import Pass from "./Pass";
import Beliefs from "./Beliefs";
import Arrow from "@/components/ui/Arrow";

// eslint-disable-next-line @next/next/no-img-element
const MeadowFallback = () => <img src="/services/meadow-fallback.webp" alt="" decoding="async" fetchPriority="high" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", pointerEvents: "none" }} />;
// the /services meadow, as it is there (photo fallback shows immediately and if WebGL is unavailable)
const Meadow = dynamic(() => import("@/components/services/Meadow"), { ssr: false, loading: MeadowFallback });

const WORLDS = ["tech", "ai", "automation", "growth", "tech"] as const;
// an extra studio number shown on this page only (user ask 2026-12-10)
const ABOUT_PHONES = ["7045808696"];
const fmtPhone = (p: string) => p.replace(/(\d{5})(\d{5})/, "$1 $2");

/* the studio's calling hours, as the footer gives them: Monday to Friday, 11:00 am to 4:00 pm in Mumbai */
function studioNow() {
  const ist = new Date(Date.now() + 330 * 60000);
  const day = ist.getUTCDay(), mins = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  const time = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" })
    .format(Date.now()).replace(/\s?([ap])\.?m\.?/i, " $1m").toLowerCase();
  const weekday = day >= 1 && day <= 5;
  const open = weekday && mins >= 660 && mins < 960;
  const when = open ? "open for calls until 4:00 pm"
    : weekday && mins < 660 ? "calls open today at 11:00 am"
    : day >= 1 && day <= 4 ? "calls open tomorrow at 11:00 am"
    : "calls open Monday at 11:00 am";
  const [, hh, mm, ap] = /(\d+):(\d+) ([ap]m)/.exec(time) || [];
  return { time, open, when, hm: `${hh}:${mm}`, ap };
}

/* Mumbai's time in a 5 by 7 dot face, the colon blinking: the studio's clock on the wall */
const GLYPH: Record<string, string[]> = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"], "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"], "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"], "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"], "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"], "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  ":": ["0", "0", "1", "0", "1", "0", "0"],
};
function DotClock({ hm, ap }: { hm: string; ap: string }) {
  return (
    <div className="ab-clock" aria-hidden="true">
      {[...hm].map((ch, i) => (
        <span key={i} className={ch === ":" ? "ab-clock-c" : undefined} style={{ gridTemplateColumns: `repeat(${GLYPH[ch][0].length},1fr)` }}>
          {GLYPH[ch].flatMap((row, r) => [...row].map((b, c) => <i key={`${r}-${c}`} data-on={b === "1" ? "" : undefined} />))}
        </span>
      ))}
      <b className="sc-label">{ap}</b>
    </div>
  );
}

/* a section's label in the left columns: it settles out of scrambled characters the first time it shows */
const K = ({ id, children }: { id: string; children: string }) => (
  <p className="sc-label ab-k" id={id}><span data-decode="">{children}</span></p>
);

export default function AboutPage() {
  const root = useRef<HTMLDivElement>(null);
  const [name, setName] = useState("");
  const [now, setNow] = useState<ReturnType<typeof studioNow> | null>(null);

  useEffect(() => {
    const el = root.current!;
    document.body.classList.remove("loading");
    window.__lenis?.start();
    window.scrollTo(0, 0);
    const offReveal = reveal(el);
    const offDecode = decode(el);
    const ctx = gsap.context(() => { skyMotion(el); }, el);
    const offLit = lit(el);

    const tick = () => setNow(studioNow());
    tick();
    const clock = window.setInterval(tick, 20000);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);
    return () => { window.removeEventListener("load", refresh); offReveal(); offDecode(); offLit(); ctx.revert(); clearInterval(clock); };
  }, []);

  return (
    <div className="ab sc-page" ref={root}>
      <Header />

      <main>
        <PageOpen at="/about" title="About" label="Who we are"
          lede="A technology studio in Mumbai: three founders building software, AI and automation under one roof."
          scene={<><Meadow /><span className="sc-open-shade" /></>} />

        {/* 2 · interest: who we are, and the problem we solve */}
        <section className="ab-sec ab-intro" aria-labelledby="ab-who">
          <K id="ab-who">[Who we are]</K>
          <p className="sc-statement ab-state" data-lit="">
            <Lit text="Soconn is for businesses tired of getting the product from one team, the AI from another and the automation from a third, none of it talking to the rest." />{" "}
            <em><Lit text="We build all of it, on one strategy," /></em>{" "}
            <Lit text="and stay with it after launch." />
          </p>
          <p className="sc-body ab-sub" data-in="">
            Soconn Media is a technology studio in Ghatkopar, Mumbai. We work with growing businesses across interiors,
            food, eyewear, tiles and bathware, façade and glass engineering and materials sourcing.
          </p>
          <Link className="sc-link ab-sub-l" href="/services" data-in="">What we do<i aria-hidden="true"><Arrow /></i></Link>
        </section>

        {/* 3 · desire: what we believe, which is what working with us gets you */}
        <section className="ab-sec" aria-labelledby="ab-why">
          <K id="ab-why">[What we believe]</K>
          <Beliefs />
        </section>

        {/* 4 · trust: the three people behind it, and the pass */}
        <section className="ab-sec ab-team" aria-labelledby="ab-f">
          <K id="ab-f">[Founded by]</K>
          <div className="ab-team-l">
            <ul className="ab-founders">
              {FOUNDERS.map((f, i) => (
                <li key={f} className="ab-rise" data-in="" data-world={WORLDS[i]}>
                  <span className="ab-founder"><Words text={f} /></span>
                </li>
              ))}
            </ul>
            <p className="sc-small ab-team-note" data-in="">
              This is your pass for the page. Give it a tug, put your name on it, then point your phone’s camera at its code: there’s a game on the other side, and you’re the one running.
            </p>
          </div>
          <Pass name={name} onName={setName} />
        </section>

        {/* 5 · action: ask for the brief, then every way to reach the studio */}
        <section className="ab-sec ab-studio-sec" aria-labelledby="ab-st">
          <K id="ab-st">[The studio]</K>
          <div className="ab-act" data-in="">
            <h2 className="sc-title">Tell us what you’re building.</h2>
            <p className="ab-act-l">
              <Link className="sc-pill" href="/contact">Start a project <i aria-hidden="true"><Arrow /></i></Link>
              <span className="sc-small">One brief, four teams, one studio.</span>
            </p>
          </div>
          <p className="ab-status" data-open={now?.open ? "" : undefined} data-in="" suppressHydrationWarning>
            <i aria-hidden="true" />
            {now ? <span><b>{now.time} in Mumbai,</b> {now.when}</span> : "Calls Monday to Friday, 11:00 am to 4:00 pm"}
          </p>
          {now && <DotClock hm={now.hm} ap={now.ap} />}
          <div className="ab-studio" data-in="">
            <a className="sc-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.address)}`} target="_blank" rel="noopener noreferrer">{CONTACT.address}<i aria-hidden="true"><Arrow /></i></a>
            <a className="sc-link" href={CONTACT.mailto}>{CONTACT.email}</a>
            {[...CONTACT.phones, ...ABOUT_PHONES].map((p) => <a key={p} className="sc-link" href={`tel:+91${p}`}>+91 {fmtPhone(p)}</a>)}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
