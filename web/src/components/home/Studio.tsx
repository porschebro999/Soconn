"use client";

/* (01) The studio, after Verūm's reel → studio sequence (vrmstudio.ro), told in Soconn's own world.
   A. The screen in the sky (pinned): the section opens on a full-bleed wall of three real Soconn reels while a
      sentence reads out across it in big spread-out words ("A brand · is a · feeling."). Scrolling pulls the
      camera back: the wall turns out to be a screen standing in the hero's painted Marine Drive sky, the cloud
      bank rising in front of its foot, and the sky settles into the same rounded frame as the hero.
   B. The studio on ink: the wordmark on the left (leaning toward the pointer), and on the right who Soconn is,
      lit word by word as it scrolls through, with the founders.
   Reduced motion: the screen sits in the sky with the last line, and the paragraph shows in full. */
import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap, ScrollTrigger, prefersReduced } from "@/lib/gsap";
import { FOUNDERS } from "@/lib/content";
import { finePointer, onHeroReady } from "./motion";

type Word = { t: string; i?: boolean; tag?: string };
/* what the screen says, three words at a time; the small tags name the pillar behind each word */
const SAY: Word[][] = [
  [{ t: "A brand" }, { t: "is a" }, { t: "feeling.", i: true }],
  [{ t: "We make", tag: "Brand & Creative" }, { t: "people", tag: "Marketing & Growth" }, { t: "feel it.", i: true }],
  [{ t: "Then we" }, { t: "make it", tag: "Digital & Search" }, { t: "move.", i: true, tag: "AI & Automation" }],
  [{ t: "Under" }, { t: "one" }, { t: "roof.", i: true }],
];
const SPOKEN = SAY.map((p) => p.map((w) => w.t).join(" ")).join(" ");

/* three upright reels side by side make one 16:9 screen; the second set takes over once the screen settles */
const REELS = [["sc2", "sc1"], ["sc6", "sc10"], ["sc5", "sc8"]];

const TEXT =
  "Soconn is a creative and digital growth studio in Mumbai. We bring strategy, creativity, marketing and technology together to help businesses build stronger brands, reach the right audiences and operate smarter.";

export default function Studio() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const stage = el.querySelector<HTMLElement>(".sv-stage")!;
    const screen = el.querySelector<HTMLElement>(".sv-screen")!;
    const vids = [...el.querySelectorAll<HTMLVideoElement>(".sv-reels video")];
    const setA = vids.filter((v) => v.dataset.set === "a");
    const setB = vids.filter((v) => v.dataset.set === "b");
    const count = el.querySelector<HTMLElement>(".sv-n")!;
    let onScreen = false, late = false;
    const play = () => {
      setA.forEach((v) => (onScreen && !late ? v.play().catch(() => {}) : v.pause()));
      setB.forEach((v) => (onScreen && late ? v.play().catch(() => {}) : v.pause()));
    };

    if (prefersReduced()) {
      el.classList.add("is-static");
      late = true;
      const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; play(); });
      io.observe(stage);
      return () => { io.disconnect(); vids.forEach((v) => v.pause()); };
    }

    const offs: Array<() => void> = [];
    const ctx = gsap.context(() => {
      /* how far the screen must grow to cover the whole stage, about its own centre */
      const cover = () => {
        const s = stage.getBoundingClientRect(), r = screen.getBoundingClientRect();
        const w = screen.offsetWidth, h = screen.offsetHeight;
        const cx = r.left - s.left + r.width / 2, cy = r.top - s.top + r.height / 2;
        return Math.max((2 * Math.max(cx, s.width - cx)) / w, (2 * Math.max(cy, s.height - cy)) / h) * 1.02;
      };
      const phrases = gsap.utils.toArray<HTMLElement>(".sv-ph", el);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: stage, start: "top top", end: () => "+=" + innerHeight * 3.2, pin: true, scrub: 0.8, invalidateOnRefresh: true,
          onUpdate: (s) => {
            const p = s.progress;
            count.textContent = String(Math.min(4, Math.floor(p * 4) + 1)).padStart(2, "0");
            const l = p > 0.5;
            if (l !== late) { late = l; play(); }
          },
        },
      });
      // the camera pulls back: screen, sky and cloud bank at their own depths
      tl.fromTo(screen, { scale: cover }, { scale: 1, duration: 0.5, ease: "power2.inOut" }, 0);
      tl.fromTo(".sv-sky", { scale: 1.4 }, { scale: 1, duration: 0.5, ease: "power2.inOut" }, 0);
      tl.fromTo(".sv-clouds", { yPercent: 90 }, { yPercent: 0, duration: 0.42, ease: "power2.out" }, 0.12);
      tl.fromTo(".sv-world", { clipPath: "inset(0px 0px 0px 0px round 0px)" },
        { clipPath: () => { const f = getComputedStyle(el).getPropertyValue("--sc-frame").trim() || "16px"; return `inset(${f} ${f} ${f} ${f} round 28px)`; }, duration: 0.12 }, 0.42);
      tl.fromTo(".sv-top", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.08 }, 0.46);
      tl.fromTo(".sv-ui", { opacity: 0 }, { opacity: 1, duration: 0.06 }, 0.44);
      // the second set of reels takes over, one column after the other
      el.querySelectorAll(".sv-col").forEach((c, i) => {
        tl.fromTo(c.querySelector("[data-set='b']"), { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0.5 + i * 0.025);
      });
      // what the screen says: each line arrives word by word, holds, then lifts away for the next
      phrases.forEach((ph, k) => {
        const ws = ph.querySelectorAll(".sv-w");
        const at = k * 0.25;
        if (k > 0) tl.fromTo(ws, { opacity: 0, yPercent: 45, filter: "blur(10px)" },
          { opacity: 1, yPercent: 0, filter: "blur(0px)", stagger: 0.025, duration: 0.07, ease: "power2.out" }, at + 0.02);
        if (k < phrases.length - 1) tl.to(ws, { opacity: 0, yPercent: -45, filter: "blur(8px)", stagger: 0.02, duration: 0.05, ease: "power2.in" }, at + 0.19);
      });
      tl.to({}, { duration: 0.02 }, 0.98);

      ScrollTrigger.create({ trigger: stage, start: "top bottom", end: "bottom top", onToggle: (s) => { onScreen = s.isActive; play(); } });

      /* (B) the paragraph lights up word by word while it crosses the screen */
      gsap.fromTo(".sv-txt .sv-tw", { opacity: 0.14 }, {
        opacity: 1, stagger: 0.5, ease: "none",
        scrollTrigger: { trigger: ".sv-txt", start: "top 78%", end: "bottom 52%", scrub: 0.6 },
      });
      gsap.fromTo(".sv-after > *", { opacity: 0, y: 36 }, {
        opacity: 1, y: 0, stagger: 0.12, duration: 1.1, ease: "power3.out",
        scrollTrigger: { trigger: ".sv-after", start: "top 88%" },
      });
    }, el);

    /* the wordmark leans toward the pointer; in the sky, sky, screen and clouds shift at their own depths */
    const mark = el.querySelector<HTMLElement>(".sv-mark")!;
    if (finePointer()) {
      const depth: Array<[HTMLElement, number]> = [[el.querySelector(".sv-sky")!, -10], [screen, 8], [el.querySelector(".sv-clouds")!, 22]];
      const xs = depth.map(([n]) => gsap.quickTo(n, "x", { duration: 1.2, ease: "power3" }));
      const shift = (e: PointerEvent) => { const f = e.clientX / innerWidth - 0.5; depth.forEach(([, d], i) => xs[i](f * d)); };
      stage.addEventListener("pointermove", shift);
      offs.push(() => stage.removeEventListener("pointermove", shift));
      gsap.set(mark, { transformPerspective: 900 });
      const rx = gsap.quickTo(mark, "rotateX", { duration: 0.8, ease: "power3" });
      const ry = gsap.quickTo(mark, "rotateY", { duration: 0.8, ease: "power3" });
      const body = el.querySelector<HTMLElement>(".sv-body")!;
      const move = (e: PointerEvent) => {
        const r = body.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 34);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 22);
      };
      const leave = () => { rx(0); ry(0); };
      body.addEventListener("pointermove", move); body.addEventListener("pointerleave", leave);
      offs.push(() => { body.removeEventListener("pointermove", move); body.removeEventListener("pointerleave", leave); });
    }

    const off = onHeroReady(() => ScrollTrigger.refresh());
    return () => { ctx.revert(); off(); offs.forEach((o) => o()); vids.forEach((v) => v.pause()); };
  }, []);

  return (
    <section ref={ref} id="studio" className="sv" data-theme aria-labelledby="sv-title">
      <div className="sv-stage">
        <div className="sv-world">
          <div className="sv-sky" aria-hidden="true"><img src="/hero/sky-blue.webp" alt="" decoding="async" draggable={false} /></div>
          <div className="sv-grain" aria-hidden="true" />

          <div className="sv-top">
            <p className="sc-eyebrow"><b>(01)</b> The studio</p>
            <p className="sc-label">Mumbai · one team, four disciplines</p>
          </div>

          <div className="sv-screen">
            <div className="sv-reels" aria-hidden="true">
              {REELS.map((pair, i) => (
                <div className="sv-col" key={i}>
                  {pair.map((r, j) => (
                    <video key={r} data-set={j ? "b" : "a"} src={`/hero/reels/${r}.mp4`} poster={`/hero/posters/${r}.jpg`}
                      muted loop playsInline preload="none" />
                  ))}
                </div>
              ))}
            </div>
            <div className="sv-shade" aria-hidden="true" />
            <div className="sv-ui" aria-hidden="true">
              <span>Soconn Media</span><span>Brand · Marketing · Digital · AI</span>
              <span>Work from the studio</span><span><b className="sv-n">01</b> / 04</span>
            </div>
            <h2 id="sv-title" className="sr-only">{SPOKEN}</h2>
            <div className="sv-say" aria-hidden="true">
              {SAY.map((p, k) => (
                <p className="sv-ph" key={k}>
                  {p.map((w, j) => (
                    <span className="sv-w" key={j}>
                      {w.i ? <i>{w.t}</i> : w.t}
                      {w.tag && <small>{w.tag}</small>}
                    </span>
                  ))}
                </p>
              ))}
            </div>
          </div>

          <div className="sv-clouds" aria-hidden="true"><img src="/hero/clouds-front-blue.webp" alt="" decoding="async" draggable={false} /></div>
        </div>
      </div>

      <div className="sv-body">
        <div className="sv-side">
          <p className="sc-eyebrow">Studio</p>
          <div className="sv-mark" aria-hidden="true"><span className="brand-logo" /></div>
        </div>
        <div className="sv-main">
          <p className="sv-txt">
            {TEXT.split(" ").map((w, i) => <span key={i}>{i > 0 && " "}<span className="sv-tw">{w}</span></span>)}
          </p>
          <div className="sv-after">
            <p className="sv-sub">
              Not isolated services: four connected pillars on one strategy, planned together, made in-house and measured on what they do for your business.
            </p>
            <div className="sv-team">
              <p className="sc-label">Founded by</p>
              <ul>{FOUNDERS.map((f) => <li key={f}>{f}</li>)}</ul>
            </div>
            <Link className="sc-link" href="/about">About the studio <i aria-hidden="true">↗</i></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
