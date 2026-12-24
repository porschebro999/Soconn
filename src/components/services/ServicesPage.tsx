"use client";

/* /services (user asks 2026-12-15, after avivashishta.com/projects, measured on it at 1440 x 810):
   1. opening: the card over the meadow, "Services" huge and the line
   2. What we do: the statement, lit word by word as it scrolls through
   3. the four pillars as the reference's case cards: each pins 96 px down, 18 px lower than the one before; as the next
      slides over, the one underneath eases back 5 % and dims. A card says only what a visitor needs (user ask
      2026-12-16): the title, what it is, what we provide, a link to the pillar's page (which carries the process and the
      details), and a browser frame of photographs that cross-fade and settle from a zoom
   4. where we work: a globe with the studio, the client cities and the visitor, and the call hours in their time (Reach.tsx)
   5. one call to action: book a call (Reach.tsx)
   6. the shared close: the footer, with its line and the Let's talk bar
   The order follows the conversion flow the user gave (2026-12-16): Attention (1), Interest (2), Desire (3), Trust (4),
   Action (5).
   Below 1001 px and with reduced motion: the same cards, one after another, unpinned. */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap, ScrollTrigger, prefersReduced } from "@/lib/gsap";
import { PILLARS, SERVICE_PAGE, type Pillar } from "@/lib/content";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import PageOpen from "@/components/layout/PageOpen";
import Reach from "./Reach";
import Meadow from "@/components/meadow/Meadow";
import { reveal } from "@/lib/motion";
import Arrow from "@/components/ui/Arrow";

/* four free-licence photographs per pillar (Unsplash, picked 2026-12-15 for the mood of each pillar; user ask: no
   Soconn site images here) */
const SHOTS = (k: Pillar["key"]) => [1, 2, 3, 4].map((n) => `/services/${k}-${n}.webp`);

/* the browser frame: the photographs cross-fade every 3.2 s while on screen, each settling from a slight zoom */
function Shots({ p }: { p: Pillar }) {
  const list = SHOTS(p.key), ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);
  useEffect(() => {
    if (prefersReduced()) return;
    let id = 0;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(id);
      if (e.isIntersecting) id = window.setInterval(() => setOn((k) => (k + 1) % list.length), 3200);
    });
    io.observe(ref.current!);
    return () => { io.disconnect(); clearInterval(id); };
  }, [list.length]);
  return (
    <figure className="svc-shots" ref={ref}>
      <div className="svc-browser">
        <div className="svc-bar" aria-hidden="true"><i /><i /><i /></div>
        <div className="svc-view">
          {list.map((src, k) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt="" loading="lazy" decoding="async" data-on={k === on ? "" : undefined} />
          ))}
        </div>
        <div className="svc-dots">
          {list.map((src, k) => <button key={src} type="button" aria-label={`Picture ${k + 1} of ${list.length}`} aria-pressed={k === on} onClick={() => setOn(k)} />)}
        </div>
      </div>
      <figcaption className="svc-cap"><Link href={`/services/${p.slug}`}>Explore {p.short}<i aria-hidden="true"><Arrow /></i></Link></figcaption>
    </figure>
  );
}

/* text split into words, for the scroll-lit statement and the heading that rises in */
const words = (t: string) => t.split(" ").map((w, i) => <span className="w" key={i}>{w} </span>);

export default function ServicesPage() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    document.body.classList.remove("loading");
    window.__lenis?.start();
    window.scrollTo(0, 0);

    const offReveal = reveal(el);
    const cards = [...el.querySelectorAll<HTMLElement>(".svc")];
    const big = matchMedia("(prefers-reduced-motion: no-preference)");   // as services.css: the stack on every screen

    /* as the next card slides over one, it eases back 5 % and dims (the reference's --cover, 0 to 1) */
    let raf = 0, loose = false, wide = 0;
    /* one column: services.css keeps each card inside the screen; if one still cannot fit, none of them pin */
    const column = matchMedia("(max-width:1000px)"), stack = el.querySelector<HTMLElement>(".svc-cases")!, head = el.querySelector<HTMLElement>(".svc-head")!;
    const fit = () => {
      if (loose && innerWidth === wide) return cover();   // only a phone's address bar sliding
      wide = innerWidth;
      const over = () => column.matches && cards.some((c) => c.scrollHeight > c.clientHeight + 1);
      stack.style.removeProperty("--tall");
      stack.removeAttribute("data-loose"); stack.removeAttribute("data-tight");
      stack.toggleAttribute("data-tight", over());
      loose = over();
      stack.toggleAttribute("data-loose", loose);
      stack.style.setProperty("--tall", `${Math.max(...cards.map((c) => c.offsetHeight))}px`);
      const last = cards[cards.length - 1], pin = parseFloat(getComputedStyle(last).top);
      head.style.setProperty("--lift", "0px");
      // how far past the heading the last card reaches while both are pinned: the heading holds on until that card goes
      const lift = loose || !pin ? 0 : pin + last.offsetHeight - 18 - head.offsetHeight - 18;
      for (const e of [head, stack]) e.style.setProperty("--lift", `${Math.max(0, lift)}px`);
      cover();
    };
    const cover = () => {
      raf = 0;
      cards.forEach((c, i) => {
        // a card taller than the window sticks once its bottom is in view, so all of it is seen before the next covers it
        if (big.matches && !column.matches) c.style.top = `${Math.min(96 + i * 18, innerHeight - c.offsetHeight - 16)}px`;
        else c.style.removeProperty("top");
        const n = cards[i + 1];
        if (!n || !big.matches || loose) { c.style.removeProperty("--cover"); return; }
        const r = c.getBoundingClientRect(), start = r.top + c.offsetHeight + 14, stop = parseFloat(getComputedStyle(n).top);
        const t = n.getBoundingClientRect().top;
        c.style.setProperty("--cover", Math.min(1, Math.max(0, (start - t) / (start - stop))).toFixed(3));
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(cover); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", fit);
    fit();

    const ctx = gsap.context(() => {
      if (prefersReduced()) return;
      /* What we do: the statement lights up word by word as it scrolls through, the heading's words rise out of a blur */
      gsap.fromTo(el.querySelectorAll(".svp-state .w"), { opacity: 0.16 }, { opacity: 1, ease: "none", stagger: 0.1,
        scrollTrigger: { trigger: ".svp-state", start: "top 82%", end: "bottom 45%", scrub: true } });
      gsap.from(el.querySelectorAll(".svc-head .w"), { yPercent: 70, opacity: 0, filter: "blur(10px)", duration: 1, ease: "power3.out", stagger: 0.07,
        scrollTrigger: { trigger: ".svc-head", start: "top 85%", once: true } });
    }, el);

    const refresh = () => { fit(); ScrollTrigger.refresh(); };
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);
    return () => {
      window.removeEventListener("load", refresh); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", fit);
      cancelAnimationFrame(raf); offReveal(); ctx.revert();
    };
  }, []);

  return (
    <div className="svp sc-page" ref={root}>
      <Header />

      <main>
        <PageOpen title="Services" label="What we do" lede="Four connected pillars on one strategy, planned together and made in-house."
          scene={<><Meadow /><span className="sc-open-shade" /></>} />

        <section className="svp-intro" aria-label="What the services are for">
          <p className="sc-label" data-in="">[What we do]</p>
          <p className="sc-statement svp-state">
            {words(SERVICE_PAGE.intro)}<em>{words(SERVICE_PAGE.intro2)}</em>{words(SERVICE_PAGE.intro3)}
          </p>
        </section>

        <section className="svc-stack" aria-label="The four pillars">
          <h2 className="svc-head">{words("Four pillars,")}<i>{words("one")}</i>{words("strategy")}</h2>
          <div className="svc-cases">
            {PILLARS.map((p, i) => (
              <article className="svc" data-world={p.key} key={p.key} id={p.slug} style={{ "--i": i } as React.CSSProperties}>
                <div className="svc-text">
                  <div className="svc-top"><span className="svc-n">{p.n}</span><span className="svc-kicker">Made in-house</span></div>
                  <h3 className="svc-t"><Link href={`/services/${p.slug}`}><span>{p.title}</span></Link></h3>
                  <p className="svc-copy">{p.copy}</p>
                  <ul className="svc-chips" aria-label="What we provide">{p.deliver.map((d) => <li key={d}>{d}</li>)}</ul>
                </div>
                <Shots p={p} />
              </article>
            ))}
          </div>
        </section>

        <Reach />
      </main>
      <Footer />
    </div>
  );
}
