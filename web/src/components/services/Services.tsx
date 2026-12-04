"use client";

/* Services, laid out like the reel reference: a white page with a huge bold
   title top-left, a full-width row of tilted paper cards that bend and flip
   between sets, a short paragraph bottom-right and a small black pill centred.
   Scrolling (pinned) steps through the five services; the index is clickable. */
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap, ScrollTrigger, SplitText, prefersReduced } from "@/lib/gsap";
import { SERVICES } from "@/lib/content";

const ServicesCanvas = dynamic(() => import("./ServicesCanvas"), { ssr: false });
type Lenisish = { scrollTo: (y: number, o?: object) => void };

export default function Services() {
  const ref = useRef<HTMLElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const [mountGL, setMountGL] = useState(false);
  const s = SERVICES[active];

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setMountGL(true), { rootMargin: "800px 0px" });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current!;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: () => "+=" + window.innerHeight * 3.2,
        pin: true,
        onUpdate: (self) => {
          setActive(Math.min(SERVICES.length - 1, Math.floor(self.progress * SERVICES.length * 0.999)));
          (el.querySelector(".sv2-bar i") as HTMLElement).style.transform = `scaleX(${self.progress})`;
        },
      });
      stRef.current = st;
      return () => { stRef.current = null; };
    });
    return () => mm.revert();
  }, []);

  // title lines slide up, paragraph fades, on every change
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced()) return;
    const h = el.querySelector(".sv2-title") as HTMLElement;
    const split = new SplitText(h, { type: "lines", linesClass: "sv2-line", mask: "lines" });
    gsap.fromTo(split.lines, { yPercent: 105 }, { yPercent: 0, duration: 0.9, ease: "power4.out", stagger: 0.07 });
    gsap.fromTo(el.querySelectorAll(".sv2-fade"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.06, delay: 0.15 });
    return () => split.revert();
  }, [active]);

  const choose = (i: number) => {
    const st = stRef.current;
    if (st) {
      const y = st.start + ((i + 0.5) / SERVICES.length) * (st.end - st.start);
      const l = window.__lenis as unknown as Lenisish | null;
      if (l) l.scrollTo(y, { duration: 1.1 }); else window.scrollTo({ top: y, behavior: "smooth" });
    } else setActive(i);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
    const n = (active + d + SERVICES.length) % SERVICES.length;
    choose(n);
    ref.current?.querySelectorAll<HTMLButtonElement>(".sv2-tab")[n]?.focus();
  };

  return (
    <section id="services" data-theme="light" className="sv2" ref={ref} aria-labelledby="sv-title">
      <div className="sv2-top wrap">
        <h2 id="sv-title" className="sv2-title" key={s.key}>
          {s.title}
        </h2>
        <div className="sv2-side">
          <span className="eyebrow">(03) What we do</span>
          <span className="sv2-count" aria-hidden="true">
            {s.n} <i>/</i> 05
          </span>
        </div>
      </div>

      <div className="sv2-stage">{mountGL && <ServicesCanvas active={active} />}</div>

      <div className="sv2-bottom wrap">
        <div className="sv2-tabs" role="tablist" aria-label="Services" onKeyDown={onKey}>
          {SERVICES.map((x, i) => (
            <button
              key={x.key}
              role="tab"
              id={`sv-tab-${x.key}`}
              aria-selected={i === active}
              aria-controls="sv-panel"
              tabIndex={i === active ? 0 : -1}
              className={`sv2-tab ${i === active ? "is-active" : ""}`}
              onClick={() => choose(i)}
            >
              <span>{x.n}</span> {x.short}
            </button>
          ))}
          <div className="sv2-bar" aria-hidden="true"><i /></div>
        </div>

        <a className="sv2-pill" href="#contact">
          Start a project <ArrowUpRight size={14} aria-hidden />
        </a>

        <div className="sv2-copy" id="sv-panel" role="tabpanel" aria-labelledby={`sv-tab-${s.key}`}>
          <p className="sv2-fade">{s.copy}</p>
          <p className="sv2-fade sv2-deliver">{s.deliver.join(" · ")}</p>
        </div>
      </div>
    </section>
  );
}
