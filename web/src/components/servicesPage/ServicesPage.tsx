"use client";

/* /services — layout and motion after madeinevolve.com/services, with Soconn's own content.
   One pinned scene:
   A. intro: service names in a row, a four-column grid (labels, lists, image card, paragraph)
   B. the card opens to full screen; the names spread across the top and turn white
   C. scroll steps through the five services: the image dissolves grain by grain into the next,
      the active name lights up with its deliverables and a large statement sits at the bottom
   then a black panel of overlapping dotted circles and the footer. */
import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { PROJECTS, PILLARS, SERVICE_PAGE, CTA_LABEL, STRATEGY } from "@/lib/content";
import Footer from "@/components/Footer";
import { createStage, type Stage } from "./dissolve";
import ThemeToggle from "@/components/ui/ThemeToggle";
import ContactPop from "@/components/ui/ContactPop";
import SiteMenu from "@/components/SiteMenu";
import NavLinks from "@/components/NavLinks";

const AREAS = SERVICE_PAGE.areas.map((a) => ({ ...a, svc: PILLARS.find((p) => p.key === a.key)! }));
const ROMAN = ["I", "II", "III", "IV"];
// four overlapping pillar circles around a strategy core: [cx, cy, r] in a 1400 × 760 box, labels on each circle's top
const CIRCLES: [number, number, number][] = [
  [330, 500, 250], [570, 420, 310], [830, 420, 310], [1070, 500, 250],
];
const CORE: [number, number, number] = [700, 470, 74];

export default function ServicesPage() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    document.body.classList.remove("loading");
    window.__lenis?.start();
    window.scrollTo(0, 0);

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stageEl = el.querySelector<HTMLElement>(".svp-stage")!;
    const media = el.querySelector<HTMLElement>(".svp-media")!;
    const canvas = el.querySelector<HTMLCanvasElement>(".svp-canvas")!;
    const imgs = [...el.querySelectorAll<HTMLImageElement>(".svp-src")];
    const card = el.querySelector<HTMLElement>(".svp-card")!;
    const names = [...el.querySelectorAll<HTMLElement>(".svp-name")];

    let stage: Stage | null = null;
    if (!reduce) stage = createStage(canvas, imgs);
    if (!stage) el.classList.add("no-gl");

    // which service is lit (DOM classes only: no React re-render inside the scroll loop)
    let active = -1;
    const setActive = (i: number) => {
      if (i === active) return;
      active = i;
      el.querySelectorAll(".svp-name").forEach((n, k) => n.classList.toggle("is-on", k === i));
      el.querySelectorAll(".svp-line").forEach((n, k) => n.classList.toggle("is-on", k === i));
      el.querySelectorAll(".svp-src").forEach((n, k) => n.classList.toggle("is-on", k === i));
    };

    const mm = gsap.matchMedia();
    mm.add({ isMob: "(max-width: 760px)", motion: "(prefers-reduced-motion: no-preference)" }, (ctx) => {
      const { isMob, motion } = ctx.conditions as { isMob: boolean; motion: boolean };
      if (!motion) { setActive(0); return; }
      el.classList.add("is-motion");

      // card rect → clip insets on the full-screen media
      const clip = { t: 0, r: 0, b: 0, l: 0 };
      const measure = () => {
        const s = stageEl.getBoundingClientRect(), c = card.getBoundingClientRect();
        return { t: c.top - s.top, r: s.right - c.right, b: Math.max(0, s.bottom - c.bottom), l: c.left - s.left };
      };
      const applyClip = () => {
        media.style.clipPath = `inset(${clip.t.toFixed(1)}px ${clip.r.toFixed(1)}px ${clip.b.toFixed(1)}px ${clip.l.toFixed(1)}px)`;
      };
      // names: from a centred group to spread edge to edge
      const spread = () => {
        gsap.set(names, { clearProps: "transform" });
        if (isMob) return names.map(() => 0);
        const row = el.querySelector<HTMLElement>(".svp-names")!.getBoundingClientRect();
        const rs = names.map((n) => n.getBoundingClientRect());
        const pad = Math.max(4, row.width * 0.004);
        const free = row.width - pad * 2 - rs.reduce((a, r) => a + r.width, 0);
        let x = row.left + pad;
        return rs.map((r) => { const dx = x - r.left; x += r.width + free / (rs.length - 1); return dx; });
      };
      let dxs = spread();
      const onRefresh = () => { dxs = spread(); };
      ScrollTrigger.addEventListener("refreshInit", onRefresh);

      const prog = { v: 0 };
      const render = () => {
        stage?.set(prog.v);
        setActive(Math.min(AREAS.length - 1, Math.floor(prog.v + 0.5)));
      };

      const tl = gsap.timeline({ defaults: { ease: "none" } });
      // A → B: open the card, retire the grid, spread and light the names
      tl.fromTo(clip, { t: () => measure().t, r: () => measure().r, b: () => measure().b, l: () => measure().l },
        { t: 0, r: 0, b: 0, l: 0, duration: 1, ease: "power2.inOut", onUpdate: applyClip, onStart: applyClip }, 0);
      tl.to(".svp-grid", { y: () => -window.innerHeight * 0.12, autoAlpha: 0, duration: 0.55, ease: "power1.in" }, 0);
      // phones keep the names wrapped in place (a transform would also re-anchor the deliverables list)
      if (!isMob) names.forEach((n, i) => tl.to(n, { x: () => dxs[i], duration: 1, ease: "power2.inOut" }, 0));
      tl.to(".svp-names", { color: "#f8f8f6", duration: 0.35 }, 0.45);
      tl.to(".svp-shade", { opacity: 1, duration: 0.6 }, 0.4);
      // C: hold on each service, then dissolve to the next
      tl.to({}, { duration: 0.7 });
      for (let i = 1; i < AREAS.length; i++) {
        tl.to(prog, { v: i, duration: 1, ease: "power1.inOut", onUpdate: render });
        tl.to({}, { duration: 0.7 });
      }

      const units = tl.duration();
      const st = ScrollTrigger.create({
        trigger: stageEl,
        start: "top top",
        end: () => "+=" + window.innerHeight * units * 0.85,
        pin: true,
        scrub: 0.6,
        animation: tl,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const t = self.progress * units;
          el.classList.toggle("is-stage", t > 0.85);
          // white header over the images and the black close that follows
          el.classList.toggle("head-light", t > 0.5);
        },
      });
      render();
      applyClip();

      // black panel: circles settle in, labels follow
      const venn = el.querySelector(".svp-venn")!;
      gsap.fromTo(venn.querySelectorAll(".svp-c, .svp-core"), { scale: 0.82, opacity: 0, transformOrigin: "50% 50%" },
        { scale: 1, opacity: 1, duration: 1.6, ease: "power3.out", stagger: 0.08, scrollTrigger: { trigger: venn, start: "top 75%" } });
      gsap.fromTo(venn.querySelectorAll(".svp-lab"), { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.8, ease: "power2.out", stagger: 0.08, delay: 0.5, scrollTrigger: { trigger: venn, start: "top 75%" } });

      return () => {
        ScrollTrigger.removeEventListener("refreshInit", onRefresh);
        st.kill(); tl.kill();
        media.style.clipPath = "";
        gsap.set(names, { clearProps: "x" });
        gsap.set([".svp-grid", ".svp-names", ".svp-shade"], { clearProps: "all" });
        el.classList.remove("is-motion", "is-stage", "head-light");
      };
    });

    // images decode after first paint: re-measure once they are in
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);

    return () => {
      window.removeEventListener("load", refresh);
      mm.revert();
      stage?.destroy();
    };
  }, []);

  return (
    <div className="svp" ref={root}>
      <header className="svp-head">
        <Link href="/" className="svp-logo" aria-label="Soconn Media, home">
          <span className="brand-logo" aria-hidden="true" />
        </Link>
        <nav aria-label="Main">
          <NavLinks />
        </nav>
        <div className="svp-r">
          <ThemeToggle />
          <ContactPop className="svp-contact" label={CTA_LABEL} />
          <SiteMenu className="svp-menu" />
        </div>
      </header>

      <main>
        <h1 className="sr-only">What Soconn Media does: brand and creative, marketing and growth, digital and search, AI and automation</h1>

        <section className="svp-stage" aria-label="Our services">
          <div className="svp-media" aria-hidden="true">
            <canvas className="svp-canvas" />
            {AREAS.map((a, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={a.key} className={`svp-src ${i === 0 ? "is-on" : ""}`} src={a.img} alt="" crossOrigin="anonymous" />
            ))}
            <div className="svp-shade" />
          </div>

          <div className="svp-names">
            {AREAS.map((a, i) => (
              <div className={`svp-name ${i === 0 ? "is-on" : ""}`} key={a.key}>
                <span className="svp-name-t">{a.name}<sup>{i + 1}</sup></span>
                <div className="svp-sub">
                  <ul>{a.svc.deliver.slice(0, 6).map((d) => <li key={d}>{d}</li>)}</ul>
                  <Link href={`/services/${a.svc.slug}`} className="svp-explore">Explore {a.svc.title}</Link>
                </div>
              </div>
            ))}
          </div>

          <div className="svp-grid">
            <div className="svp-row">
              <span className="svp-label">Main Areas</span>
              <ul className="svp-list">{AREAS.map((a) => <li key={a.key}>{a.svc.title}</li>)}</ul>
            </div>
            <div className="svp-row">
              <span className="svp-label">Selected Work</span>
              <ul className="svp-list">{PROJECTS.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
            </div>
            <div className="svp-card" aria-hidden="true" style={{ backgroundImage: `url(${AREAS[0].img})` }} />
            <div className="svp-copy">
              <p>{SERVICE_PAGE.intro}</p>
              <p className="i2">{SERVICE_PAGE.intro2}</p>
              <p className="i3">{SERVICE_PAGE.intro3}</p>
            </div>
          </div>

          <div className="svp-lines">
            {AREAS.map((a, i) => (
              <p className={`svp-line ${i === 0 ? "is-on" : ""}`} key={a.key}>
                {a.line.map((wd, k) =>
                  wd.s ? <small key={k}>{wd.t}</small> : <span key={k}>{wd.t} </span>,
                )}
              </p>
            ))}
          </div>
        </section>

        {/* reduced motion / no script: the services as plain blocks */}
        <section className="svp-static" aria-label="Services in detail">
          {AREAS.map((a, i) => (
            <article key={a.key}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.img} alt="" loading="lazy" />
              <h2>{a.svc.title}<sup>{i + 1}</sup></h2>
              <ul>{a.svc.deliver.map((d) => <li key={d}>{d}</li>)}</ul>
              <p>{a.line.map((wd) => wd.t).join(" ")}</p>
              <Link href={`/services/${a.svc.slug}`} className="svp-explore">Explore {a.svc.title}</Link>
            </article>
          ))}
        </section>

        <section className="svp-venn" aria-label="How the services connect">
          <p className="svp-venn-k">[How it connects]</p>
          <svg viewBox="0 0 1400 760" role="img" aria-label="Four overlapping circles, one per pillar, around a core of strategy">
            {CIRCLES.map(([cx, cy, r], i) => (
              <g key={i}>
                <circle className="svp-c" cx={cx} cy={cy} r={r} />
                <g transform={`translate(${cx} ${cy - r})`}>
                  <g className="svp-lab">
                    <circle r="3.2" />
                    <text x={i === CIRCLES.length - 1 ? -12 : 12} y="-10" textAnchor={i === CIRCLES.length - 1 ? "end" : "start"}>
                      <tspan className="svp-lab-l">{ROMAN[i]}. {AREAS[i].svc.title.toUpperCase()}</tspan>
                      <tspan className="svp-lab-s">{ROMAN[i]}. {AREAS[i].name}</tspan>
                    </text>
                  </g>
                </g>
              </g>
            ))}
            <g className="svp-core">
              <circle className="svp-core-c" cx={CORE[0]} cy={CORE[1]} r={CORE[2]} />
              <text x={CORE[0]} y={CORE[1] + 5} textAnchor="middle">{STRATEGY.title.toUpperCase()}</text>
            </g>
          </svg>
          <p className="svp-venn-note">{STRATEGY.copy}</p>
          <Footer base="/" className="svp-footer" />
        </section>
      </main>
    </div>
  );
}
