"use client";

/* /services/[slug] — one page per pillar, in the Services page's editorial dress (Lusitana display,
   small Helvetica chrome, pink accent) so it reads as a chapter of /services rather than a new site.
   Order: what it is → the problem it solves → what we deliver → how we approach it → what you receive →
   how it connects → real work → enquiry. Work is drawn only from projects tagged with this pillar;
   without any, the page says so instead of borrowing imagery. */
import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PILLARS, PROJECTS, SOCIAL, STRATEGY, type Pillar, type Project } from "@/lib/content";
import { useRise, Li } from "@/lib/useRise";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";

export default function PillarPage({ pillar }: { pillar: Pillar }) {
  const root = useRef<HTMLDivElement>(null);
  useRise(root);

  useEffect(() => {
    document.body.classList.remove("loading");
    window.__lenis?.start();
  }, []);

  const i = PILLARS.findIndex((p) => p.key === pillar.key);
  const next = PILLARS[(i + 1) % PILLARS.length];
  const others = PILLARS.filter((p) => p.key !== pillar.key);
  const work = pillar.work.map((id) => PROJECTS.find((p) => p.id === id)).filter((p): p is Project => !!p && (!!p.main || !!p.phones || !!SOCIAL[p.id]));

  return (
    <div className="svp pl" ref={root}>
      <PageHeader />

      <main>
        {/* what it is */}
        <section className="pl-hero" aria-labelledby="pl-t">
          <p className="pl-crumb"><Link href="/services">What we do</Link> <span aria-hidden="true">/</span> {pillar.n}</p>
          <h1 id="pl-t" className="pl-title" data-rise><Li>{pillar.title}</Li></h1>
          <div className="pl-hero-cols">
            <p className="pl-headline">{pillar.headline}</p>
            <p className="pl-copy">{pillar.copy}</p>
          </div>
        </section>

        {/* the problem */}
        <section className="pl-sec pl-problem" aria-labelledby="pl-pb">
          <p className="pl-k" id="pl-pb">[The problem]</p>
          <p className="pl-big">{pillar.problem}</p>
        </section>

        {/* deliverables */}
        <section className="pl-sec" aria-labelledby="pl-dl">
          <p className="pl-k" id="pl-dl">[What we deliver]</p>
          <ol className="pl-deliver">
            {pillar.deliver.map((d, k) => (
              <li key={d}><span className="pl-n">{String(k + 1).padStart(2, "0")}</span>{d}</li>
            ))}
          </ol>
        </section>

        {/* approach + what you receive */}
        <section className="pl-sec pl-two" aria-label="How we approach it and what you receive">
          <div>
            <p className="pl-k">[How we approach it]</p>
            <ol className="pl-steps">
              {pillar.approach.map((a, k) => (
                <li key={a}><span className="pl-n">{String(k + 1).padStart(2, "0")}</span><span>{a}</span></li>
              ))}
            </ol>
          </div>
          <div>
            <p className="pl-k">[What you receive]</p>
            <ul className="pl-receive">
              {pillar.receive.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </div>
        </section>

        {/* connections */}
        <section className="pl-sec pl-connect" aria-labelledby="pl-cn">
          <p className="pl-k" id="pl-cn">[How it connects]</p>
          <p className="pl-big">{pillar.connects}</p>
          <p className="pl-found"><span>[Foundation]</span> {STRATEGY.line}</p>
          <ul className="pl-others">
            {others.map((o) => (
              <li key={o.key}>
                <Link href={`/services/${o.slug}`}>
                  <span className="pl-n">{o.n}</span>
                  <span className="pl-o-t">{o.title}</span>
                  <span className="pl-o-h">{o.headline}</span>
                  <ArrowUpRight size={16} strokeWidth={1.3} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* work */}
        <section className="pl-sec pl-work" aria-labelledby="pl-wk">
          <p className="pl-k" id="pl-wk">[Relevant work]</p>
          {work.length && pillar.key === "digital" ? (
            <ul className="pl-work-grid">
              {work.map((p) => (
                <li key={p.id}>
                  <Link href={`/work?p=${p.id}`} className="pl-card">
                    <span className="pl-card-img">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.main?.src ?? p.phones![0]} alt="" loading="lazy" />
                    </span>
                    <span className="pl-card-n">{p.name}</span>
                    <span className="pl-card-s">[{p.category}]</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : work.length && pillar.key === "marketing" ? (
            // social work: each client's posts and reels, opened in the Work page's social view
            <ul className="pl-work-grid pl-work-soc">
              {work.filter((p) => SOCIAL[p.id]).map((p) => {
                const it = SOCIAL[p.id].items.find((x) => !x.video) ?? SOCIAL[p.id].items[0];
                return (
                  <li key={p.id}>
                    <Link href={`/work?f=social&p=${p.id}`} className="pl-card">
                      <span className="pl-card-img">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={it.src} alt="" loading="lazy" />
                      </span>
                      <span className="pl-card-n">{p.name}</span>
                      <span className="pl-card-s">[Social &amp; content]</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : work.length ? (
            <div className="pl-names">
              <ul>
                {work.map((p) => <li key={p.id}><Link href={`/work?p=${p.id}`}>{p.name}</Link></li>)}
              </ul>
            </div>
          ) : (
            <p className="pl-empty">
              Case studies for {pillar.title} are being prepared for this site. Ask us and we will walk you through relevant
              examples and how they would apply to your business.
            </p>
          )}
        </section>

        {/* enquiry */}
        <section className="pl-cta" aria-labelledby="pl-ct">
          <p className="pl-k">[Let’s talk]</p>
          <h2 id="pl-ct" className="pl-cta-t" data-rise><Li>Talk to us about</Li> <Li>{pillar.title}</Li></h2>
          <div className="pl-cta-row">
            <a href="#contact" className="b-pri pl-cta-b" data-contact>Start a project <span aria-hidden="true">→</span></a>
            <Link href={`/services/${next.slug}`} className="pl-next">Next: {next.title} →</Link>
          </div>
        </section>

        <div className="svp-venn pl-foot">
          <Footer base="/" className="svp-footer" />
        </div>
      </main>
    </div>
  );
}
