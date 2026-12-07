/* Reel-ring loader -> 3D carousel engine.
   Ported line-for-line from the original index.html script. Changes:
   - Cards are decorative <div>s: no href, no click/navigation handlers.
   - Invented view counts removed from cards.
   - Uses layout size (offsetWidth/Height) so parent scroll transforms
     don't double-scale the ring; pauses itself while off-screen.
   - Returns a cleanup function for React. */

import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { SLOTS, reelAngle, reelPose } from "./reelPose";

gsap.registerPlugin(CustomEase);
CustomEase.create("reelOpen", "M0,0 C0.5,0 0.15,1 1,1"); // the reference's cubic-bezier(.5, 0, .15, 1)

type Reel = [string, string, string];

const C: Record<string, string> = {
  SOCIAL: "var(--gold)",
  BRAND: "#FFB36B",
  WEB: "#8EA2FF",
  SEO: "#3FE0D0",
  STRATEGY: "var(--gold)",
};

// Soconn's own client reels (9:16, 8s loops, 360×640). Slots cycle through them.
const REELS: Reel[] = [
  ["sc1", "BRAND", "Unboxing, shot to share"],
  ["sc5", "SOCIAL", "Talking-head content"],
  ["sc2", "BRAND", "Interiors, filmed to feel"],
  ["sc11", "SOCIAL", "Travel stories, shot cinematic"],
  ["sc6", "BRAND", "Product launch creatives"],
  ["sc7", "SOCIAL", "Creator-led reels"],
  ["sc3", "BRAND", "Spaces, styled on camera"],
  ["sc8", "SOCIAL", "Trends, done on-brand"],
  ["sc12", "BRAND", "Sports gear, in motion"],
  ["sc4", "SOCIAL", "Home tours for social"],
  ["sc10", "BRAND", "Product creatives that pop"],
];

declare global {
  interface Window {
    __lenis?: { start: () => void; stop: () => void } | null;
    __heroReady?: boolean;
  }
}

export function initHero(root: HTMLElement): () => void {
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector(s) as T;
  const body = document.body;
  const frame = $(".frame"), lens = $(".lens"), center = $(".center");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let alive = true;
  let active = true; // hero on screen
  const offs: Array<() => void> = [];
  const on = <K extends keyof WindowEventMap>(t: Window, ev: K, fn: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => {
    t.addEventListener(ev, fn as EventListener, o);
    offs.push(() => t.removeEventListener(ev, fn as EventListener, o));
  };

  body.classList.add("loading");
  body.classList.remove("framed", "ready", "sky-on");
  window.__heroReady = false;

  /* ---------- 16 card slots; reels recycle behind the camera ---------- */
  center.innerHTML = "";
  const mod = (a: number, n: number) => ((a % n) + n) % n;
  type Card = { el: HTMLElement; img: HTMLImageElement; v: HTMLVideoElement; tag: HTMLElement; lb: HTMLElement; lt: HTMLElement; reel: number; playing: boolean; cache: Record<string, string> };
  const setReel = (c: Card, r: number) => {
    if (c.reel === r) return; // same reel: keep the already-buffered video
    const [id, cat, title] = REELS[r];
    c.reel = r;
    c.el.style.setProperty("--c", C[cat]);
    c.img.src = `/hero/posters/${id}.jpg`;
    c.v.classList.remove("live");
    c.v.src = `/hero/reels/${id}.mp4`;
    c.playing = false;
    c.tag.textContent = cat; c.lb.textContent = cat; c.lt.textContent = title;
  };
  const cards: Card[] = Array.from({ length: SLOTS }, (_, i) => {
    const el = document.createElement("div");
    el.className = "card";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<span class="face">
        <img alt="" draggable="false" loading="eager" decoding="async">
        <video muted loop playsinline preload="metadata"></video>
        <span class="tag"></span>
        <span class="label"><b></b><span></span></span>
      </span>`;
    center.appendChild(el);
    const v = el.querySelector("video") as HTMLVideoElement;
    v.addEventListener("playing", () => v.classList.add("live"));
    // a stall shows the poster instead of a frozen frame, and playback resumes as soon as data arrives
    v.addEventListener("waiting", () => v.classList.remove("live"));
    v.addEventListener("canplay", () => { if (c.playing && v.paused) v.play().catch(() => { c.playing = false; }); });
    const c: Card = {
      el, v, img: el.querySelector("img")!, tag: el.querySelector(".tag")!, lb: el.querySelector(".label b")!, lt: el.querySelector(".label span")!,
      reel: -1, playing: false, cache: {},
    };
    setReel(c, i % REELS.length);
    return c;
  });
  const write = (c: Card, key: string, val: string, apply: () => void) => {
    if (c.cache[key] === val) return;
    c.cache[key] = val; apply();
  };

  /* ---------- loader counter: columns are server-rendered, so it never appears mid-count ---------- */
  const digits = [0, 1, 2].map((i) => $("#d" + i).firstElementChild as HTMLElement);
  let lastCount = "";
  function setCount(n: number) {
    const s = String(Math.min(100, Math.floor(n))).padStart(3, "0");
    if (s === lastCount) return;
    lastCount = s;
    s.split("").forEach((d, i) => (digits[i].style.transform = `translateY(${-Number(d) * 10}%)`));
  }
  setCount(0);

  /* ---------- the two values that drive everything (reference prompt, Concept 4) ----------
     formation 0→1 deals the cards (2.6 s, linear). expansion 0→1 opens the ring (1.9 s on the
     reference curve) and starts only when the deal is done AND the covers have loaded.
     GSAP owns the timing; one GSAP ticker callback renders every frame. */
  const state = { formation: 0, expansion: 0 };
  let formed = false, opening = false, settledAt = 0;
  /* once the ring lands, every card buffers its reel ahead of time so playback starts instantly;
     data-saver connections and phones keep buffering on demand */
  const warm = () => {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData || matchMedia("(max-width: 600px)").matches) return;
    cards.forEach((c) => { if (c.v.preload !== "auto") c.v.preload = "auto"; });
  };
  let spin = 0, vel = 0, dragging = false;
  let mx = 0, my = 0, tmx = 0, tmy = 0;
  let shown = 0, chromeDone = false;
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
  const timers: number[] = [];
  const tweens: gsap.core.Tween[] = [];

  /* real progress: covers on the ring */
  const imgs = cards.map((c) => c.img);
  let loaded = 0;
  imgs.forEach((im) => {
    if (im.complete && im.naturalWidth) loaded++;
    else { const done = () => { loaded++; im.removeEventListener("load", done); im.removeEventListener("error", done); }; im.addEventListener("load", done); im.addEventListener("error", done); }
  });
  const started = performance.now();
  const assetsReady = () => loaded >= imgs.length || performance.now() - started > 8000;

  function chrome() {
    if (chromeDone) return;
    chromeDone = true;
    body.classList.remove("loading");
    body.classList.add("framed", "ready");
    window.__heroReady = true;
    window.__lenis?.start();
    window.dispatchEvent(new Event("hero:ready"));
  }
  /* the loader logo shrinks into the header logo while the loading screen clears (as on the reference:
     1.2 s, slow in and out); the header fades in over it, then the loader copy is dropped */
  const brand = root.querySelector<HTMLElement>(".loader-brand");
  function landBrand() {
    if (!brand) return;
    brand.classList.add("whole");
    const target = document.querySelector<HTMLElement>(".hd-logo .brand-logo");
    if (!target) { tweens.push(gsap.to(brand, { opacity: 0, duration: 0.4 })); return; }
    const b = brand.getBoundingClientRect(), t = target.getBoundingClientRect();
    tweens.push(gsap.to(brand, {
      x: t.left - b.left, y: t.top - b.top, scale: t.height / b.height,
      color: getComputedStyle(target).color, duration: 1.2, ease: "power3.inOut",
    }));
    tweens.push(gsap.delayedCall(2.1, () => { brand.style.visibility = "hidden"; }) as unknown as gsap.core.Tween);
  }
  function open() {
    if (opening) return;
    opening = true;
    body.classList.add("sky-on");
    landBrand();
    tweens.push(gsap.to(state, { expansion: 1, duration: 2.4, ease: "reelOpen", onComplete: () => { settledAt = performance.now(); warm(); } }));
    tweens.push(gsap.delayedCall(1.33, chrome) as unknown as gsap.core.Tween); // header + headline overlap the opening
  }
  const tryOpen = () => { if (formed && !opening) { if (assetsReady()) open(); else timers.push(window.setTimeout(tryOpen, 80)); } };
  tweens.push(gsap.to(state, { formation: 1, duration: 2.6, ease: "none", onComplete: () => {
    // 0.5 s beat with the finished ring (still spinning) before it opens
    tweens.push(gsap.delayedCall(0.5, () => { formed = true; tryOpen(); }) as unknown as gsap.core.Tween);
  } }));

  /* escape hatches: Esc / Tab / reduced motion jump straight to the hero */
  function skip() {
    tweens.forEach((t) => t.kill());
    if (brand) brand.style.visibility = "hidden";
    state.formation = 1; state.expansion = 1; formed = true; opening = true; settledAt = 0;
    shown = 100; setCount(100);
    body.classList.add("sky-on");
    chrome();
    warm();
  }
  if (reduce) skip();

  /* ---------- scene: values recorded live from the reference (1440×900) ----------
     Cards: radius 460 → 1800, scale 0.52 → 2.3 (squared), 16 slots.
     Ring container: scale3d(s) with s = wallScale × (1.1976 → 1); lens perspective = (1000 → 450) × s;
     tilt −22° → 0, roll −20° → 0; plus the reference's anchor offset curve (x, y) sampled below. */
  const ANCHOR_E = [0, 0.0016, 0.012, 0.0351, 0.0795, 0.1538, 0.2729, 0.4404, 0.5958, 0.709, 0.79, 0.849, 0.8927, 0.9263, 0.9513, 0.97, 0.9832, 0.9922, 0.9975, 1];
  const ANCHOR_Y = [-11.98, -11.36, -7.34, 1.24, 16.44, 38.22, 63.79, 81.08, 78.76, 66.71, 53.09, 40.7, 30.19, 21.42, 14.48, 9.08, 5.14, 2.41, 0.77, 0];
  const ANCHOR_X = [-40.63, -40.56, -40.08, -39.03, -37.03, -33.71, -28.49, -21.38, -15.06, -10.63, -7.56, -5.38, -3.79, -2.59, -1.7, -1.05, -0.58, -0.27, -0.09, 0];
  const sample = (ys: number[], e: number) => {
    if (e <= 0) return ys[0];
    if (e >= 1) return ys[ys.length - 1];
    let i = 1;
    while (ANCHOR_E[i] < e) i++;
    const a = ANCHOR_E[i - 1], b = ANCHOR_E[i];
    return lerp(ys[i - 1], ys[i], (e - a) / (b - a));
  };
  // the reference's --wall-scale breakpoints
  const wallScale = (w: number, h: number) =>
    h <= 520 ? 0.28 : w <= 600 && h <= 760 ? 0.4 : h <= 760 ? 0.48 : w <= 900 ? 0.5 : 0.62;

  /* the landed ring sits in the band between the header and the headline, so the copy never covers it:
     textTop = where the headline starts (measured on resize); RING_H = the arc's on-screen height per unit of
     wall scale, tallest side tiles included (measured at 1928×852: 440px at 0.62) */
  const HEAD = 52, RING_H = 710;
  const h1 = frame.closest(".hero")?.querySelector<HTMLElement>(".copy h1") ?? document.querySelector<HTMLElement>(".copy h1");
  let textTop = 0;
  const measure = () => { if (h1) textTop = h1.getBoundingClientRect().top - frame.getBoundingClientRect().top; };
  const ro = new ResizeObserver(measure);
  ro.observe(frame); if (h1) ro.observe(h1);
  measure();

  const tick = () => {
    if (!alive) return;
    const now = performance.now();
    const dt = Math.min(0.05, gsap.ticker.deltaRatio(60) / 60);
    if (!active) return;

    const real = loaded / imgs.length;
    shown += (real * 100 - shown) * Math.min(1, dt * 5);
    if (real >= 1 && shown > 99.5) shown = 100;
    setCount(shown);

    const F = state.formation, E = state.expansion;
    const vw = frame.offsetWidth, vh = frame.offsetHeight;
    const band = Math.max(120, (textTop || vh * 0.62) - HEAD - 16); // free height above the headline
    const base = wallScale(vw, vh);
    const fit = Math.min(1, (band * 0.94) / (RING_H * base));
    const land = E * E;
    const ws = base * lerp(1, fit, land);
    const lift = (HEAD + band / 2 - vh / 2) * land; // move the ring's centre into the band
    /* E = 0 (the loading screen) is untouched; only where the opening lands changed:
       - tiles 10% bigger with radius grown by the same 10%, so the gaps stay in proportion
       - camera pulled back (perspective 450 → 1400) for a flatter, less wide-angle carousel;
         END_ZOOM brings the centre tile back to +10% of its previous on-screen size */
    const END_R = 1980, END_CARD = 2.53, END_P = 1400, END_ZOOM = 0.483;
    /* flat landing (after the reference recording): over the end of the opening the ring
       unrolls into a wide, shallow arc seen from further back, so the curve matches the reference
       recording (fitted to it: side tiles 1.06× / 1.19× / 1.40× / 1.67× at
       25 / 45 / 68 / 93% of the way to the screen edge). FLAT = E³ → exactly 0 on the loading screen and through most of the
       opening, and it comes to rest together with the opening ease (same timing, no extra move). */
    const FLAT = E * E * E;
    const ARC_K = lerp(1, 0.67, FLAT); // share of the ring's angle each tile keeps (1 = full ring)
    const s = ws * lerp(lerp(1.1976, END_ZOOM, E), 0.774, FLAT);
    const P = lerp(lerp(1000, END_P, E), 1375, FLAT);
    const radius = lerp(460, END_R, E);
    const cardScale = 0.52 + (END_CARD - 0.52) * E * E;
    const tilt = -22 * (1 - E), roll = -20 * (1 - E);
    const k = ws / 0.62;
    const ax = sample(ANCHOR_X, E) * k, ay = sample(ANCHOR_Y, E) * k;

    if (!dragging) vel *= Math.pow(0.05, dt);
    spin += ((reduce ? 0 : lerp(9, 18, E)) + vel) * dt; // 9°/s while loading → 18°/s (0.3°/frame) in the hero
    mx += (tmx - mx) * Math.min(1, dt * 4);
    my += (tmy - my) * Math.min(1, dt * 4);
    const look = E * E;
    const yawOff = mx * 5 * look;

    const pStr = (P * s).toFixed(2) + "px";
    if (lens.style.perspective !== pStr) lens.style.perspective = pStr;
    const ringTf = `translate(${ax.toFixed(2)}px,${(ay + lift).toFixed(2)}px) rotateZ(${roll.toFixed(3)}deg) rotateX(${(tilt + my * 3 * look).toFixed(3)}deg) scale3d(${s.toFixed(5)},${s.toFixed(5)},${s.toFixed(5)})`;
    if (center.style.transform !== ringTf) center.style.transform = ringTf;

    const sc = { radius, perspective: P, tilt, roll, scale: cardScale };
    const recycle = E >= 1;
    const yaws = cards.map((_, i) => Math.abs(reelAngle(i, spin + yawOff))).sort((x, y) => x - y);
    const playCut = Math.min(55, yaws[Math.min(3, yaws.length - 1)] + 0.01);

    cards.forEach((c, i) => {
      const a = reelAngle(i, spin + yawOff);
      if (recycle) {
        const turn = Math.floor(((i * 360) / SLOTS + spin + yawOff + 180) / 360);
        const want = mod(i + turn * SLOTS, REELS.length);
        if (want !== c.reel) setReel(c, want);
      }
      const p = reelPose(a, F, sc, 1);
      let edge = 1;
      if (FLAT > 0) {
        // same spacing along a larger circle: radius / ARC_K, centred so the middle tile stays put
        const re = radius / ARC_K, ph = p.yaw * ARC_K, r = (ph * Math.PI) / 180;
        p.x = -Math.sin(r) * re;
        p.z = -Math.cos(r) * re + (re - radius);
        p.yaw = ph;
        // the seam where tiles wrap round sits far off-screen; fade it anyway
        edge = clamp01((180 - Math.abs(a)) / 12 + (1 - FLAT));
        // tiles wholly past the screen edge are not drawn at all (keeps the compositor light)
        const proj = (s * P) / Math.max(1, P - p.z);
        if (Math.abs(p.x * proj) - 140 * cardScale * proj > vw / 2 + 40) edge = 0;
      }
      // behind the camera (unscaled scene: camera sits at z = P) → soft fade
      const behind = clamp01((P - 60 - p.z) / 120);
      const vis = p.appear * behind * edge;
      // seen from outside the ring (the near side of the loader ring) → flip the face so it reads correctly
      const arcR = radius / ARC_K; // camera sits (P + radius − arcR) in front of the arc's centre
      const outside = arcR + (P + radius - arcR) * Math.cos((p.yaw * Math.PI) / 180) < 0 ? "1" : "";
      write(c, "out", outside, () => c.el.toggleAttribute("data-outside", !!outside));
      const op = vis.toFixed(3);
      const tf = `translate3d(${(p.x - 135).toFixed(2)}px,-240px,${p.z.toFixed(2)}px) rotateY(${p.yaw.toFixed(3)}deg) scale(${cardScale.toFixed(5)})`;
      write(c, "t", tf, () => (c.el.style.transform = tf));
      write(c, "o", op, () => (c.el.style.opacity = op));
      const hidden = vis < 0.01 ? "hidden" : "visible";
      write(c, "v", hidden, () => (c.el.style.visibility = hidden));
      const pe = vis > 0.6 && E >= 1 ? "auto" : "none";
      write(c, "p", pe, () => (c.el.style.pointerEvents = pe));

      // videos wait until the ring has landed, then start centre-out; only the 4 centre tiles play
      const settled = E >= 1 && now - settledAt > 200 + (Math.abs(a) / 78) * 900;
      const playIt = settled && Math.abs(a) < playCut && vis > 0.9 && !reduce;
      if (playIt && !c.playing) {
        c.playing = true;
        if (c.v.preload !== "auto") c.v.preload = "auto";
        c.v.play().catch(() => { c.playing = false; }); // a rejected start retries on the next frame
      }
      else if (!playIt && c.playing && !c.el.matches(":hover")) { c.playing = false; c.v.pause(); c.v.classList.remove("live"); }
    });
  };
  gsap.ticker.add(tick);
  offs.push(() => gsap.ticker.remove(tick));
  offs.push(() => tweens.forEach((t) => t.kill()));

  /* pause everything while the hero is scrolled away */
  const io = new IntersectionObserver(([e]) => {
    active = e.isIntersecting;
    if (!active) cards.forEach((c) => { c.playing = false; c.v.pause(); c.v.classList.remove("live"); });
  }, { threshold: 0.02 });
  io.observe(root);

  on(window, "keydown", (e) => { if (!chromeDone && (e.key === "Escape" || e.key === "Tab")) skip(); });

  /* ---------- headline word masks ---------- */
  (function splitWords() {
    const h = $("#headline");
    if (!h || h.dataset.split) return;
    h.dataset.split = "1";
    let i = 0;
    const walk = (node: Node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          (n.textContent || "").split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span");
            w.className = "w";
            w.innerHTML = `<span style="--i:${i++}">${part}</span>`;
            frag.appendChild(w);
          });
          (n as ChildNode).replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(h);
  })();

  /* ---------- interaction: parallax, drag-to-spin, wheel, hover pill ---------- */
  let lastX = 0, lastT = 0;
  const pill = document.querySelector(".pill") as HTMLElement | null;
  on(window, "pointermove", (e) => {
    tmx = (e.clientX / innerWidth) * 2 - 1;
    tmy = (e.clientY / innerHeight) * 2 - 1;
    if (pill) { pill.style.left = e.clientX + "px"; pill.style.top = e.clientY + "px"; }
    if (dragging) {
      const dx = e.clientX - lastX, now = performance.now();
      spin += dx * 0.12;
      vel = (dx * 0.12) / Math.max(0.008, (now - lastT) / 1000);
      lastX = e.clientX; lastT = now;
    }
  });
  const down = (e: PointerEvent) => {
    dragging = true; lastX = e.clientX; lastT = performance.now(); vel = 0;
    lens.classList.add("dragging");
  };
  lens.addEventListener("pointerdown", down);
  on(window, "pointerup", () => { dragging = false; lens.classList.remove("dragging"); });
  const wheel = (e: WheelEvent) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { vel -= e.deltaX * 0.6; e.preventDefault(); }
  };
  lens.addEventListener("wheel", wheel, { passive: false });

  const enter = (c: (typeof cards)[number]) => () => { pill?.classList.add("on"); c.v.play().catch(() => {}); };
  const leave = () => pill?.classList.remove("on");
  cards.forEach((c) => {
    c.el.addEventListener("pointerenter", enter(c));
    c.el.addEventListener("pointerleave", leave);
  });
  lens.addEventListener("pointerleave", leave);

  /* ---------- confetti specks drifting through the sky ---------- */
  const cv = $<HTMLCanvasElement>(".confetti");
  const ctx = cv.getContext("2d")!;
  const cols = ["#FF4F8B", "#f8f8f6", "#FFB36B", "#3FE0D0", "#8EA2FF"];
  type Bit = { x: number; y: number; s: number; vy: number; vx: number; r: number; vr: number; f: number; c: string; z: number };
  let W = 0, H = 0, dpr = 1, bits: Bit[] = [];
  const mk = (any: boolean): Bit => ({
    x: Math.random() * W, y: any ? Math.random() * H : -10, s: 3 + Math.random() * 5,
    vy: 8 + Math.random() * 18, vx: -6 + Math.random() * 12, r: Math.random() * 6.28,
    vr: -2 + Math.random() * 4, f: Math.random() * 6.28, c: cols[(Math.random() * cols.length) | 0], z: 0.5 + Math.random() * 0.5,
  });
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.offsetWidth; H = cv.offsetHeight; cv.width = W * dpr; cv.height = H * dpr;
    const n = Math.round(Math.min(46, (W * H) / 26000));
    bits = Array.from({ length: n }, () => mk(true));
  }
  let lt = performance.now();
  function draw(now: number) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - lt) / 1000); lt = now;
    if (active) {
      if (Math.abs(cv.offsetWidth - W) > 2 || Math.abs(cv.offsetHeight - H) > 2) size();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      for (const b of bits) {
        b.f += dt * 2; b.r += b.vr * dt;
        b.x += (b.vx + Math.sin(b.f) * 10 - vel * 0.15) * dt; b.y += b.vy * dt * b.z;
        if (b.y > H + 10 || b.x < -20 || b.x > W + 20) Object.assign(b, mk(false), { x: Math.random() * W });
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.scale(1, Math.abs(Math.cos(b.f * 1.3)) * 0.8 + 0.2);
        ctx.globalAlpha = 0.85 * b.z; ctx.fillStyle = b.c; ctx.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * 0.66);
        ctx.restore();
      }
    }
    if (!reduce) requestAnimationFrame(draw);
  }
  size(); requestAnimationFrame(draw);

  /* keep the sky drifting a touch with the mouse */
  const sky = $(".sky");
  const front = $(".cloud-front");
  (function f() {
    if (!alive) return;
    if (active) {
      sky.style.transform = `translate3d(${-mx * 14}px, ${-my * 10}px, 0) scale(1.02)`;
      front.style.transform = `translate3d(${-mx * 22}px, ${-my * 14}px, 0) scale(1.02)`; // front layer moves a touch more: depth
    }
    requestAnimationFrame(f);
  })();

  return () => {
    alive = false;
    ro.disconnect();
    io.disconnect();
    timers.forEach(clearTimeout);
    offs.forEach((f) => f());
    lens.removeEventListener("pointerdown", down);
    lens.removeEventListener("wheel", wheel);
    lens.removeEventListener("pointerleave", leave);
    cards.forEach((c) => { c.v.pause(); c.v.removeAttribute("src"); c.v.load(); });
    center.innerHTML = "";
  };
}
