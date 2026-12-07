"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { preload } from "react-dom";
import { initHero } from "./heroEngine";
import { ArrowUpRight } from "lucide-react";

/* the script logo (public/brand/soconn-logo.png, 504×75) cut into one piece per letter, in image px:
   "soconn" spans 0–256 and "media" 266–504; the letters are joined, so the cuts are evenly spaced */
const LOGO_SLICES: Array<[number, number]> = [
  [0, 43], [43, 85], [85, 128], [128, 171], [171, 213], [213, 261],
  [261, 314], [314, 361], [361, 409], [409, 456], [456, 504],
];

export default function Hero() {
  // the loader logo is a CSS mask: fetch it with the page so the letters never roll in blank
  preload("/brand/soconn-logo.png", { as: "image", fetchPriority: "high" });
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    return initHero(ref.current);
  }, []);

  return (
    <section className="hero" data-theme="dark" id="top" ref={ref} aria-label="Soconn Media">
      <div className="hero-inner">
        <div className="frame">
          <div className="sky">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/hero/sky.jpg" alt="" />
          </div>
          <canvas className="confetti" />
          <div className="lens" aria-hidden="true">
            <div className="center" />
          </div>
          {/* front clouds: sit over the lower ring and rise into place on reveal (as on the reference) */}
          <div className="cloud-front" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/hero/sky.jpg" alt="" />
          </div>
        </div>

        {/* the logo rolls in piece by piece on the loading screen, then shrinks into the header logo */}
        <p className="loader-brand" aria-hidden="true">
          {LOGO_SLICES.map(([a, b], i) => (
            <span className="lb-mask" key={i} style={{ "--a": a, "--b": b, "--i": i } as CSSProperties}>
              <span className="lb-piece">
                <span className="lb-glyph" />
              </span>
            </span>
          ))}
        </p>
        <div className="loader" aria-hidden="true">
          <small>LOADING REELS</small>
          <div className="count">
            {[0, 1, 2].map((d) => (
              <span className="digit" id={`d${d}`} key={d}>
                <span>{Array.from({ length: 10 }, (_, n) => <span key={n}>{n}</span>)}</span>
              </span>
            ))}
            <sup>%</sup>
          </div>
        </div>

        <div className="copy">
          <div>
            <h1 id="headline">
              We make brands <em>impossible</em> to ignore.
            </h1>
            <p className="sub">
              We build brands, create digital experiences and engineer growth through creativity, strategy and
              technology.
            </p>
          </div>
          <div className="ctas">
            <a className="btn btn-solid" href="#work">
              Explore our work <ArrowUpRight size={16} strokeWidth={1.6} aria-hidden />
            </a>
            <a className="btn btn-line" href="#contact" data-contact>
              Start a project
            </a>
          </div>
        </div>
      </div>
      <div className="hero-dim" aria-hidden="true" />
    </section>
  );
}
