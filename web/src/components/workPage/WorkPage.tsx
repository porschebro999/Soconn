"use client";

/* /work — layout and motion after asapiece.com/work, with Soconn's own projects.
   List view: an endless, slowly drifting index of project names; hovering one lights it,
   sets the header title and swaps the preview at the bottom right.
   Case view: the preview opens to full screen, then (scroll, swipe or click) settles into a
   strip of the project's screens with a short note, services and the live link. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import ThemeToggle from "@/components/ui/ThemeToggle";
import ContactPop from "@/components/ui/ContactPop";
import SiteMenu from "@/components/SiteMenu";
import NavLinks from "@/components/NavLinks";
import { gsap } from "@/lib/gsap";
import { PROJECTS, WORK_GALLERY, SOCIAL, CTA_LABEL, DISCIPLINES, type Discipline } from "@/lib/content";

/* filters by discipline; a discipline appears only once there is real work behind it */
type Filter = "all" | Discipline;
const SHORT: Record<Discipline, string> = { branding: "Branding", social: "Social & Campaigns", websites: "Websites", seo: "SEO & Search", ai: "AI & Automation" };
const FILTERS: [Filter, string][] = [
  ["all", "All"],
  ...DISCIPLINES.filter((d) => PROJECTS.some((p) => p.disciplines.includes(d.key))).map((d) => [d.key, SHORT[d.key]] as [Filter, string]),
];
const label = (d: Discipline) => DISCIPLINES.find((x) => x.key === d)!.label;

/* the case note says what Soconn did, from the project's disciplines; nothing beyond what is known */
const aboutOf = (p: (typeof PROJECTS)[number]) => {
  if (p.device === "private") return `${p.name} is still behind a sign-in, so there is nothing public to show yet. Ask us for a walkthrough.`;
  const parts = [`${p.name}${p.place ? `, ${p.place}` : ""}: ${p.category.toLowerCase()}.`];
  if (p.disciplines.includes("websites"))
    parts.push(p.status === "Delivered"
      ? "Soconn designed and built the website in-house, from first layout to launch."
      : "Soconn is designing and building the website in-house; the link shows the work in progress.");
  if (p.disciplines.includes("social") && p.disciplines.includes("websites"))
    parts.push("We also create the brand’s social content: see it under Social & Campaigns.");
  return parts.join(" ");
};

/* one shot in a case strip: a website screen, a post, or a reel (video + poster) */
type Shot = { src: string; w: number; h: number; video?: string };
type View = { shots: Shot[]; cover: string | null; about: string; social: boolean };

const ITEMS = PROJECTS.map((p) => {
  const shots: Shot[] = (WORK_GALLERY[p.id] ?? []).map(([src, w, h]) => ({ src, w, h }));
  const social = SOCIAL[p.id];
  const web: View = { shots, cover: shots[0]?.src ?? null, about: aboutOf(p), social: false };
  const soc: View | null = social
    ? { shots: social.items, cover: social.cover.src, about: social.about, social: true }
    : null;
  return {
    ...p,
    sub: [p.category, p.place].filter(Boolean).join(", "),
    web,
    soc,
    services: p.disciplines.map(label).join(", "),
  };
});
type Item = (typeof ITEMS)[number];
/* under Social & Campaigns a case shows its posts and reels; elsewhere its website, or its social work if it has no site */
const viewOf = (p: Item, f: Filter): View => ((f === "social" || !p.web.shots.length) && p.soc ? p.soc : p.web);

const pad = (n: number) => String(n).padStart(2, "0");

export default function WorkPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const items = useMemo(() => (filter === "all" ? ITEMS : ITEMS.filter((p) => p.disciplines.includes(filter))), [filter]);
  const [cur, setCur] = useState(0); // index into ITEMS (stable across filters)
  const [open, setOpen] = useState<number | null>(null); // index into ITEMS
  const [phase, setPhase] = useState<"hero" | "detail">("hero");
  const [copies, setCopies] = useState(4);

  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const hovered = useRef<number | null>(null); // row under the pointer (index into ITEMS)
  const slotCur = useRef(0); // project sitting in the top slot (index into ITEMS)
  const openRef = useRef(open);
  openRef.current = open;

  /* page chrome: this page owns its scroll; drop the homepage's loading lock */
  useEffect(() => {
    document.body.classList.remove("loading");
    const q = new URLSearchParams(location.search);
    const f = q.get("f") as Filter | null;
    if (f && FILTERS.some(([k]) => k === f)) setFilter(f);
    const id = q.get("p");
    const i = ITEMS.findIndex((p) => p.id === id);
    if (i >= 0) { setCur(i); setOpen(i); }
  }, []);

  // keep the lit project inside the current filter
  useEffect(() => {
    if (items.length && !items.includes(ITEMS[cur])) setCur(ITEMS.indexOf(items[0]));
  }, [items, cur]);

  /* enough copies of the list: one above the slot, the rest to fill the screen below it */
  useEffect(() => {
    const calc = () => {
      const row = window.innerWidth <= 760 ? 58 : 36;
      setCopies(Math.max(3, Math.ceil(window.innerHeight / (items.length * row)) + 2));
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, [items.length]);

  /* the index (after the reference): the row in the top slot is the live project.
     It steps up one row every few seconds; wheel, trackpad, touch-drag and arrow keys move the rows
     freely, then they settle on the nearest row. Whatever lands in the slot sets title + preview. */
  useEffect(() => {
    const vp = viewport.current!, tr = track.current!, n = items.length;
    if (!n) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const STEP_MS = 4000;
    let pos = 0, target = 0, last = performance.now(), lastInput = last, wheeling = 0, raf = 0, slot = -1;
    let rowH = 36, slotY = 15;
    const measure = () => {
      const r = tr.children[0] as HTMLElement | undefined;
      rowH = r?.offsetHeight || 36;
      slotY = window.innerWidth <= 760 ? 96 : 15;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(tr);

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (openRef.current === null) {
        if (wheeling && now - wheeling > 140) { target = Math.round(target); wheeling = 0; }
        if (!reduce && !wheeling && hovered.current === null && now - lastInput > STEP_MS) {
          target = Math.round(target) + 1;
          lastInput = now;
        }
        pos += (target - pos) * (1 - Math.exp(-dt * 6));
        if (Math.abs(target - pos) < 0.0005) pos = target;
        const m = ((pos % n) + n) % n;
        tr.style.transform = `translate3d(0,${(slotY - (n + m) * rowH).toFixed(2)}px,0)`;
        const phys = n + Math.round(m); // the physical row sitting in the slot
        if (phys !== slot) {
          tr.children[slot]?.classList.remove("is-slot");
          tr.children[phys]?.classList.add("is-slot");
          slot = phys;
          slotCur.current = ITEMS.indexOf(items[phys % n]);
          if (hovered.current === null) setCur(slotCur.current);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const nudge = (rows: number) => { target += rows; lastInput = performance.now(); };
    const onWheel = (e: WheelEvent) => {
      if (openRef.current !== null) return;
      e.preventDefault();
      const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const px = e.deltaMode === 1 ? d * 16 : d;
      nudge(Math.max(-3, Math.min(3, px * 0.022)));
      wheeling = performance.now();
    };
    let ty = 0, t0 = 0;
    const onTs = (e: TouchEvent) => { if (openRef.current !== null) return; ty = e.touches[0].clientY; t0 = target; };
    const onTm = (e: TouchEvent) => {
      if (openRef.current !== null) return;
      e.preventDefault();
      target = t0 + (ty - e.touches[0].clientY) / rowH;
      lastInput = performance.now();
      wheeling = lastInput;
    };
    const onKey = (e: KeyboardEvent) => {
      if (openRef.current !== null) return;
      if (e.key === "ArrowDown") { e.preventDefault(); nudge(1); target = Math.round(target); }
      else if (e.key === "ArrowUp") { e.preventDefault(); nudge(-1); target = Math.round(target); }
      else if (e.key === "Enter" && document.activeElement === document.body) setOpenFromSlot.current?.();
    };
    const host = vp.closest(".wk") as HTMLElement;
    host.addEventListener("wheel", onWheel, { passive: false });
    host.addEventListener("touchstart", onTs, { passive: true });
    host.addEventListener("touchmove", onTm, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      tr.querySelectorAll(".is-slot").forEach((el) => el.classList.remove("is-slot"));
      host.removeEventListener("wheel", onWheel);
      host.removeEventListener("touchstart", onTs);
      host.removeEventListener("touchmove", onTm);
      window.removeEventListener("keydown", onKey);
    };
  }, [copies, items]);

  const setOpenFromSlot = useRef<(() => void) | null>(null);

  /* ---------- case view ---------- */
  const setUrl = (id: string | null) =>
    history.replaceState(null, "", id ? `/work?p=${id}` : "/work");

  const openCase = useCallback((i: number) => {
    setCur(i);
    setPhase("hero");
    setOpen(i);
    setUrl(ITEMS[i].id);
  }, []);

  setOpenFromSlot.current = () => openCase(slotCur.current);

  // hero grows out of the preview frame (desktop), or simply fades in
  useEffect(() => {
    if (open === null) return;
    const hero = heroRef.current!, from = frame.current?.getBoundingClientRect();
    const fromPreview = from && from.width > 0 && window.innerWidth > 760;
    gsap.killTweensOf(hero);
    if (fromPreview) {
      gsap.fromTo(hero,
        { left: from.left, top: from.top, width: from.width, height: from.height },
        { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight, duration: 1.1, ease: "expo.inOut",
          clearProps: "left,top,width,height" });
    } else {
      gsap.fromTo(hero, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out", clearProps: "opacity" });
    }
    // only on the first open, not on "next project"
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open !== null]);

  const closeCase = useCallback(() => {
    const el = root.current!.querySelector(".wk-case");
    gsap.to(el, {
      opacity: 0, duration: 0.45, ease: "power2.inOut",
      onComplete: () => { setOpen(null); setPhase("hero"); gsap.set(el, { clearProps: "opacity" }); },
    });
    setUrl(null);
  }, []);

  const nextCase = useCallback(() => {
    if (open === null) return;
    const list = items.length ? items : ITEMS;
    const k = list.findIndex((p) => p.id === ITEMS[open].id);
    const n = ITEMS.indexOf(list[(k + 1) % list.length]);
    setPhase("hero");
    setOpen(n);
    setCur(n);
    setUrl(ITEMS[n].id);
  }, [open, items]);

  // hero → strip: the full-screen image settles into the first slot of the strip
  const toDetail = useCallback(() => {
    if (phase === "detail" || open === null || !viewOf(ITEMS[open], filter).shots.length) return;
    const hero = heroRef.current!, strip = stripRef.current!;
    strip.scrollLeft = 0;
    setPhase("detail");
    requestAnimationFrame(() => {
      const first = strip.querySelector<HTMLElement>(".wk-shot");
      if (!first) return;
      const r = first.getBoundingClientRect();
      gsap.fromTo(hero, { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight, opacity: 1 }, {
        left: r.left, top: r.top, width: r.width, height: r.height,
        duration: 0.9, ease: "expo.inOut",
        onComplete: () => { gsap.set(hero, { opacity: 0 }); },
      });
      gsap.fromTo(strip.querySelectorAll(".wk-shot:not(:first-child)"), { opacity: 0, x: 60 },
        { opacity: 1, x: 0, duration: 0.9, ease: "expo.out", stagger: 0.07, delay: 0.45 });
      gsap.fromTo(root.current!.querySelectorAll(".wk-info > *"), { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.06, delay: 0.55 });
    });
  }, [phase, open, filter]);

  const toHero = useCallback(() => {
    if (phase !== "detail") return;
    const hero = heroRef.current!;
    gsap.set(hero, { opacity: 1 });
    gsap.to(hero, { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight, duration: 0.85, ease: "expo.inOut",
      clearProps: "left,top,width,height" });
    setPhase("hero");
  }, [phase]);

  // new project: reset the hero
  useEffect(() => {
    if (heroRef.current && phase === "hero" && !gsap.isTweening(heroRef.current))
      gsap.set(heroRef.current, { opacity: 1, clearProps: "left,top,width,height" });
  }, [open, phase]);

  // inputs inside the case view: wheel / swipe / keys
  useEffect(() => {
    if (open === null) return;
    const el = root.current!.querySelector<HTMLElement>(".wk-case")!;
    let lock = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = performance.now();
      const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (phase === "hero") {
        if (d > 8 && now > lock) { lock = now + 1000; toDetail(); }
        return;
      }
      const s = stripRef.current!;
      if (d < -8 && s.scrollLeft <= 0 && now > lock) { lock = now + 1000; toHero(); return; }
      s.scrollLeft += d;
    };
    let ty = 0;
    const onTs = (e: TouchEvent) => { ty = e.touches[0].clientY; };
    const onTe = (e: TouchEvent) => {
      const dy = ty - e.changedTouches[0].clientY;
      if (dy > 40) toDetail();
      else if (dy < -40) toHero();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCase();
      else if (e.key === "ArrowDown") toDetail();
      else if (e.key === "ArrowUp") toHero();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTs, { passive: true });
    el.addEventListener("touchend", onTe);
    window.addEventListener("keydown", onKey);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTs);
      el.removeEventListener("touchend", onTe);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, phase, toDetail, toHero, closeCase]);

  const head: Item = ITEMS[open ?? cur];
  const shown = open !== null ? ITEMS[open] : null;
  const sv = shown ? viewOf(shown, filter) : null;
  const pos = shown ? (items.findIndex((p) => p.id === shown.id) + 1 || ITEMS.indexOf(shown) + 1) : 0;
  const total = shown && items.some((p) => p.id === shown.id) ? items.length : ITEMS.length;

  return (
    <div className={`wk ${open !== null ? "is-open" : ""} ${phase === "detail" ? "is-detail" : ""}`} ref={root}>
      <header className="wk-head">
        <div className="wk-title">
          <span className="wk-x" aria-hidden="true">×</span>
          <span className="wk-cur" aria-live="polite">{head.name}</span>
          <span className="wk-cur-sub">({head.sub})</span>
        </div>
        <div className="wk-filters" role="group" aria-label="Filter projects">
          {FILTERS.map(([k, l]) => (
            <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}>
              [<span>{l}</span>]
            </button>
          ))}
        </div>
        <nav className="wk-nav" aria-label="Main">
          <Link href="/" className="wk-logo" aria-label="Soconn Media, home"><span className="brand-logo" aria-hidden="true" /></Link>
          <NavLinks />
          <ContactPop label={CTA_LABEL} />
          <ThemeToggle />
          <SiteMenu className="wk-menu" />
        </nav>
      </header>

      <main>
        <h1 className="sr-only">Soconn Media: selected work</h1>

        <div
          className="wk-list"
          ref={viewport}
          onPointerLeave={() => { hovered.current = null; setCur(slotCur.current); }}
        >
          <div className="wk-track" ref={track}>
            {Array.from({ length: copies }).flatMap((_, c) =>
              items.map((p) => {
                const i = ITEMS.indexOf(p);
                return (
                  <button
                    type="button"
                    key={`${c}-${p.id}`}
                    className="wk-row"
                    aria-hidden={c > 0 || undefined}
                    tabIndex={c > 0 ? -1 : 0}
                    onPointerEnter={(e) => { if (e.pointerType === "mouse") { hovered.current = i; setCur(i); } }}
                    onFocus={() => setCur(i)}
                    onClick={() => openCase(i)}
                  >
                    <b>{p.name}</b>
                    <span>({p.sub})</span>
                  </button>
                );
              }),
            )}
          </div>
        </div>

        <div className="wk-preview">
          <button type="button" className="wk-vcs" onClick={() => openCase(cur)}>[View case study]</button>
          <div className="wk-frame" ref={frame} onClick={() => openCase(cur)}>
            {ITEMS.map((p, i) =>
              viewOf(p, filter).social ? (
                // social: the chosen cover, whole, over a soft blurred copy of itself
                <span key={p.id} className={`wk-post ${i === cur ? "is-on" : ""}`} style={{ "--bg": `url(${viewOf(p, filter).cover})` } as React.CSSProperties}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={viewOf(p, filter).cover!} alt="" />
                </span>
              ) : viewOf(p, filter).cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={p.id} src={viewOf(p, filter).cover!} alt="" className={i === cur ? "is-on" : ""} />
              ) : (
                <div key={p.id} className={`wk-private ${i === cur ? "is-on" : ""}`}>Private preview</div>
              ),
            )}
          </div>
        </div>
      </main>

      {/* ---------- case view ---------- */}
      {shown && sv && (
        <section className="wk-case" aria-label={`${shown.name} case study`}>
          <div className="wk-hero" ref={heroRef} onClick={toDetail}>
            {sv.social && sv.cover ? (
              <span key={shown.id + "s"} className="wk-post is-on" style={{ "--bg": `url(${sv.cover})` } as React.CSSProperties}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sv.cover} alt={`${shown.name} social work`} />
              </span>
            ) : sv.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={shown.id} src={sv.cover} alt={`${shown.name} website`} />
            ) : (
              <div className="wk-private is-on">Private preview</div>
            )}
          </div>

          <div className={`wk-strip ${sv.social ? "is-social" : ""}`} ref={stripRef}>
            {sv.shots.map(({ src, w, h, video }, k) => (
              <figure key={src} className={`wk-shot ${video ? "is-reel" : ""}`} style={{ aspectRatio: `${w} / ${h}` }}>
                {video ? (
                  <video src={video} poster={src} muted loop playsInline autoPlay preload="none" aria-label={`${shown.name} reel`} />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={src} alt={k === 0 ? `${shown.name} ${sv.social ? "social post" : "website"}` : ""} loading={k > 1 ? "lazy" : undefined} />
                )}
                {video && <figcaption>[Reel]</figcaption>}
              </figure>
            ))}
          </div>

          <div className="wk-info">
            <div className="wk-about">
              <h2>[About]</h2>
              <p>{sv.about}</p>
            </div>
            <dl className="wk-meta">
              <div><dt>[Services]</dt><dd>{shown.services}</dd></div>
              <div><dt>[Status]</dt><dd>{shown.status}</dd></div>
              <div><dt>[Credits]</dt><dd>Soconn Media</dd></div>
            </dl>
          </div>

          <div className="wk-bar">
            <button type="button" onClick={closeCase}>[Close]</button>
            {phase === "hero" && sv.shots.length > 0 && (
              <button type="button" onClick={toDetail}>[Details]</button>
            )}
            {shown.device !== "private" && shown.url && (
              <a href={shown.url} target="_blank" rel="noreferrer">[Visit site ↗]</a>
            )}
            <button type="button" onClick={nextCase}>[Next project]</button>
            <span className="wk-count">{pad(pos)} / {pad(total)}</span>
          </div>
        </section>
      )}
    </div>
  );
}
