"use client";

/* (05) Clients: every brand Soconn has worked with, as a centred column of names on ink. Names are brightest
   at the middle of the screen and fade with distance from it; hovering one brings up a picture of the work,
   leaning with the pointer's speed. Names and pictures: clientList, PROJECTS and SOCIAL (content.ts). */
import { useEffect, useRef } from "react";
import Link from "next/link";
import { PROJECTS, SOCIAL, clientList } from "@/lib/content";
import { finePointer, follower, reveal } from "./motion";

type Shot = { src: string; w: number; h: number; category: string };
const shotFor = (name: string): Shot | null => {
  const p = PROJECTS.find((x) => x.name === name);
  if (!p || p.device === "private") return null;
  const m = p.main ?? SOCIAL[p.id]?.cover;
  return m ? { src: m.src, w: m.w, h: m.h, category: p.category } : null;
};

export default function Clients() {
  const ref = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const names = clientList();

  useEffect(() => {
    const el = ref.current!;
    const stopReveal = reveal(el);
    const items = [...el.querySelectorAll<HTMLElement>(".cl-name")];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* fade by distance from the middle of the screen, only while the list is on screen */
    let raf = 0, live = false;
    const paint = () => {
      raf = 0;
      const mid = innerHeight / 2;
      items.forEach((n) => {
        const r = n.getBoundingClientRect();
        const d = Math.min(1, Math.abs(r.top + r.height / 2 - mid) / (innerHeight * 0.55));
        n.style.setProperty("--d", d.toFixed(3));
      });
    };
    const onScroll = () => { if (live && !raf) raf = requestAnimationFrame(paint); };
    const io = new IntersectionObserver(([en]) => { live = en.isIntersecting; if (live) onScroll(); });
    if (!reduce) {
      io.observe(el.querySelector(".cl-list")!);
      addEventListener("scroll", onScroll, { passive: true });
      addEventListener("resize", onScroll);
    }

    /* the picture that follows the pointer */
    const offs: Array<() => void> = [];
    let f: ReturnType<typeof follower> | null = null;
    if (finePointer()) {
      const anchor = card.current!;
      const box = anchor.firstElementChild as HTMLElement;
      const img = box.querySelector("img")!;
      const cat = box.querySelector("span")!;
      f = follower(anchor, reduce ? 0 : 7);
      let current: HTMLElement | null = null;
      const show = (n: HTMLElement | null) => {
        if (n === current) return;
        current = n;
        const src = n?.dataset.src;
        if (!n || !src) { box.removeAttribute("data-on"); return; }
        img.src = src;
        box.style.setProperty("--ar", n.dataset.ar!);
        cat.textContent = n.dataset.cat!;
        box.setAttribute("data-on", "");
      };
      items.forEach((n) => {
        const enter = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; f!.move(e.clientX, e.clientY, current === null); show(n); };
        const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { f!.move(e.clientX, e.clientY, current === null); show(n); } };
        const leave = () => show(null);
        n.addEventListener("pointerenter", enter); n.addEventListener("pointermove", move); n.addEventListener("pointerleave", leave);
        offs.push(() => { n.removeEventListener("pointerenter", enter); n.removeEventListener("pointermove", move); n.removeEventListener("pointerleave", leave); });
      });
      const hide = () => show(null);
      addEventListener("scroll", hide, { passive: true });
      offs.push(() => removeEventListener("scroll", hide));
    }

    return () => {
      stopReveal(); io.disconnect(); cancelAnimationFrame(raf); f?.stop(); offs.forEach((o) => o());
      removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={ref} id="clients" className="hm cl" data-theme aria-labelledby="cl-title">
      <div className="hm-head" data-in>
        <p className="sc-eyebrow"><b>(05)</b> Clients</p>
        <p className="sc-label hm-head-r">{names.length} brands</p>
      </div>
      <h2 id="cl-title" className="cl-title sc-display" data-in>{names.length} brands,<br /><i>one studio.</i></h2>
      <p className="cl-hint sc-label" data-in>Brands we have worked with, from façades to desserts</p>
      <ul className="cl-list">
        {names.map((n) => {
          const s = shotFor(n);
          return (
            <li key={n}>
              <Link href="/work" className="cl-name" data-src={s?.src} data-ar={s ? (s.w / s.h).toFixed(3) : undefined} data-cat={s?.category}>
                {n}
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="cl-foot" data-in>
        <Link className="sc-link" href="/work">See the work <i aria-hidden="true">↗</i></Link>
      </p>

      <div ref={card} className="cl-anchor" aria-hidden="true">
        <div className="cl-card">
          <img alt="" decoding="async" />
          <span />
        </div>
      </div>
    </section>
  );
}
