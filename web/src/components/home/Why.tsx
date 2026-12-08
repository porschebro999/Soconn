"use client";

/* (04) Why Soconn: the five reasons as ruled rows. The heading stays in view on the left with a counter
   that follows the row at the middle of the screen; that row is in full ink and marked in the digital yellow,
   the others step back, so the eye reads one reason at a time. Copy: WHY (content.ts). */
import { useEffect, useRef } from "react";
import { WHY } from "@/lib/content";
import { reveal } from "./motion";

const pad = (n: number) => String(n).padStart(2, "0");

export default function Why() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const stop = reveal(el);
    const rows = [...el.querySelectorAll<HTMLElement>(".wy-row")];
    const cur = el.querySelector<HTMLElement>(".wy-cur")!;
    const io = new IntersectionObserver((list) => {
      list.forEach((en) => {
        if (!en.isIntersecting) return;
        rows.forEach((r) => r.toggleAttribute("data-active", r === en.target));
        cur.textContent = pad(rows.indexOf(en.target as HTMLElement) + 1);
      });
    }, { rootMargin: "-46% 0px -46% 0px" });
    rows.forEach((r) => io.observe(r));
    return () => { stop(); io.disconnect(); };
  }, []);

  return (
    <section ref={ref} id="why" className="hm wy" data-theme aria-labelledby="wy-title">
      <div className="hm-head" data-in>
        <p className="sc-eyebrow"><b>(04)</b> Why Soconn</p>
        <p className="sc-label hm-head-r">{WHY.length} reasons</p>
      </div>
      <div className="wy-grid">
        <div className="wy-side">
          <h2 id="wy-title" className="sc-display" data-in>One team,<br /><i>start to finish.</i></h2>
          <p className="wy-count" aria-hidden="true" data-in><span className="wy-cur">01</span><span> / {pad(WHY.length)}</span></p>
        </div>
        <ol className="wy-list">
          {WHY.map((w, i) => (
            <li key={w.t} className="wy-row" data-in data-world="digital" data-active={i === 0 ? "" : undefined}>
              <span className="wy-n">{pad(i + 1)}</span>
              <h3 className="sc-h3 wy-t"><span>{w.t}</span></h3>
              <p className="wy-d">{w.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
