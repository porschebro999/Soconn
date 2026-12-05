"use client";

import { useEffect, useRef } from "react";
import { initHero } from "./heroEngine";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { POSITIONING } from "@/lib/content";

export default function Hero() {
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

        <button type="button" className="skip-intro">Skip intro</button>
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
              <span className="sub-line">{POSITIONING.line}</span>
              {POSITIONING.support}
            </p>
          </div>
          <div className="ctas">
            <Link className="btn btn-solid" href="/services">
              Explore what we do <ArrowUpRight size={16} strokeWidth={1.6} aria-hidden />
            </Link>
            <a className="btn btn-line" href="#work">
              Selected work
            </a>
          </div>
        </div>
      </div>
      <div className="hero-dim" aria-hidden="true" />
    </section>
  );
}
