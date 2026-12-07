"use client";

/* Home stage, after avivashishta.com: the reel ring deals out on a paper loading screen, then the world
   (Marine Drive sky + ring) closes into a rounded frame under the header, and one sentence with four
   coloured choices sits below it with three real numbers on the right. */
import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { initHero } from "./heroEngine";
import { CLIENTS, PILLARS, PROJECTS } from "@/lib/content";
import { WORLDS } from "@/lib/worlds";


const LOADER_WORD = "Soconn.";

/* real numbers only, counted from content.ts */
const STATS = [
  { label: "Clients", value: CLIENTS.onSite.length + CLIENTS.drive.length },
  { label: "Delivered", value: PROJECTS.filter((p) => p.status === "Delivered").length },
  { label: "Services", value: PILLARS.length },
];

const pillar = (key: string) => `/services/${PILLARS.find((p) => p.key === key)?.slug ?? ""}`;

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    return initHero(ref.current);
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
  const choice = (label: string, sup: string) => (
    <span className="choice-label">
      <span className="marker" aria-hidden="true" />
      <span>{words(label)}</span>
      <span className="underline" aria-hidden="true" style={{ "--i": n } as CSSProperties} />
      <sup aria-hidden="true">{sup}</sup>
    </span>
  );
  const tone = (w: keyof typeof WORLDS) => ({ "--world": WORLDS[w].world, "--on": WORLDS[w].on }) as CSSProperties;

  return (
    <section className="hero" data-theme="light" id="top" ref={ref} aria-labelledby="home-heading">
      <div className="stage">
        <div className="world-frame" data-open="">
          <div className="world-view">
            <div className="sky">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/hero/marine-drive.jpg" alt="" fetchPriority="high" />
            </div>
          </div>
          <div className="lens" aria-hidden="true">
            <div className="center" />
          </div>
          {/* the bay rises in front of the lower ring as the world is revealed */}
          <div className="world-view world-front" aria-hidden="true">
            <div className="cloud-front">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/hero/marine-drive.jpg" alt="" />
            </div>
          </div>
        </div>

        <div className="below">
          <div className="sentence-wrap">
            <h1 id="home-heading" className="sentence">
              {words("We build")}{" "}
              <span className="nowrap">
                <Link className="choice" href={pillar("brand")} style={tone("blue")}>
                  {choice("brands", "01")}
                </Link>
                {words(",")}
              </span>{" "}
              {words("create")}{" "}
              <Link className="choice" href={pillar("marketing")} style={tone("red")}>
                {choice("demand", "02")}
              </Link>{" "}
              {words("and engineer")}{" "}
              <span className="nowrap">
                <Link className="choice" href={pillar("digital")} style={tone("yellow")}>
                  {choice("growth", "03")}
                </Link>
                {words(",")}
              </span>{" "}
              {words("all under one roof. Or just")}{" "}
              <span className="nowrap">
                <a className="choice" href="#contact" data-contact style={tone("ink")}>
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
