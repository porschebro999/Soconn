"use client";

/* How we work (after the Butter reference): a sentence with five icon tiles set
   between its words. Scrolling makes the tiles tumble out of the text and land
   in a "process" window; the window then slides aside and each stage is read out
   word by word while its tile lights up and the playhead moves along. */
import { useEffect, useRef, useState } from "react";
import { Search, Compass, PenTool, Rocket, RefreshCw, type LucideIcon } from "lucide-react";
import { gsap, ScrollTrigger, SplitText } from "@/lib/gsap";
import { PROCESS } from "@/lib/content";

const ICONS: LucideIcon[] = [Search, Compass, PenTool, Rocket, RefreshCw];
const PHRASES = [
  "discover what makes your business tick,",
  "shape a clear strategy,",
  "create the work,",
  "launch it into the world and",
  "keep evolving it with you.",
];

function Tile({ i, big = false }: { i: number; big?: boolean }) {
  const Icon = ICONS[i];
  return (
    <span className={`ap2-tile v${i} ${big ? "is-big" : ""}`}>
      <Icon strokeWidth={1.6} aria-hidden />
    </span>
  );
}

function offsetRel(el: HTMLElement, root: HTMLElement) {
  let x = 0, y = 0, n: HTMLElement | null = el;
  while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent as HTMLElement | null; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

export default function Approach() {
  const ref = useRef<HTMLElement>(null);
  const [stage, setStage] = useState(-1);

  useEffect(() => {
    const el = ref.current!;
    const mm = gsap.matchMedia();

    // the scroll story runs on every screen size; phones get a stacked layout (see sections.css)
    mm.add({ isMob: "(max-width: 900px)", motion: "(prefers-reduced-motion: no-preference)" }, (mctx) => {
      const { isMob, motion } = mctx.conditions as { isMob: boolean; motion: boolean };
      if (!motion) return;
      el.classList.add("is-motion");
      const stageEl = el.querySelector(".ap2-stage") as HTMLElement;
      const sentSlots = [...el.querySelectorAll<HTMLElement>(".ap2-sentence .ap2-slot")];
      const panelSlots = [...el.querySelectorAll<HTMLElement>(".ap2-panel .ap2-pslot")];
      const tiles = [...el.querySelectorAll<HTMLElement>(".ap2-fly")];
      const cache: { dx: number; dy: number; s: number }[] = [];

      const measure = () => {
        tiles.forEach((t, i) => {
          const to = offsetRel(panelSlots[i], stageEl);
          const from = offsetRel(sentSlots[i], stageEl);
          Object.assign(t.style, { left: `${to.x}px`, top: `${to.y}px`, width: `${to.w}px`, height: `${to.h}px` });
          cache[i] = { dx: from.x - to.x, dy: from.y - to.y, s: from.w / to.w };
        });
      };
      measure();
      ScrollTrigger.addEventListener("refreshInit", measure);

      const blocks = [...el.querySelectorAll<HTMLElement>(".ap2-block")];
      const splits = blocks.map((b) => new SplitText(b.querySelector("p")!, { type: "words" }));

      const tl = gsap.timeline({ defaults: { ease: "none" } });
      // 1. tiles tumble out of the sentence into the window
      tiles.forEach((t, i) => {
        const at = i * 0.08;
        tl.fromTo(t,
          { x: () => cache[i].dx, y: () => cache[i].dy, scale: () => cache[i].s },
          { x: 0, y: 0, scale: 1, duration: 1, ease: "power2.inOut" }, at);
        tl.fromTo(t.firstElementChild, { rotationX: 0, rotationY: 0, z: 0 },
          { rotationX: i % 2 ? 360 : -360, rotationY: i % 3 ? 180 : -180, duration: 1, ease: "power1.inOut", transformPerspective: 700 }, at);
        tl.fromTo(t.firstElementChild, { scale: 1 }, { scale: 1.35, duration: 0.5, ease: "power1.out", yoyo: true, repeat: 1 }, at);
      });
      tl.fromTo(".ap2-panel", { y: () => window.innerHeight * 0.75 }, { y: 0, duration: 1.05, ease: "power3.out" }, 0.15);
      tl.to(".ap2-sentence", { opacity: 0.08, y: -50, duration: 0.9 }, 0.3);
      tl.to(".ap2-sentence", { autoAlpha: 0, duration: 0.3 }, 1.25);
      // 2. window slides aside (desktop) or glides up under the heading (phones)
      const panelEl = el.querySelector(".ap2-panel") as HTMLElement;
      const headEl = el.querySelector(".ap2-head-row") as HTMLElement;
      if (isMob) {
        tl.to(".ap2-rig", { y: () => -(panelEl.offsetTop - (headEl.offsetTop + headEl.offsetHeight) - 18), duration: 0.7, ease: "power2.inOut" }, 1.3);
      } else {
        tl.to(".ap2-rig", { x: () => stageEl.offsetWidth * 0.24, scale: 0.74, duration: 0.7, ease: "power2.inOut" }, 1.3);
      }
      // 3. stages read out one by one
      const t0 = 2.0, per = 1.0;
      blocks.forEach((b, i) => {
        const s = t0 + i * per;
        tl.fromTo(b, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.2, ease: "power2.out" }, s);
        tl.fromTo(splits[i].words, { opacity: 0.12 }, { opacity: 1, stagger: 0.5 / splits[i].words.length, duration: 0.15 }, s + 0.1);
        if (i < blocks.length - 1) tl.to(b, { autoAlpha: 0, y: -30, duration: 0.18, ease: "power2.in" }, s + per - 0.18);
      });
      tl.fromTo(".ap2-head", { left: "0%" }, { left: "100%", duration: per * blocks.length }, t0);
      tl.to({}, { duration: 0.3 });

      const total = tl.duration();
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: () => "+=" + window.innerHeight * 5,
        pin: true,
        scrub: 1,
        animation: tl,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const t = self.progress * total;
          setStage(t < t0 ? -1 : Math.min(blocks.length - 1, Math.floor((t - t0) / per)));
        },
      });

      return () => {
        ScrollTrigger.removeEventListener("refreshInit", measure);
        st.kill(); tl.kill(); splits.forEach((s) => s.revert());
        el.classList.remove("is-motion");
        tiles.forEach((t) => t.removeAttribute("style"));
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="approach" data-theme="light" className="ap2" ref={ref} aria-labelledby="ap-title">
      <div className="ap2-stage">
        <div className="ap2-head-row wrap">
          <span className="eyebrow">(04) How we work</span>
          <h2 id="ap-title" className="ap2-title">Five stages, <em>one</em> rhythm.</h2>
        </div>

        <p className="ap2-sentence wrap">
          We{" "}
          {PHRASES.map((ph, i) => (
            <span key={i}>
              <span className="ap2-slot" aria-hidden="true"><Tile i={i} /></span> {ph}{" "}
            </span>
          ))}
        </p>

        <div className="ap2-rig">
          <div className="ap2-panel" aria-hidden="true">
            <div className="ap2-bar">
              <i /><i /><i />
              <span>soconn / process.timeline</span>
              <b>05 stages</b>
            </div>
            <div className="ap2-slots">
              {PROCESS.map((p, i) => (
                <div key={p.n} className={`ap2-pcell ${stage === i ? "is-on" : ""} ${stage > i ? "is-done" : ""}`}>
                  <span className="ap2-pslot"><Tile i={i} big /></span>
                  <span className="ap2-plabel"><em>{p.n}</em> {p.title}</span>
                </div>
              ))}
            </div>
            <div className="ap2-track">
              {PROCESS.map((p) => <span key={p.n} />)}
              <i className="ap2-head" />
            </div>
          </div>
          <div className="ap2-tiles" aria-hidden="true">
            {ICONS.map((_, i) => (
              <span className={`ap2-fly ${stage === i ? "is-on" : ""} ${stage > i ? "is-done" : ""}`} key={i}><Tile i={i} big /></span>
            ))}
          </div>
        </div>

        <div className="ap2-copy wrap">
          {PROCESS.map((p) => (
            <article key={p.n} className="ap2-block">
              <span className="eyebrow">Stage {p.n} / 05</span>
              <h3>{p.title}</h3>
              <p>{p.copy}</p>
              <ul>{p.out.map((o) => <li key={o}>{o}</li>)}</ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
