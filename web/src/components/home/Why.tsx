"use client";

/* (04) Why Soconn: the five reasons as ruled rows. The heading stays in view on the left while the rows pass;
   each row's rule draws in as it arrives, and hovering a row marks its title in the digital yellow.
   Copy: WHY (content.ts). */
import { useEffect, useRef } from "react";
import { WHY } from "@/lib/content";
import { reveal } from "./motion";

export default function Why() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => reveal(ref.current!), []);

  return (
    <section ref={ref} id="why" className="hm wy" data-theme aria-labelledby="wy-title">
      <div className="hm-head" data-in>
        <p className="sc-eyebrow"><b>(04)</b> Why Soconn</p>
        <p className="sc-label hm-head-r">{WHY.length} reasons</p>
      </div>
      <div className="wy-grid">
        <h2 id="wy-title" className="sc-display wy-title" data-in>One team,<br /><i>start to finish.</i></h2>
        <ol className="wy-list">
          {WHY.map((w, i) => (
            <li key={w.t} className="wy-row" data-in data-world="digital">
              <span className="wy-n">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="sc-h3 wy-t"><span>{w.t}</span></h3>
              <p className="wy-d">{w.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
