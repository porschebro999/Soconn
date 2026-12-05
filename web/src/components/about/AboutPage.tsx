"use client";

/* /about — who Soconn is, in the pillar pages' editorial dress, with a more personal voice.
   Everything here is verified: the founders' names, the studio address, the clients already on this site
   and the way the studio works. No bios, roles, photos or numbers are invented; those slots stay out
   until the team supplies them. */
import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CONTACT, FOUNDERS, PILLARS, POSITIONING, PROCESS, PROJECTS, SOCIAL, WHY, clientList } from "@/lib/content";

/* a cross-section of the social work: [client id, index into its SOCIAL items] */
const WALL: [string, number][] = [["hifab", 0], ["moi", 0], ["teddy", 1], ["twf", 0], ["niyant", 0], ["mayank", 1], ["sheetal", 0], ["moi", 3]];
const wall = WALL.map(([id, k]) => ({ id, name: PROJECTS.find((p) => p.id === id)!.name, ...SOCIAL[id].items[k] }));
import { useRise, Li } from "@/lib/useRise";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";

const fmtPhone = (p: string) => p.replace(/(\d{5})(\d{5})/, "$1 $2");

export default function AboutPage() {
  const root = useRef<HTMLDivElement>(null);
  useRise(root);
  useEffect(() => {
    document.body.classList.remove("loading");
    window.__lenis?.start();
  }, []);
  const clients = clientList();

  return (
    <div className="svp pl ab" ref={root}>
      <PageHeader />
      <main>
        <section className="pl-hero ab-hero" aria-labelledby="ab-t">
          <p className="pl-crumb">About</p>
          <h1 id="ab-t" className="pl-title" data-rise><Li>One studio,</Li> <Li><em>connected</em></Li></h1>
          <div className="pl-hero-cols">
            <p className="pl-headline">{POSITIONING.promise}</p>
            <p className="pl-copy">{POSITIONING.long}</p>
          </div>
        </section>

        {/* the sky from the hero returns as the studio's band */}
        <div className="ab-band" aria-hidden="true">
          <span className="brand-logo" />
        </div>

        <section className="pl-sec" aria-labelledby="ab-who">
          <p className="pl-k" id="ab-who">[Who we are]</p>
          <div className="ab-who">
            <p className="pl-big">
              Soconn Media is a creative and digital growth studio in Ghatkopar, Mumbai. We work with growing businesses
              across interiors, food, eyewear, tiles and bathware, façade and glass engineering and materials sourcing.
            </p>
            <p className="ab-p">
              Soconn is for businesses that are tired of getting a logo from one team, a feed from another and a website
              from a third, none of it adding up. We do all of it, on one strategy, and stay with the work after launch.
            </p>
          </div>
        </section>

        <section className="pl-sec" aria-labelledby="ab-f">
          <p className="pl-k" id="ab-f">[Founded by]</p>
          <ul className="ab-founders">
            {FOUNDERS.map((f) => <li key={f}>{f}</li>)}
          </ul>
        </section>

        <section className="pl-sec" aria-labelledby="ab-what">
          <p className="pl-k" id="ab-what">[What we do]</p>
          <ul className="pl-others ab-pillars">
            {PILLARS.map((o) => (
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

        <section className="pl-sec" aria-labelledby="ab-soc">
          <p className="pl-k" id="ab-soc">[Social &amp; campaigns]</p>
          <div className="ab-soc">
            <p className="pl-big">Posts, carousels and reels we make for the brands we work with, planned around what each business needs to say.</p>
            <ul className="ab-wall">
              {wall.map((x) => (
                <li key={x.src}>
                  <Link href={`/work?f=social&p=${x.id}`} aria-label={`${x.name}: social work`}>
                    <span className="ab-wall-m">
                      {x.video ? (
                        <video src={x.video} poster={x.src} muted loop playsInline autoPlay preload="none" aria-hidden="true" />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={x.src} alt="" loading="lazy" />
                      )}
                    </span>
                    <span className="ab-wall-n">{x.name}{x.video ? " · Reel" : ""}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/work?f=social" className="pl-next">See all social work →</Link>
          </div>
        </section>

        <section className="pl-sec" aria-labelledby="ab-think">
          <p className="pl-k" id="ab-think">[What we believe]</p>
          <ol className="ab-why">
            {WHY.map((w, k) => (
              <li key={w.t}>
                <span className="pl-n">{String(k + 1).padStart(2, "0")}</span>
                <h3>{w.t}</h3>
                <p>{w.d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="pl-sec" aria-labelledby="ab-how">
          <p className="pl-k" id="ab-how">[How we work]</p>
          <ol className="pl-steps ab-steps">
            {PROCESS.map((p) => (
              <li key={p.n}><span className="pl-n">{p.n}</span><span><b>{p.title}.</b> {p.copy}</span></li>
            ))}
          </ol>
        </section>

        <section className="pl-sec" aria-labelledby="ab-cl">
          <p className="pl-k" id="ab-cl">[Who we work with]</p>
          <div className="pl-names"><ul>{clients.map((c) => <li key={c}>{c}</li>)}</ul></div>
        </section>

        <section className="pl-sec" aria-labelledby="ab-st">
          <p className="pl-k" id="ab-st">[The studio]</p>
          <div className="ab-studio">
            <a className="ab-big" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.address)}`} target="_blank" rel="noopener noreferrer">{CONTACT.address}</a>
            <a className="ab-big" href={CONTACT.mailto}>{CONTACT.email}</a>
            {CONTACT.phones.map((p) => <a key={p} className="ab-big" href={`tel:+91${p}`}>+91 {fmtPhone(p)}</a>)}
          </div>
        </section>

        <section className="pl-cta" aria-labelledby="ab-ct">
          <p className="pl-k">[Let’s talk]</p>
          <h2 id="ab-ct" className="pl-cta-t" data-rise><Li>Have a business worth growing?</Li> <Li>Let’s build what’s next.</Li></h2>
          <div className="pl-cta-row">
            <a href="#contact" className="b-pri pl-cta-b" data-contact>Start a project <span aria-hidden="true">→</span></a>
            <Link href="/work" className="pl-next">See our work →</Link>
          </div>
        </section>

        <div className="svp-venn pl-foot">
          <Footer base="/" className="svp-footer" />
        </div>
      </main>
    </div>
  );
}
