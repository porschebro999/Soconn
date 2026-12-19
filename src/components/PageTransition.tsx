"use client";

/* Going from one page to another, after avivashishta.com: a painted city wipes across the screen from the left,
   a beam of light sweeps across it, the new page's name rises in big serif bottom-left with the city and the place on the right,
   the new page loads under it, then the words lift away and the picture shrinks into the new page's opening card,
   which has that same picture as its background (lib/places.ts), so the picture never leaves: it becomes the page.
   The card's title and words arrive once the picture has settled. A page without a picture card (Our work, About)
   gets the older close: the picture closes into a rounded frame and fades.
   It plays only on the way into one of those pages, once that page's picture has loaded; going home, and every other
   page change, is a plain navigation. Hashes, the contact panel's [data-contact] links,
   new tabs, modified clicks and reduced motion are left alone. Mounted once in the root layout. */
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PILLARS } from "@/lib/content";
import { PLACES, placeOf, type Place } from "@/lib/places";
import "@/app/transition.css";

const NAMES: Record<string, string> = {
  "/": "Home",
  "/services": "What we do",
  "/work": "Our work",
  "/about": "About",
  "/contact": "Let’s talk",
};
const nameOf = (path: string) =>
  NAMES[path] ?? PILLARS.find((p) => path === `/services/${p.slug}`)?.title ?? NAMES["/" + path.split("/")[1]] ?? "Soconn";

const COVER = 750; // ms for the wipe to cover the screen
const HOLD = 2900; // ms from the click before it opens: the picture holds for about two seconds with the name up, so Marine Drive is seen

export default function PageTransition() {
  const router = useRouter();
  const path = usePathname();
  const el = useRef<HTMLDivElement>(null);
  const pic = useRef<HTMLImageElement>(null);
  const [name, setName] = useState("");
  const [place, setPlace] = useState<Place>(PLACES["/contact"]);
  const job = useRef<{ to: string; covered: boolean; arrived: boolean; at: number } | null>(null);
  const timers = useRef<number[]>([]);
  const ready = useRef(new Set<string>());

  const later = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)); };

  const done = (o: HTMLDivElement) => {
    delete o.dataset.state; o.setAttribute("aria-hidden", "true");
    document.documentElement.classList.remove("pt-on");
    window.dispatchEvent(new Event("soconn:landed"));
  };
  // the new page is in and the cover is shut: lift the words, then shrink the picture into the page's card
  const reveal = () => {
    const j = job.current, o = el.current;
    if (!j || !o || !j.covered || !j.arrived) return;
    job.current = null;
    later(Math.max(0, HOLD - (performance.now() - j.at)), () => { // j.at: the click
      const card = document.querySelector<HTMLElement>(".sc-open-sky[data-photo]");
      window.dispatchEvent(new Event("soconn:revealed"));
      if (!card) {
        o.dataset.state = "reveal";
        later(1150, () => done(o));
        return;
      }
      /* as on avivashishta.com: the name fades (.3s), then the frame closes into the card in one quick ease-out (.7s);
         only the frame moves, never the picture. The card is measured against the page's own width and height (without
         the scrollbar), the same box the fixed overlay fills, so the frame lands exactly on the card's edges */
      o.dataset.state = "lift";
      later(240, () => {
        const r = card.getBoundingClientRect(), d = document.documentElement;
        o.style.setProperty("--ct", `${r.top}px`); o.style.setProperty("--cl", `${r.left}px`);
        o.style.setProperty("--cr", `${d.clientWidth - r.right}px`); o.style.setProperty("--cb", `${Math.max(0, d.clientHeight - r.bottom)}px`);
        o.dataset.state = "land";
        later(560, () => document.documentElement.classList.remove("pt-on")); // the card's words come in as the frame settles
        later(760, () => done(o));
      });
    });
  };

  useEffect(() => {
    // the picture decoded ahead of the first click, so the wipe never shows an empty frame
    // a city plays only once its picture has loaded (a picture not made yet means a plain page change)
    const pre = () => Object.values(PLACES).forEach((pl) => {
      const im = new Image(); im.onload = () => ready.current.add(pl.img); im.src = pl.img; im.decode?.().catch(() => {});
    });
    const idle = (window as Window & { requestIdleCallback?: (f: () => void) => number }).requestIdleCallback;
    const preload = () => { if (idle) idle(pre); else window.setTimeout(pre, 1500); };
    // on the home page they wait for the hero to be up: loading alongside it they slowed its first seconds
    const w = window as Window & { __heroReady?: boolean };
    if (location.pathname === "/" && !w.__heroReady) window.addEventListener("hero:ready", preload, { once: true });
    else preload();

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.hasAttribute("data-contact") || a.hasAttribute("download") || (a.target && a.target !== "_self")) return;
      const href = a.getAttribute("href") || "";
      if (href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      const pl = placeOf(url.pathname);
      if (!pl || !ready.current.has(pl.img)) return; // only on the way into a page with a city; every other page change is a plain one
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const o = el.current;
      if (!o) return;
      e.preventDefault();
      if (job.current) return; // one at a time
      timers.current.forEach(clearTimeout); timers.current = [];
      const to = url.pathname + url.search + url.hash;
      setName(nameOf(url.pathname));
      setPlace(pl);
      if (pic.current && pic.current.getAttribute("src") !== pl.img) pic.current.src = pl.img; // now, not after React's next render
      job.current = { to, covered: false, arrived: false, at: performance.now() };
      o.removeAttribute("aria-hidden");
      delete o.dataset.state;
      document.documentElement.classList.add("pt-on"); // the new page's opening words wait for the picture to land
      void o.offsetWidth; // restart from the open state
      o.dataset.state = "cover";
      router.prefetch(to);
      later(COVER, () => {
        const j = job.current;
        if (!j) return;
        j.covered = true;
        router.push(to);
        // a page that never arrives (an error) must not leave the screen covered
        later(5000, () => { if (job.current === j) { j.arrived = true; reveal(); } });
      });
    };
    document.addEventListener("click", onClick, true);
    return () => { window.removeEventListener("hero:ready", preload); document.removeEventListener("click", onClick, true); timers.current.forEach(clearTimeout); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // the route has changed: wait two frames for the new page to paint, then open
  useEffect(() => {
    const j = job.current;
    if (!j || !j.covered) return;
    requestAnimationFrame(() => requestAnimationFrame(() => { if (job.current === j) { j.arrived = true; reveal(); } }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  return (
    <div ref={el} className="pt" aria-hidden="true">
      <div className="pt-pic">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={pic} src={place.img} alt="" decoding="async" draggable={false} />
        <span className="pt-shine" />
      </div>
      <p className="pt-name"><span className="pt-mask"><span>{name}.</span></span></p>
      <p className="pt-place">
        <span className="pt-mask"><span className="pt-k">{place.spot}</span></span>
        <span className="pt-mask"><span className="pt-city">{place.city}</span></span>
      </p>
    </div>
  );
}
