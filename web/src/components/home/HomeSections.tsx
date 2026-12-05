"use client";

/* Homepage sections around the hero and the case studies.
   One visual language with the rest of the site: Helvetica in caps for chrome and titles, [bracketed] labels,
   Instrument Serif italics for the one accented word, Soconn pink as the only colour.
   Motion is limited to two things: masked lines rising in as they arrive, and the ecosystem thread
   drawing down the page with scroll. Both are off with reduced motion. */
import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { gsap, ScrollTrigger, prefersReduced } from "@/lib/gsap";
import { CONTACT, ECOSYSTEM, PILLARS, POSITIONING, PROCESS, STRATEGY, WHY, clientList } from "@/lib/content";

/* masked lines: any [data-rise] group rises in, line by line, once */
function useRise(ref: React.RefObject<HTMLElement | null>, extra?: (el: HTMLElement) => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.classList.add("is-js");
    if (prefersReduced()) { el.classList.add("is-static"); return; }
    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>("[data-rise]").forEach((g) => {
        gsap.fromTo(g.querySelectorAll(".hm-li"), { yPercent: 108 }, {
          yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.05,
          scrollTrigger: { trigger: g, start: "top 90%", once: true },
        });
      });
      extra?.(el);
    }, el);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("hero:ready", refresh);
    return () => { ctx.revert(); window.removeEventListener("hero:ready", refresh); };
  }, [ref, extra]);
}

const Li = ({ children }: { children: React.ReactNode }) => <span className="hm-m"><span className="hm-li">{children}</span></span>;

/* ---------- 02 intro · 03 pillars · 04 ecosystem ---------- */
const drawThread = (el: HTMLElement) => {
  const eco = el.querySelector<HTMLElement>(".hm-eco");
  if (!eco) return;
  gsap.fromTo(eco.querySelector(".hm-thread i"), { scaleY: 0 }, {
    scaleY: 1, ease: "none",
    scrollTrigger: { trigger: eco.querySelector(".hm-steps"), start: "top 70%", end: "bottom 60%", scrub: 0.4 },
  });
  eco.querySelectorAll<HTMLElement>(".hm-step").forEach((s) => {
    ScrollTrigger.create({ trigger: s, start: "top 62%", end: "bottom 62%", toggleClass: { targets: s, className: "is-on" } });
  });
};

export function HomeIntro() {
  const ref = useRef<HTMLDivElement>(null);
  useRise(ref, drawThread);
  const [a, b, c] = POSITIONING.promise.split(". ").map((s) => s.replace(/\.$/, ""));

  return (
    <div ref={ref}>
      <section id="intro" className="hm hm-intro" data-theme="light" aria-labelledby="hm-intro-t">
        <p className="hm-k">[Soconn Media]</p>
        <h2 id="hm-intro-t" className="hm-promise" data-rise>
          <Li>{a}.</Li> <Li>{b}.</Li> <Li><em>Engineer</em> {c.replace(/^Engineer /, "")}.</Li>
        </h2>
        <div className="hm-intro-cols">
          <p className="hm-lede">
            Most businesses grow with a brand from one agency, social from another, a website from a third and a
            spreadsheet holding it together. The message drifts, the work does not add up and nobody owns the result.
          </p>
          <p className="hm-body">
            Soconn is one studio across brand, marketing, digital and intelligent systems. We start with the business,
            set the strategy, then design, publish, build and automate it together, so every part of your presence
            pushes the same way.
          </p>
        </div>
      </section>

      <section id="pillars" className="hm hm-pillars" data-theme="light" aria-labelledby="hm-pil-t">
        <div className="hm-head">
          <p className="hm-k">[What we do]</p>
          <h2 id="hm-pil-t" className="hm-title" data-rise><Li>Four pillars,</Li> <Li>one <em>strategy</em></Li></h2>
        </div>
        <ol className="hm-pil-grid">
          {PILLARS.map((p) => (
            <li key={p.key} className={`hm-pil hm-pil-${p.key}`}>
              <Link href={`/services/${p.slug}`} className="hm-pil-a" aria-label={`${p.title}: explore`}>
                <span className="hm-pil-n">{p.n}</span>
                <h3 className="hm-pil-t">{p.title}</h3>
                <p className="hm-pil-h">{p.headline}</p>
                <p className="hm-pil-c">{p.copy}</p>
                <ul className="hm-pil-d">
                  {p.deliver.slice(0, 5).map((d) => <li key={d}>{d}</li>)}
                </ul>
                <span className="hm-pil-go">Explore <ArrowUpRight size={14} strokeWidth={1.4} aria-hidden /></span>
              </Link>
            </li>
          ))}
        </ol>
        <p className="hm-found"><span className="hm-found-k">[Foundation]</span> {STRATEGY.title}: {STRATEGY.line}</p>
      </section>

      <section className="hm hm-eco" data-theme="dark" aria-labelledby="hm-eco-t">
        <div className="hm-head">
          <p className="hm-k">[How it connects]</p>
          <h2 id="hm-eco-t" className="hm-title" data-rise><Li>From understanding</Li> <Li>to <em>growth</em></Li></h2>
          <p className="hm-eco-lede">Each discipline hands on to the next. Read down: this is the order your business meets them in.</p>
        </div>
        <ol className="hm-steps">
          <span className="hm-thread" aria-hidden="true"><i /></span>
          {ECOSYSTEM.map((s, i) => (
            <li key={s.k} className="hm-step">
              <span className="hm-dot" aria-hidden="true" />
              <span className="hm-step-n">{String(i + 1).padStart(2, "0")}</span>
              <span className="hm-step-k">{s.k}</span>
              <span className="hm-step-t">{s.t}</span>
              <span className="hm-step-d">{s.d}</span>
              <span className="hm-step-p">[{s.pillar === "strategy" ? "Strategy" : PILLARS.find((p) => p.key === s.pillar)!.title}]</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

/* ---------- 06 process · 07 why · 08 clients · 09 final CTA ---------- */
export function HomeOutro() {
  const ref = useRef<HTMLDivElement>(null);
  useRise(ref);
  const clients = clientList();

  return (
    <div ref={ref}>
      <section id="process" className="hm hm-process" data-theme="light" aria-labelledby="hm-pr-t">
        <div className="hm-head">
          <p className="hm-k">[How we work]</p>
          <h2 id="hm-pr-t" className="hm-title" data-rise><Li>Five steps,</Li> <Li>every <em>engagement</em></Li></h2>
        </div>
        <ol className="hm-pr-grid">
          {PROCESS.map((p) => (
            <li key={p.n} className="hm-pr">
              <span className="hm-pr-n">{p.n}</span>
              <h3 className="hm-pr-t">{p.title}</h3>
              <p className="hm-pr-c">{p.copy}</p>
              <ul className="hm-pr-o">{p.out.map((o) => <li key={o}>{o}</li>)}</ul>
            </li>
          ))}
        </ol>
      </section>

      <section id="why" className="hm hm-why" data-theme="light" aria-labelledby="hm-why-t">
        <div className="hm-head">
          <p className="hm-k">[Why Soconn]</p>
          <h2 id="hm-why-t" className="hm-title" data-rise><Li>What working</Li> <Li>with us <em>means</em></Li></h2>
        </div>
        <ol className="hm-why-list">
          {WHY.map((w, i) => (
            <li key={w.t} className="hm-why-i">
              <span className="hm-why-n">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="hm-why-t">{w.t}</h3>
              <p className="hm-why-d">{w.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="clients" className="hm hm-clients" data-theme="light" aria-labelledby="hm-cl-t">
        <p className="hm-k" id="hm-cl-t">[Some of the businesses we work with]</p>
        <ul className="hm-cl-list">
          {clients.map((c) => <li key={c}>{c}</li>)}
        </ul>
      </section>

      <section id="talk" className="hm hm-cta" data-theme="dark" aria-labelledby="hm-cta-t">
        <p className="hm-k">[Let’s talk]</p>
        <h2 id="hm-cta-t" className="hm-cta-t" data-rise>
          <Li>Have a business</Li> <Li>worth growing?</Li> <Li>Let’s build <em>what’s next.</em></Li>
        </h2>
        <div className="hm-cta-row">
          <a href="#contact" className="b-pri hm-cta-b" data-contact>Start a project <span aria-hidden="true">→</span></a>
          <a href={CONTACT.mailto} className="hm-cta-mail">{CONTACT.email}</a>
        </div>
      </section>
    </div>
  );
}
