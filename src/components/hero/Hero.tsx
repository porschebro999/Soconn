"use client";

/* Home stage, after avivashishta.com: the reel ring deals out on a paper loading screen, then the world
   (Marine Drive sky + ring) closes into a rounded frame under the header, and one sentence with four
   coloured choices sits below it with three real numbers on the right. */
import ShootingStars from "@/components/ui/ShootingStars";
import { Fragment, useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { initHero } from "./heroEngine";
import { initHeroPreview } from "./heroPreview";
import { CLIENTS, PILLARS, PROJECTS } from "@/lib/content";
import { WORLDS } from "@/lib/worlds";
import { swapSky } from "@/lib/skyPhase";


const LOADER_WORD = "Soconn.";

/* drifting petals and light motes, placed as on the reference (red and yellow, its world colours) */
type Petal = { l: number; t: number; w: number; c: "red" | "yellow"; d: number; dl: number; flip?: boolean };
const PETALS_BACK: Petal[] = [
  { l: 4, t: 14, w: 15, c: "red", d: 29, dl: 0, flip: true }, { l: 14, t: 4, w: 12, c: "yellow", d: 34, dl: -12 },
  { l: 24, t: 26, w: 14, c: "red", d: 31, dl: -21 }, { l: 36, t: 10, w: 10, c: "yellow", d: 37, dl: -5, flip: true },
  { l: 46, t: 30, w: 15, c: "red", d: 27, dl: -16 }, { l: 56, t: 6, w: 12, c: "yellow", d: 33, dl: -27 },
  { l: 66, t: 20, w: 14, c: "red", d: 30, dl: -9, flip: true }, { l: 76, t: 2, w: 10, c: "yellow", d: 36, dl: -24 },
  { l: 86, t: 24, w: 15, c: "red", d: 28, dl: -3 }, { l: 94, t: 12, w: 12, c: "yellow", d: 35, dl: -18, flip: true },
  { l: 30, t: 44, w: 10, c: "red", d: 39, dl: -31 }, { l: 60, t: 40, w: 12, c: "yellow", d: 32, dl: -13 },
];
const PETALS_FRONT: Petal[] = [
  { l: 10, t: 50, w: 22, c: "yellow", d: 23, dl: -6, flip: true }, { l: 40, t: 62, w: 19, c: "red", d: 26, dl: -19 },
  { l: 70, t: 56, w: 26, c: "red", d: 21, dl: -11 }, { l: 88, t: 46, w: 21, c: "yellow", d: 24, dl: -2, flip: true },
  { l: 52, t: 70, w: 18, c: "yellow", d: 28, dl: -23 },
];
// [left %, top %, size px, duration s, delay s]
const MOTES: Array<[number, number, number, number, number]> = [
  [8, 62, 10, 14, -2], [18, 40, 6, 18, -9], [27, 70, 14, 16, -5], [36, 52, 8, 20, -13], [44, 30, 5, 17, -3],
  [53, 66, 12, 15, -11], [61, 44, 7, 19, -7], [69, 74, 16, 14, -1], [77, 36, 6, 21, -15], [85, 58, 11, 16, -8],
  [92, 46, 7, 18, -4], [13, 82, 9, 22, -17], [48, 84, 13, 17, -6], [72, 22, 5, 23, -19],
];
const petalStyle = (p: Petal) => ({
  left: `${p.l}%`, top: `${p.t}%`, width: p.w, height: +(p.w * 0.62).toFixed(2),
  "--c": WORLDS[p.c].world, animationDuration: `${p.d}s`, animationDelay: `${p.dl}s`,
}) as CSSProperties;

/* real numbers only, counted from content.ts */
const STATS = [
  { label: "Clients", value: CLIENTS.onSite.length + CLIENTS.drive.length },
  { label: "Delivered", value: PROJECTS.filter((p) => p.status === "Delivered").length },
  { label: "Services", value: PILLARS.length },
];

const pillar = (key: string) => `/services/${PILLARS.find((p) => p.key === key)?.slug ?? ""}`;

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  /* arriving from another page: the loading state is on before the first paint, and leaving takes the landed state
     along, or the last visit's sentence, numbers and sky show under the loading screen (user report 2026-12-22) */
  useLayoutEffect(() => {
    const c = document.body.classList;
    c.add("loading");
    return () => c.remove("loading", "framed", "ready", "sky-on");
  }, []);

  useEffect(() => {
    if (!ref.current) return;
    swapSky(ref.current);   // before the hero waits on its sky pictures, so it waits on the right ones
    const stopHero = initHero(ref.current);
    const stopPreview = initHeroPreview(ref.current);
    return () => { stopPreview(); stopHero(); };
  }, []);

  /* every word sits in its own mask and rises in order */
  let n = 0;
  const words = (text: string): ReactNode =>
    text.split(" ").map((w, i) => (
      <Fragment key={i}>
        {i > 0 && " "}
        <span className="wm">
          <span style={{ "--i": n++ } as CSSProperties}>{w}</span>
        </span>
      </Fragment>
    ));
  /* the underline runs under the word only; the hover colour covers the word and its small number */
  const choice = (label: string, sup: string) => (
    <>
      <span className="marker" aria-hidden="true" />
      <span className="choice-label">
        <span>{words(label)}</span>
        <span className="underline" aria-hidden="true" />
      </span>
      <sup aria-hidden="true">{sup}</sup>
    </>
  );
  /* --k: the choice's number, which staggers its underline and small number (reference: 0.9 s / 1 s + 0.08 s each) */
  const tone = (w: keyof typeof WORLDS, k: number) => ({ "--world": WORLDS[w].world, "--on": WORLDS[w].on, "--k": k }) as CSSProperties;

  return (
    <section className="hero" data-theme="light" id="top" ref={ref} aria-labelledby="home-heading">
      <div className="stage">
        <div className="world-frame" data-open="">
          {/* back of the world: the painted sky (Marine Drive blue) and the far petals */}
          <div className="world-view">
            <div className="sky">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/sky/sky-day.webp" data-sky="sky" alt="" fetchPriority="high" decoding="async" />
            </div>
            <ShootingStars />
            <div className="petals" aria-hidden="true">
              {PETALS_BACK.map((p, i) => <span className="petal" key={i} data-flip={p.flip ? "" : undefined} style={petalStyle(p)} />)}
            </div>
          </div>
          <div className="lens" aria-hidden="true">
            <div className="center" />
          </div>
          {/* front of the world: the cloud bank rises over the lower ring, near petals and motes drift past */}
          <div className="world-view world-front" aria-hidden="true">
            <div className="cloud-layer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/sky/clouds-day.webp" data-sky="clouds" alt="" decoding="async" />
            </div>
            <div className="petals">
              {PETALS_FRONT.map((p, i) => <span className="petal" key={i} data-flip={p.flip ? "" : undefined} style={petalStyle(p)} />)}
            </div>
            <div className="motes">
              {MOTES.map(([l, t, s, d, dl], i) => (
                <span className="mote" key={i} style={{ left: `${l}%`, top: `${t}%`, width: s, height: s, animationDuration: `${d}s`, animationDelay: `${dl}s` }} />
              ))}
            </div>
          </div>
        </div>

        <div className="below">
          <div className="sentence-wrap">
            <h1 id="home-heading" className="sentence">
              {words("Bring the idea. We build the")}{" "}
              <span className="nowrap">
                <Link className="choice" href={pillar("tech")} data-world="tech" style={tone("blue", 1)}>
                  {choice("product", "01")}
                </Link>
                {words(",")}
              </span>{" "}
              {words("add the")}{" "}
              <span className="nowrap">
                <Link className="choice" href={pillar("ai")} data-world="ai" style={tone("red", 2)}>
                  {choice("intelligence", "02")}
                </Link>
                {words(",")}
              </span>{" "}
              <Link className="choice" href={pillar("automation")} data-world="automation" style={tone("yellow", 3)}>
                {choice("automate", "03")}
              </Link>{" "}
              <span className="nowrap">
                {words("the busywork.")}
              </span>{" "}
              {words("Or just")}{" "}
              <span className="nowrap">
                <a className="choice" href="#contact" data-contact data-world="talk" style={tone("ink", 4)}>
                  {choice("talk to us", "04")}
                </a>
                {words(".")}
              </span>
            </h1>
          </div>
          <div className="meta-wrap">
            <dl className="meta">
              {STATS.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>
                    <span data-count={s.value}>{s.value}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* loading screen: the wordmark rolls in letter by letter, then shrinks into the header */}
      <p className="loader-brand" aria-hidden="true">
        {[...LOADER_WORD].map((ch, i) => (
          <span className="lb-mask" key={i}>
            <span style={{ "--i": i } as CSSProperties}>{ch}</span>
          </span>
        ))}
      </p>
      {/* bottom left, under the wordmark and level with the counter; heroEngine shows it and does the skipping */}
      <div className="skip-intro">
        <button type="button" className="sc-pill" aria-label="Skip intro">
          <svg className="sc-arrow" viewBox="0 0 12 12" aria-hidden="true"><path d="M1.6 6h8.4M6.5 2.4 10.1 6 6.5 9.6" /></svg>
        </button>
        <span aria-hidden="true">Skip intro</span>
      </div>
      <div className="loader" aria-hidden="true">
        <small>Loading reels</small>
        <div className="count">
          {[0, 1, 2].map((d) => (
            <span className="digit" id={`d${d}`} key={d}>
              <span>{Array.from({ length: 10 }, (_, k) => <span key={k}>{k}</span>)}</span>
            </span>
          ))}
          <sup>%</sup>
        </div>
      </div>
    </section>
  );
}
