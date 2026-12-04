"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, SplitText, prefersReduced } from "@/lib/gsap";
import { WHY } from "@/lib/content";

export default function Why() {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current!;
    const reveal = el.querySelector(".why-reveal") as HTMLElement;
    const fine = matchMedia("(pointer: fine)").matches;
    const ctx = gsap.context(() => {
      if (!prefersReduced()) {
        const split = new SplitText(el.querySelector(".why-title"), { type: "lines,words", linesClass: "why-line" });
        gsap.from(split.words, {
          yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.04,
          scrollTrigger: { trigger: el, start: "top 70%" },
        });
        gsap.from(el.querySelectorAll(".why-row"), {
          y: 40, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.08,
          scrollTrigger: { trigger: el.querySelector(".why-list"), start: "top 80%" },
        });
      }
    }, el);

    // floating image that follows the cursor over the list
    let move: ((e: PointerEvent) => void) | null = null;
    if (fine) {
      const xTo = gsap.quickTo(reveal, "x", { duration: 0.5, ease: "power3" });
      const yTo = gsap.quickTo(reveal, "y", { duration: 0.5, ease: "power3" });
      move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        xTo(e.clientX - r.left);
        yTo(e.clientY - r.top);
      };
      el.addEventListener("pointermove", move);
    }
    return () => {
      ctx.revert();
      if (move) el.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <section id="why" data-theme="light" className="why" ref={ref} aria-labelledby="why-title">
      <div className="wrap">
        <div className="why-top">
          <span className="eyebrow">(05) Why Soconn</span>
          <span className="eyebrow">Creative × Technical</span>
        </div>
        <h2 id="why-title" className="why-title display">
          One partner.
          <br />
          Every digital <em>possibility.</em>
        </h2>

        <ul className="why-list" onPointerLeave={() => setHover(null)}>
          {WHY.map((w, i) => (
            <li key={w.t} className={`why-row ${open === i ? "is-open" : ""}`} onPointerEnter={() => setHover(i)}>
              <button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
                <span className="why-n">0{i + 1}</span>
                <span className="why-t">{w.t}</span>
                <span className="why-plus" aria-hidden="true" />
              </button>
              <div className="why-d">
                <p>{w.d}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className={`why-reveal ${hover !== null ? "on" : ""}`} aria-hidden="true">
        {WHY.map((w, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={w.img} src={w.img} alt="" loading="lazy" className={hover === i ? "on" : ""} />
        ))}
      </div>
    </section>
  );
}
