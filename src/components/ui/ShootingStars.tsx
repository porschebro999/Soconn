"use client";

/* Shooting stars for the night sky (user ask 2026-12-16): now and then a streak crosses the sky, at a random place,
   angle, length and speed, never on a fixed path. Only at night (html[data-sky=night], lib/skyPhase.ts), only while
   the sky is on screen and the tab is visible, and never under reduced motion. Sits behind the cloud bank. */
import { useEffect, useRef } from "react";

const r = (a: number, b: number) => a + Math.random() * (b - a);

export default function ShootingStars() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seen = false, timer = 0;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    io.observe(el);

    const shoot = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      const s = document.createElement("span");
      s.className = "sc-meteor";
      const right = Math.random() < 0.5;
      const ang = right ? r(14, 38) : r(142, 166); // always falling, either way across
      const len = r(80, 190), go = r(240, 520);
      s.style.left = `${r(0.08, 0.92) * w}px`;
      s.style.top = `${r(0.02, 0.45) * h}px`;
      s.style.width = `${len}px`;
      el.appendChild(s);
      const a = s.animate(
        [
          { transform: `rotate(${ang}deg) translateX(0) scaleX(.3)`, opacity: 0 },
          { opacity: 1, offset: 0.15 },
          { opacity: 0.9, offset: 0.7 },
          { transform: `rotate(${ang}deg) translateX(${go}px) scaleX(1)`, opacity: 0 },
        ],
        { duration: r(650, 1300), easing: "cubic-bezier(.3,.1,.6,1)" },
      );
      a.onfinish = () => s.remove();
    };

    const loop = () => {
      if (seen && !document.hidden && document.documentElement.dataset.sky === "night") {
        shoot();
        if (Math.random() < 0.18) setTimeout(shoot, r(180, 600)); // sometimes two close together
      }
      timer = window.setTimeout(loop, r(1400, 5200));
    };
    timer = window.setTimeout(loop, r(600, 2200));
    return () => { clearTimeout(timer); io.disconnect(); };
  }, []);

  return <div ref={box} className="sc-meteors" aria-hidden="true" />;
}
