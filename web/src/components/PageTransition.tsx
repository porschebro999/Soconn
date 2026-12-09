"use client";

/* Going from one page to another, after avivashishta.com: the painted Marine Drive wipes across the screen from the left,
   a beam of light sweeps across it, the new page's name rises in big serif bottom-left with "Mumbai" and the place on the right, the new page loads
   under it, then the words lift away and the picture closes into a rounded frame and fades onto the page.
   Every same-site link to another page goes through it; hashes, the contact panel's [data-contact] links,
   new tabs, modified clicks and reduced motion are left alone. Mounted once in the root layout. */
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PILLARS } from "@/lib/content";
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
  const [name, setName] = useState("");
  const job = useRef<{ to: string; covered: boolean; arrived: boolean; at: number } | null>(null);
  const timers = useRef<number[]>([]);

  const later = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)); };

  // the new page is in and the cover is shut: lift the words, open the picture, then rest
  const reveal = () => {
    const j = job.current, o = el.current;
    if (!j || !o || !j.covered || !j.arrived) return;
    job.current = null;
    later(Math.max(0, HOLD - (performance.now() - j.at)), () => { // j.at: the click
      o.dataset.state = "reveal";
      window.dispatchEvent(new Event("soconn:revealed"));
      later(1150, () => { delete o.dataset.state; o.setAttribute("aria-hidden", "true"); });
    });
  };

  useEffect(() => {
    // the picture decoded ahead of the first click, so the wipe never shows an empty frame
    const pre = () => { const im = new Image(); im.src = "/hero/marine-drive.jpg"; im.decode?.().catch(() => {}); };
    const idle = (window as Window & { requestIdleCallback?: (f: () => void) => number }).requestIdleCallback;
    if (idle) idle(pre); else window.setTimeout(pre, 1500);

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.hasAttribute("data-contact") || a.hasAttribute("download") || (a.target && a.target !== "_self")) return;
      const href = a.getAttribute("href") || "";
      if (href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const o = el.current;
      if (!o) return;
      e.preventDefault();
      if (job.current) return; // one at a time
      timers.current.forEach(clearTimeout); timers.current = [];
      const to = url.pathname + url.search + url.hash;
      setName(nameOf(url.pathname));
      job.current = { to, covered: false, arrived: false, at: performance.now() };
      o.removeAttribute("aria-hidden");
      delete o.dataset.state;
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
    return () => { document.removeEventListener("click", onClick, true); timers.current.forEach(clearTimeout); };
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
        <img src="/hero/marine-drive.jpg" alt="" decoding="async" draggable={false} />
        <span className="pt-shine" />
      </div>
      <p className="pt-name"><span className="pt-mask"><span>{name}.</span></span></p>
      <p className="pt-place">
        <span className="pt-mask"><span className="pt-k">Marine Drive · 18.94° N, 72.82° E</span></span>
        <span className="pt-mask"><span className="pt-city">Mumbai</span></span>
      </p>
    </div>
  );
}
