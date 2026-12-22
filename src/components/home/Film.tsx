"use client";

/* The film and the gallery, between (01) the studio and (02) what we do. Pinned and scrubbed by scroll:
   1. The film arrives filling the screen and holds a moment.
   2. The camera pulls back: the film is a screen on the back wall of a concrete room.
   3. It walks through the room's left doorway into a curved gallery in the same concrete and on round it, slowing past
      each project; the visitor drags to look around (components/home/gallery.ts, galleryPath.ts). Click a work and it
      comes off the wall, its story beside it.
   4. It comes back into the room through the right doorway and turns round to the film, still playing, and lets go.
   The page shows the film and the room itself (a <video> on the photo) until the 3D has loaded; the 3D starts from
   exactly that picture, so the hand-over can't be seen. With reduced motion: the film full width, then the works as a
   list that opens the same way. Everything loads only when the section comes near; the film plays only while it is in
   view and the camera is in the room. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { gsap, ScrollTrigger, prefersReduced, refreshOnce } from "@/lib/gsap";
import { GALLERY } from "@/lib/content";
import type { Gallery } from "./gallery";
import { BZ, T_HOLD, T_ZOOM, TOTAL, pose } from "./galleryPath";
import { onHeroReady } from "@/lib/motion";
import Arrow from "@/components/ui/Arrow";

/* where the screen sits in /film/room.jpg, as fractions of the image */
const SCREEN = { x: 852.25 / 2560, y: 479.39 / 1440, w: 855.50 / 2560, h: 481.22 / 1440 };
const pad = (n: number) => String(n).padStart(2, "0");

export default function Film() {
  const ref = useRef<HTMLElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const gal = useRef<Gallery | null>(null);
  const from = useRef<DOMRect | null>(null);   // where the opened work came from, to fly back to
  const [sound, setSound] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [pinned, setPinned] = useState(false);

  const toggle = () => {
    const v = vid.current;
    if (!v) return;
    const on = v.muted;
    v.muted = !on;
    if (on) { v.volume = 1; v.play().catch(() => {}); }
    setSound(on);
  };

  const show = (i: number, rect: DOMRect) => {
    from.current = rect;
    window.__lenis?.stop();
    gal.current?.hide(i, true);
    setOpen(i);
  };

  // Refresh ScrollTrigger AFTER React commits `pinned` changes (e.g. when WebGL fails and .fm-works leaves sr-only),
  // otherwise Process measures its pin start too high and overlaps Pillars.
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }));
    return () => cancelAnimationFrame(id);
  }, [pinned]);

  useEffect(() => {
    const el = ref.current!, v = vid.current!;
    const stage = el.querySelector<HTMLElement>(".fm-stage")!;
    const vp = el.querySelector<HTMLElement>(".fm-vp")!;
    const room = el.querySelector<HTMLElement>(".fm-room")!;
    const tv = el.querySelector<HTMLElement>(".fm-tv")!;
    const galEl = el.querySelector<HTMLElement>(".fm-gal")!;
    const canvas = el.querySelector<HTMLCanvasElement>(".fm-gal canvas")!;
    const cap = el.querySelector<HTMLElement>(".fm-gal-cap")!;
    const hint = el.querySelector<HTMLElement>(".fm-gal-hint")!;
    const soundBtn = el.querySelector<HTMLElement>(".fm-sound")!;
    let pin = !prefersReduced();
    el.classList.toggle("is-pin", pin);
    setPinned(pin);

    // the 1080p film only where its pixels show and the machine has the cores for it; 720p everywhere else
    const load = () => {
      if (v.src) return;
      const big = innerWidth * devicePixelRatio > 1700 && (navigator.hardwareConcurrency ?? 4) > 4;
      v.src = !big || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
        ? "/film/soconn-film-720.mp4" : "/film/soconn-film.mp4";
    };
    let onScreen = false, inRoom = true, dead = false, ready = false, t = 0;
    const play = () => { if (onScreen && inRoom) { load(); v.play().catch(() => {}); } else v.pause(); };
    let galLoading = false;
    const loadGallery = () => {
      if (!pin || galLoading) return;
      galLoading = true;
      import("./gallery").then(({ createGallery }) => {
        if (dead) return;
        try {
          gal.current = createGallery(canvas, v, GALLERY, SCREEN, () => { ready = true; apply(); });
        } catch (err) {
          // no WebGL: the page keeps the film (clear any pin transform/opacity), and the works become the list;
          // useEffect([pinned]) refreshes ScrollTrigger after React commits the DOM change
          console.warn("Gallery WebGL unavailable:", err);
          pin = false; el.classList.remove("is-pin"); ctx?.revert();
          room.style.transform = ""; room.style.transformOrigin = "";
          vp.style.clipPath = ""; soundBtn.style.transform = "";
          gsap.set(soundBtn, { clearProps: "opacity,visibility" });
          setPinned(false);
          return;
        }
        apply();
      });
    };
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { load(); loadGallery(); } }, { rootMargin: "120% 0px" });
    const seen = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; play(); }, { threshold: 0.15 });
    /* the room, its film and the 3D start loading once the hero is up: the section sits close enough to the top that
       they otherwise loaded alongside the hero's reels and slowed its first seconds (user ask 2026-12-16: lighter) */
    const w = window as Window & { __heroReady?: boolean };
    const watchNear = () => near.observe(el);
    if (w.__heroReady) watchNear(); else window.addEventListener("hero:ready", watchNear, { once: true });
    const nearAnyway = window.setTimeout(watchNear, 9000); // should the hero never report ready
    seen.observe(pin ? stage : tv);
    const stopAll = () => { dead = true; clearTimeout(nearAnyway); window.removeEventListener("hero:ready", watchNear); near.disconnect(); seen.disconnect(); v.pause(); gal.current?.dispose(); gal.current = null; };
    if (!pin) return stopAll;

    /* the room as the page lays it out (covering the stage), and the film filling the screen: the same room scaled up
       around the screen's centre. The 3D is told which part of the photo is on screen, so it shows exactly the same. */
    let f = { sw: 1, sh: 1, rw: 1, rh: 1, bx: 0, by: 0, ox: 0, oy: 0, scale: 1, s1: 1, y: 0, bar: 0, soundDy: 0, portrait: false };
    const geo = () => {
      const sw = vp.clientWidth, sh = vp.clientHeight, rw = room.offsetWidth, rh = room.offsetHeight;
      const bx = sw / 2 - rw / 2, by = sh / 2 - rh / 2, ox = rw / 2, oy = rh * (SCREEN.y + SCREEN.h / 2);
      const portrait = sh > 0 && sw / sh < 1.2;
      // On portrait phones/tablets, start clipped to the full uncropped 16:9 landscape video over the site's grain,
      // then smoothly expand to full screen (100svh) and pull back just enough to show the full front wall + TV screen.
      const bar = portrait ? Math.max(0, (sh - (sw * 9) / 16) / 2) : 0;
      const scale = (portrait ? sw / (rw * SCREEN.w) : Math.max(sw / (rw * SCREEN.w), sh / (rh * SCREEN.h))) * 1.004;
      const s1 = portrait ? Math.min(1, sw / (rw * SCREEN.w * 1.24)) : 1;
      const soundBase = soundBtn.offsetTop || (innerWidth <= 600 ? 66 : 80);
      const soundDy = portrait ? Math.max(0, bar - 52 - soundBase) : 0;
      f = { sw, sh, rw, rh, bx, by, ox, oy, scale, s1, y: sh / 2 - (by + oy), bar, soundDy, portrait };
      room.style.transformOrigin = `${ox}px ${oy}px`;
    };
    const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);   // power2.inOut
    let capI = "", lastShown = false, lastSound = true, lastHint = false, free = 0, over = false, hoverRaf = 0, lastRoomTf = "", lastClip = "", lastSoundTf = "";
    const look = { y: 0, p: 0 };   // the visitor's look, set by dragging in the gallery
    function apply() {
      const z = ease(Math.min(1, Math.max(0, (t - T_HOLD) / T_ZOOM)));
      const s = f.scale + (f.s1 - f.scale) * z, ty = f.y * (1 - z);
      const clipY = f.bar * (1 - z);
      const clip = f.portrait && clipY > 0.5 ? `inset(${clipY.toFixed(1)}px 0 ${clipY.toFixed(1)}px 0)` : "";
      if (clip !== lastClip) { lastClip = clip; vp.style.clipPath = clip; }
      const sdy = f.soundDy * (1 - z);
      const stf = f.portrait && sdy > 0.5 ? `translateY(${sdy.toFixed(1)}px)` : "";
      if (stf !== lastSoundTf) { lastSoundTf = stf; soundBtn.style.transform = stf; }
      const p = pose(t);
      free = p.free;
      const nowRoom = p.z > BZ - 0.05;
      if (nowRoom !== inRoom) { inRoom = nowRoom; play(); }
      const screen = nowRoom && Math.cos(p.yaw) > 0.5;
      if (screen !== lastSound) { lastSound = screen; gsap.to(soundBtn, { autoAlpha: screen ? 1 : 0, duration: 0.3 }); }
      const g = gal.current;
      const shown = !!g && ready && t > 0.0005;
      if (shown !== lastShown) { lastShown = shown; galEl.classList.toggle("is-on", shown); }
      if (!(shown && z >= 1)) {
        const tf = `translate3d(0,${ty}px,0) scale(${s})`;
        if (tf !== lastRoomTf) { lastRoomTf = tf; room.style.transform = tf; }
      }
      if (g) {
        g.setView({ fw: f.rw, fh: f.rh, x: f.ox + (-f.bx - f.ox) / s, y: f.oy + (-f.by - f.oy - ty) / s, w: f.sw / s, h: f.sh / s });
        g.setTime(t);
      }
      // back in the room the walk takes the camera again: the look starts straight ahead next time
      if (g && free === 0 && (look.y || look.p)) { look.y = look.p = 0; g.look(0, 0); }
      // the label under a work in the middle of the view; elsewhere in the gallery, how to look round
      const work = shown && g && free > 0.5 ? g.focus() : -1, want = work >= 0 ? String(work) : "";
      if (want !== capI) {
        capI = want;
        cap.classList.toggle("is-on", want !== "");
        if (want) cap.querySelector(".fm-gal-n")!.textContent = `${pad(work + 1)} / ${pad(GALLERY.length)} · ${GALLERY[work].name}`;
      }
      const h = shown && free > 0.5 && work < 0;
      if (h !== lastHint) { lastHint = h; hint.classList.toggle("is-on", h); }
      if (over) hover();   // the walk moves the works under a still pointer
    }

    // pointer over the canvas: a work reads "View" and opens on click; the film screen toggles the sound; anywhere else
    // in the gallery it reads "Drag", and dragging turns the view (up to 100° either way, a little up and down)
    let lx = 0, ly = 0, moved = false;
    function hover() {
      hoverRaf ||= requestAnimationFrame(() => {
        hoverRaf = 0;
        if (!over || drag) return;
        const i = gal.current ? gal.current.pick(lx, ly) : -1;
        if (i >= 0) canvas.dataset.cursor = "View";
        else if (i === -2) canvas.dataset.cursor = vid.current?.muted ? "Sound on" : "Sound off";
        else if (free > 0.5) canvas.dataset.cursor = "Drag";
        else delete canvas.dataset.cursor;
        canvas.style.cursor = i !== -1 ? "pointer" : free > 0.5 ? "grab" : "";
      });
    }
    const onLeave = () => { over = false; };
    let drag: { pid: number; x: number; y: number; ly: number; lp: number; touch: boolean; engaged: boolean } | null = null;
    const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
    const onDown = (e: PointerEvent) => {
      if (!gal.current || free < 0.5 || e.button > 0) return;
      const isTouch = e.pointerType !== "mouse";
      drag = { pid: e.pointerId, x: e.clientX, y: e.clientY, ly: look.y + pose(t).g, lp: look.p, touch: isTouch, engaged: !isTouch };
      moved = false;   // ly: the whole turn, glance included
      if (!isTouch) {
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = "grabbing";
      }
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.pid) return;
      if (drag.engaged && canvas.hasPointerCapture?.(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      drag = null;
      canvas.style.cursor = "grab";
      hover();
    };
    const onMove = (e: PointerEvent) => {
      lx = e.clientX; ly = e.clientY;
      if (drag && gal.current && e.pointerId === drag.pid) {
        const dx = lx - drag.x, dy = ly - drag.y;
        if (drag.touch && !drag.engaged) {
          if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
          if (Math.abs(dx) > 6 && Math.abs(dx) >= Math.abs(dy)) {
            drag.engaged = true;
            moved = true;
            try { canvas.setPointerCapture(e.pointerId); } catch {}
          } else {
            return;
          }
        } else if (Math.hypot(dx, dy) > 5) {
          moved = true;
        }
        if (moved && !drag.touch) canvas.dataset.cursor = "Drag";
        look.y = clamp(drag.ly + dx * (drag.touch ? 0.005 : 0.0035), 1.75) - pose(t).g;
        look.p = clamp(drag.lp + dy * (drag.touch ? 0.0012 : 0.0025), 0.3);
        gal.current.look(look.y, look.p);
        apply();
        return;
      }
      if (e.pointerType !== "mouse") return;
      over = true;
      hover();
    };
    const onClick = (e: MouseEvent) => {
      if (moved) { moved = false; return; }   // the end of a drag, not a click
      const g = gal.current, i = g ? g.pick(e.clientX, e.clientY) : -1;
      if (g && i >= 0) show(i, g.rectOf(i));
      else if (i === -2) { toggle(); canvas.dataset.cursor = vid.current?.muted ? "Sound on" : "Sound off"; }
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("click", onClick);

    const clock = { t: 0 };
    const ctx = gsap.context(() => {
      geo();
      gsap.to(clock, {
        t: TOTAL, ease: "none",
        onUpdate: () => {
          // walking on turns the head back to the way ahead: a drag's look fades over ~0.4 s of walk, so a scroll after
          // looking at a wall carries on down the corridor instead of sliding along the wall (user ask 2026-12-15)
          const dt = Math.abs(clock.t - t); t = clock.t;
          if (dt && !drag && (look.y || look.p) && gal.current) {
            const k = Math.exp(-dt * 7); look.y *= k; look.p *= k;
            if (Math.abs(look.y) + Math.abs(look.p) < 1e-3) look.y = look.p = 0;
            gal.current.look(look.y, look.p);
          }
          apply();
        },
        scrollTrigger: {
          trigger: stage, start: "top top", end: () => "+=" + innerHeight * TOTAL, pin: true, scrub: 0.8,
          refreshPriority: 3, invalidateOnRefresh: true,
          onRefreshInit: () => geo(),
          onRefresh: () => { gal.current?.resize(); apply(); },
        },
      });
      apply();
    }, el);

    const onResize = () => gal.current?.resize();
    addEventListener("resize", onResize);
    const off = onHeroReady(refreshOnce);
    return () => {
      ctx.revert(); off(); stopAll(); removeEventListener("resize", onResize);
      vp.style.clipPath = ""; soundBtn.style.transform = "";
      canvas.removeEventListener("pointerdown", onDown); canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp); canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave); canvas.removeEventListener("click", onClick);
      cancelAnimationFrame(hoverRaf);
    };
  }, []);

  const label = sound ? "Sound on" : "Sound off";
  return (
    <section ref={ref} id="film" className="fm" data-theme aria-label="Soconn, the film and selected work">
      <div className="fm-stage">
        <div className="fm-vp">
          <div className="fm-room">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="fm-wall" src="/film/room.webp" alt="" loading="lazy" decoding="async" draggable={false} />
            <div className="fm-tv" data-cursor={sound ? "Sound off" : "Sound on"} onClick={toggle}
              style={{ "--sx": `${SCREEN.x * 100}%`, "--sy": `${SCREEN.y * 100}%`, "--sw": `${SCREEN.w * 100}%`, "--sh": `${SCREEN.h * 100}%` } as CSSProperties}>
              <video ref={vid} poster="/film/poster.webp" muted loop playsInline preload="none"
                aria-label="Soconn launch film, 90 seconds" />
            </div>
          </div>

          <div className="fm-gal" aria-hidden={!pinned}>
            <canvas aria-label={`The film room and a gallery of ${GALLERY.length} Soconn projects. Use the list of works to open one.`} />
          </div>
        </div>

        <p className="fm-gal-cap">
          <span className="sc-label fm-gal-n" />
          <span className="sc-label fm-gal-h">Click the work to see the story</span>
        </p>
        <p className="fm-gal-hint" aria-hidden="true">
          <svg viewBox="0 0 40 24" width="40" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="20" cy="12" r="5" /><path d="M9 12H2m0 0 3.5-3.5M2 12l3.5 3.5M31 12h7m0 0-3.5-3.5M38 12l-3.5 3.5" />
          </svg>
          <span className="sc-label">Drag to look around · Scroll to walk</span>
        </p>

        <button type="button" className="fm-sound" onClick={toggle} aria-pressed={sound}>
          <i aria-hidden="true" /> {label}
        </button>
      </div>

      {/* the works as a list: the whole gallery on phones and with reduced motion; for keyboards and screen readers on desktop */}
      <div className={`fm-works ${pinned ? "sr-only" : ""}`}>
        <p className="sc-label fm-works-k">[ Selected work ]</p>
        <ul>
          {GALLERY.map((w, i) => (
            <li key={w.id}>
              <button type="button" onClick={(e) => {
                const im = e.currentTarget.querySelector("img");
                if (pinned && gal.current) show(i, gal.current.rectOf(i)); else if (im) show(i, im.getBoundingClientRect());
              }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={w.img} alt="" loading="lazy" decoding="async" width={w.w} height={w.h} />
                <span className="fm-works-n">{w.name}</span>
                <span className="sc-label">{w.kind}{w.place ? `, ${w.place}` : ""}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {open !== null && <WorkCard i={open} from={from} onLanded={() => gal.current?.hide(open, false)} onClosed={() => {
        gal.current?.hide(open, false);
        setOpen(null);
        window.__lenis?.start();
      }} back={() => (pinned && gal.current ? gal.current.rectOf(open) : from.current)} />}
    </section>
  );
}

/* The opened work: it flies off the wall to the left half of the screen, its story beside it on the right.
   Esc, the close button or a click outside send it back: the words go first, the picture glides home to its frame
   as the room comes back, and the wall's own picture takes over under it as it lands. */
function WorkCard({ i, from, back, onLanded, onClosed }: {
  i: number; from: { current: DOMRect | null }; back: () => DOMRect | null; onLanded: () => void; onClosed: () => void;
}) {
  const w = GALLERY[i];
  const root = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  useLayoutEffect(() => {
    const el = root.current!, img = el.querySelector<HTMLElement>(".wc-img")!;
    const to = img.getBoundingClientRect(), f = from.current;
    const tl = gsap.timeline();
    tl.fromTo(el, { "--wc-bg": 0 }, { "--wc-bg": 1, duration: 0.6, ease: "power2.out" }, 0);
    if (f && f.width > 1) {
      tl.fromTo(img, { x: f.left - to.left, y: f.top - to.top, scaleX: f.width / to.width, scaleY: f.height / to.height, transformOrigin: "0 0" },
        { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.95, ease: "power3.inOut" }, 0);
    }
    tl.fromTo(el.querySelectorAll(".wc-in > *"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.06 }, 0.25);
    el.focus({ preventScroll: true });   // the dialog itself: its buttons are still hidden while they fade in
    return () => { tl.kill(); };
  }, [from]);

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    const el = root.current!, img = el.querySelector<HTMLElement>(".wc-img")!;
    gsap.killTweensOf([img, el, ...el.querySelectorAll(".wc-in > *")]);
    const now = img.getBoundingClientRect();   // where it is (still flying out, if closed at once), so it never jumps
    gsap.set(img, { x: 0, y: 0, scaleX: 1, scaleY: 1, transformOrigin: "0 0" });
    const to = img.getBoundingClientRect(), b = back();
    gsap.set(img, { x: now.left - to.left, y: now.top - to.top, scaleX: now.width / to.width, scaleY: now.height / to.height });
    const tl = gsap.timeline({ onComplete: onClosed });
    tl.to(el.querySelectorAll(".wc-in > *"), { autoAlpha: 0, y: -10, duration: 0.25, ease: "power2.in", stagger: { each: 0.03, from: "end" } }, 0);
    tl.to(el, { "--wc-bg": 0, duration: 0.7, ease: "power2.inOut" }, 0.05);
    if (b && b.width > 1) {
      // it sets off at once and settles into its frame (an ease that waits before moving reads as stuck)
      tl.to(img, { x: b.left - to.left, y: b.top - to.top, scaleX: b.width / to.width, scaleY: b.height / to.height,
        transformOrigin: "0 0", duration: 0.85, ease: "power3.out" }, 0);
      tl.call(onLanded, [], 0.8);                                  // the frame's own picture, underneath
      tl.to(img, { autoAlpha: 0, duration: 0.12, ease: "none" }, 0.8);
    } else tl.to(img, { autoAlpha: 0, scale: 0.96, duration: 0.45, ease: "power2.in" }, 0.05);
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !root.current) return;
      // keep Tab inside the dialog: the link and the close button
      const f = [...root.current.querySelectorAll<HTMLElement>("a,button")], i = f.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus();
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  });

  return createPortal(
    <div ref={root} className="wc" tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="wc-t" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="wc-img" src={w.img} alt={`${w.name} website`} style={{ aspectRatio: `${w.w} / ${w.h}` }} onClick={close} />
      <div className="wc-in">
        <p className="sc-label">{pad(i + 1)} / {pad(GALLERY.length)} · {w.status}</p>
        <h3 id="wc-t">{w.name}</h3>
        <p className="sc-label wc-kind">{w.kind}{w.place ? `, ${w.place}` : ""}</p>
        <p className="wc-story">{w.story}</p>
        <p className="sc-label wc-did">What we did: {w.did.join(" · ")}</p>
        <div className="wc-act">
          <a className="sc-pill" href={w.url} target="_blank" rel="noopener noreferrer" data-world="tech">Visit {w.urlLabel} <i aria-hidden="true"><Arrow /></i></a>
          <button type="button" className="wc-x" onClick={close}>Close <i aria-hidden="true">×</i></button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
