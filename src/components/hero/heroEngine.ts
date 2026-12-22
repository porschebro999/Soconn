/* Reel-ring loader -> 3D carousel engine.
   Matched to avivashishta.com: the same deal, opening and landed ring, centred on the world frame.
   - Cards are decorative <div>s: no href, no click/navigation handlers; no invented view counts.
   - Pauses itself while off-screen. Returns a cleanup function for React. */

import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { SLOTS, reelAngle, reelPose } from "./reelPose";
import { WORLDS } from "@/lib/worlds";

gsap.registerPlugin(CustomEase);
CustomEase.create("reelOpen", "M0,0 C0.5,0 0.15,1 1,1"); // the reference's cubic-bezier(.5, 0, .15, 1)
CustomEase.create("heroOut", "M0,0 C0.22,1 0.36,1 1,1"); // its cubic-bezier(.22, 1, .36, 1)

type Reel = [string, string, string];

/* card label colours follow the home sentence: brand reels in the "brands" blue, social reels in the "demand" red;
   `pillar` is what a hovered sentence word brings forward (the other reels fade back) */
const C: Record<string, { world: string; on: string; pillar: string }> = {
  BRAND: { ...WORLDS.blue, pillar: "brand" },
  SOCIAL: { ...WORLDS.red, pillar: "marketing" },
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
  const frame = $(".world-frame"), lens = $(".lens"), center = $(".center");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  let alive = true;
  let active = true; // hero on screen
  /* a safety net under the canvas reels (see the cards below): if a device still can't keep its own frame rate with
     every visible reel playing, only the nearest (biggest) cards play, and a card past the budget holds its frame.
     Lateness is measured against the device's own cadence, so a 30 Hz or 120 Hz screen is judged on its own terms. */
  const BUDGET_MAX = 16;
  const BUDGET_MIN = 8;
  let budget = BUDGET_MAX, base = Infinity, goodRuns = 0, lastNow = 0, budgetAt = 0;
  const dts: number[] = [];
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
  let turn0: number[] | null = null; // each card's lap count when the ring lands (reels recycle from there)
  let activeCard: Card | null = null;
  type Card = { el: HTMLElement; img: HTMLImageElement; v: HTMLVideoElement; cv: HTMLCanvasElement; g: CanvasRenderingContext2D | null; drawn: number; lb: HTMLElement; lt: HTMLElement; reel: number; playing: boolean; retryAt: number; cache: Record<string, string> };
  const setReel = (c: Card, r: number) => {
    if (c.reel === r) return; // same reel: keep the already-buffered video
    const [id, cat, title] = REELS[r];
    c.reel = r;
    c.el.style.setProperty("--world", C[cat].world);
    c.el.style.setProperty("--on", C[cat].on);
    c.el.dataset.world = C[cat].pillar;
    c.img.src = `/hero/posters/${id}.jpg`;
    c.cv.classList.remove("live");
    c.drawn = -1;
    c.v.src = `/hero/reels/${id}.mp4`;
    c.playing = false;
    c.retryAt = 0;
    if (turn0 && !reduce && !saveData) { c.v.preload = "auto"; c.v.load(); }
    c.el.classList.remove("is-active");
    if (activeCard === c) activeCard = null;
    c.lb.textContent = cat; c.lt.textContent = title;
  };
  const setActiveCard = (c: Card | null) => {
    if (activeCard === c) return;
    activeCard?.el.classList.remove("is-active");
    activeCard = c;
    c?.el.classList.add("is-active");
  };
  const cards: Card[] = Array.from({ length: SLOTS }, (_, i) => {
    const el = document.createElement("div");
    el.className = "card";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<span class="card-frame"></span><span class="face">
        <img alt="" draggable="false" loading="eager" decoding="async">
        <canvas></canvas>
        <span class="card-label"><b></b><span></span><i><svg class="sc-arrow" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.6 9.4 9.2 2.8M3.8 2.6h5.6v5.6"/></svg></i></span>
      </span>`;
    center.appendChild(el);
    /* the reel plays in a video element that is never put on the page; the card shows it through a canvas, one draw
       per new video frame. Measured on a low-end laptop (i3, Intel UHD, Chrome, 2026-12-14): two or more <video>
       elements playing anywhere on a page drop the whole page to 30 fps (the ring then moves in uneven steps that
       read as the cards flickering), while ten reels drawn into canvases hold 60 fps with no late frames. */
    const v = document.createElement("video");
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = "none";
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", "");
    const cv = el.querySelector("canvas") as HTMLCanvasElement;
    v.addEventListener("canplay", () => { if (c.playing && v.paused) v.play().catch(() => { c.playing = false; }); });
    const c: Card = {
      el, v, cv, g: cv.getContext("2d", { alpha: false }), drawn: -1, img: el.querySelector("img")!, lb: el.querySelector(".card-label b")!, lt: el.querySelector(".card-label span")!,
      reel: -1, playing: false, retryAt: 0, cache: {},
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
  /* the counter shows only once its own font (Geist Mono) has loaded: drawn first in the fallback, it was wider and
     then shrank to its real size (user report 2026-12-14). A slow font still shows after 2.5 s. */
  {
    const count = root.querySelector<HTMLElement>(".count");
    if (count) {
      const fam = getComputedStyle(count).fontFamily.split(",")[0].trim();
      const show = () => count.classList.add("is-ready");
      const t = setTimeout(show, 2500);
      document.fonts.load(`400 100px ${fam}`, "0123456789%").then(() => { clearTimeout(t); show(); }, show);
    }
  }

  /* ---------- the two values that drive everything ----------
     formation 0→1 deals the cards (2.2 s, linear, as in the reference recording); expansion 0→1 opens the ring
     (1.5 s on the reference curve) after a short beat with the finished ring. GSAP owns the timing; one ticker
     callback renders every frame. The counter runs on the same clock and reaches 100 about a second before
     the last card lands, as on the reference. */
  const FORMATION = 2.2, HOLD = 0.25, OPEN = 1.5, COUNT_DONE = FORMATION - 1; // 100 lands 1 s before the last card
  /* the opening, in seconds after the sky appears (read frame by frame from the reference recording):
     the wordmark flies to the header, then the frame closes, then the header and sentence come in */
  const T_BRAND = 0.2, T_FRAME = 1.0, T_CHROME = 1.15;
  const state = { formation: 0, expansion: 0 };
  let formed = false, opening = false, settledAt = 0, dealing = false;
  /* once the centre reels have started, every card buffers its reel ahead of time, one by one, so playback starts instantly;
     data-saver connections and phones keep buffering on demand. Nothing is fetched for the reels before that,
     so the loading screen only decodes the covers. */
  const warm = () => {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) return;
    cards.forEach((c, i) => later(0.6 + i * 0.18, () => {
      if (!alive || !active) return;
      if (c.v.preload !== "auto") c.v.preload = "auto";
      if (c.v.readyState === 0 && c.v.networkState !== 2) c.v.load();
    }));
  };
  /* the ring's turn, as on the reference: `spin` is its own steady rotation; drag and wheel move a target
     (`uTarget`) that the shown offset (`uOff`) follows on a spring (stiffness 150, damping 27, mass 1) */
  let spin = 0, uTarget = 0, uOff = 0, uVel = 0, dragging = false;
  let hovered = 0, hoverK = 1; // the ring slows to 20% (it never stops) while the mouse is on a card
  let tmx = 0, tmy = 0;
  let chromeDone = false;
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
  const timers: number[] = [];
  const tweens: gsap.core.Tween[] = [];
  const later = (s: number, fn: () => void) => tweens.push(gsap.delayedCall(s, fn) as unknown as gsap.core.Tween);

  /* the covers on the ring, plus the sky and cloud bank decoded ahead of the reveal (a decode on the reveal
     frame would stall it): the counter holds at 99 until they are in (8 s at most) */
  const imgs = cards.map((c) => c.img);
  let loaded = 0;
  imgs.forEach((im) => {
    if (im.complete && im.naturalWidth) loaded++;
    else { const done = () => { loaded++; im.removeEventListener("load", done); im.removeEventListener("error", done); }; im.addEventListener("load", done); im.addEventListener("error", done); }
  });
  let worldReady = false;
  Promise.all([...frame.querySelectorAll<HTMLImageElement>(".sky img, .cloud-layer img")].map((im) => im.decode().catch(() => {})))
    .then(() => { worldReady = true; });
  const started = performance.now();
  const assetsReady = () => (loaded >= imgs.length && worldReady) || performance.now() - started > 8000;

  /* the frame's distance to each edge of the hero (= the screen at the top of the page): while open, its clip
     and the world layers reach exactly to the screen edges */
  const edges = () => {
    const h = root.getBoundingClientRect(), f = frame.getBoundingClientRect();
    frame.style.setProperty("--ft", `${f.top - h.top}px`);
    frame.style.setProperty("--fl", `${f.left - h.left}px`);
    frame.style.setProperty("--fr", `${h.right - f.right}px`);
    frame.style.setProperty("--fb", `${h.bottom - f.bottom}px`);
  };
  const ro = new ResizeObserver(edges);
  ro.observe(frame);
  edges();

  /* the three numbers count up once the page has landed */
  const countUp = () => {
    root.querySelectorAll<HTMLElement>("[data-count]").forEach((el, i) => {
      const to = Number(el.dataset.count), o = { v: 0 };
      el.textContent = "0";
      tweens.push(gsap.to(o, { v: to, duration: 1.6, delay: 0.8 + i * 0.1, ease: "heroOut", onUpdate: () => { el.textContent = String(Math.round(o.v)); } }));
    });
  };

  function chrome() {
    if (chromeDone) return;
    chromeDone = true;
    body.classList.remove("loading");
    body.classList.add("framed", "ready");
    window.__heroReady = true;
    window.__lenis?.start();
    // listeners re-measure the page (ScrollTrigger.refresh, a long task on slow devices): only once the frame
    // has finished closing, so it never lands in the middle of that move
    later(1.0, () => window.dispatchEvent(new Event("hero:ready")));
    if (!reduce) countUp();
    // the header's own wordmark has been showing since the loader's landed (landBrand); the bar gets its transitions back
    later(0.65, () => { if (brand) brand.style.visibility = "hidden"; body.classList.remove("landing", "landed"); });
  }

  /* the loader wordmark ("Soconn.") shrinks onto the header's while the ring opens (0.9 s, slow in and out);
     its full stop goes as the sky comes in, since the header's carries on with " Media." */
  const brand = root.querySelector<HTMLElement>(".loader-brand");
  function landBrand() {
    if (!brand) return;
    const target = document.querySelector<HTMLElement>(".site-wordmark .wordmark-first");
    if (!target) { tweens.push(gsap.to(brand, { opacity: 0, duration: 0.4 })); return; }
    body.classList.add("landing");
    brand.classList.add("flying");
    const b = brand.getBoundingClientRect(), t = target.getBoundingClientRect();
    const k = parseFloat(getComputedStyle(target).fontSize) / parseFloat(getComputedStyle(brand).fontSize);
    // the moment it lands, the header's own wordmark (real 42 px text) takes over: the shrunk copy is never left
    // standing at the header, where its scaled-down drawing read a shade grey (user ask 2026-12-16)
    tweens.push(gsap.to(brand, { x: t.left - b.left, y: t.top - b.top, scale: k, duration: 0.9, ease: "power2.inOut", onComplete: () => {
      body.classList.add("landed"); body.classList.remove("landing"); brand.style.visibility = "hidden";
      if (chromeDone) later(0.1, () => body.classList.remove("landed")); // a slow device landed after the page was ready
    } }));
  }

  function open() {
    if (opening) return;
    opening = true;
    body.classList.add("sky-on");
    const dot = brand?.lastElementChild;
    if (dot) tweens.push(gsap.to(dot, { opacity: 0, duration: 0.2 }));
    tweens.push(gsap.to(state, { expansion: 1, duration: OPEN, ease: "reelOpen", onComplete: () => { settledAt = performance.now(); warm(); } }));
    later(T_BRAND, landBrand);
    later(T_FRAME, () => frame.removeAttribute("data-open")); // the world closes into the rounded frame (CSS: clip 1.1 s, zoom 1.4 s)
    later(T_CHROME, chrome); // header, sentence and numbers come in as the frame closes
  }
  const tryOpen = () => { if (formed && !opening) { if (assetsReady()) open(); else timers.push(window.setTimeout(tryOpen, 80)); } };
  /* the four reels that will sit in the centre when the ring lands (the spin is the same every time: 9°/s
     through the deal and the beat, rising to 18°/s over the opening) load their first frame now, while every card
     is still hidden: a reel's first frame costs a frame or two, which would show mid-deal or mid-opening */
  const openEase = gsap.parseEase("reelOpen");
  let meanE = 0;
  for (let k = 0; k < 50; k++) meanE += openEase((k + 0.5) / 50) / 50;
  const landSpin = 9 * (FORMATION + HOLD) + OPEN * (9 + 9 * meanE);
  const firstUp = cards.map((c, i) => ({ c, d: Math.abs(reelAngle(i, landSpin)) })).sort((a, b) => a.d - b.d).slice(0, 4).map((x) => x.c);
  if (!reduce) firstUp.forEach((c) => (c.v.preload = "auto"));
  const firstFrame = (v: HTMLVideoElement) => new Promise<void>((r) => {
    if (v.readyState >= 2) return r();
    v.addEventListener("loadeddata", () => r(), { once: true });
    v.addEventListener("error", () => r(), { once: true });
  });
  /* the deal starts once every cover is decoded (so no card stalls the deal as it first comes into view) and
     those reels have their first frame (1.5 s at most on a slow network), and the page has painted twice, so it
     never shares its first frames with hydration */
  let rafs = 0, coversIn = false;
  Promise.race([
    Promise.all([...imgs.map((im) => im.decode().catch(() => {})), ...firstUp.map((c) => firstFrame(c.v))]),
    new Promise((r) => setTimeout(r, 1500)),
  ]).then(() => { coversIn = true; });
  const begin = () => {
    if (!alive) return;
    if (++rafs < 3 || !coversIn) { requestAnimationFrame(begin); return; }
    dealing = true;
    tweens.push(gsap.to(state, { formation: 1, duration: FORMATION, ease: "none", onComplete: () => {
      later(HOLD, () => { formed = true; tryOpen(); });
    } }));
  };
  if (!reduce) requestAnimationFrame(begin);

  /* escape hatches: Esc / Tab / reduced motion / the skip arrow jump straight to the landed page */
  function skip() {
    tweens.forEach((t) => t.kill());
    if (brand) brand.style.visibility = "hidden";
    body.classList.remove("landing");
    state.formation = 1; state.expansion = 1; formed = true; opening = true; settledAt = 0; dealing = true;
    setCount(100);
    frame.style.transition = "none";
    frame.querySelectorAll<HTMLElement>(".world-view").forEach((v) => (v.style.transition = "none"));
    frame.removeAttribute("data-open");
    body.classList.add("sky-on");
    chrome();
    warm();
  }
  if (reduce) skip();

  /* the arrow at the bottom left of the loading screen: the loader fades out, the landed page fades in */
  const skipBtn = $<HTMLButtonElement>(".skip-intro button");
  const skipIntro = () => {
    skipBtn.disabled = true;
    gsap.to(root, { opacity: 0, duration: 0.2, ease: "none", onComplete: () => {
      if (!chromeDone) skip();
      gsap.to(root, { opacity: 1, duration: 0.5, ease: "none", clearProps: "opacity" });
    } });
  };
  skipBtn.addEventListener("click", skipIntro);
  skipBtn.parentElement!.classList.add("is-ready");
  offs.push(() => { skipBtn.removeEventListener("click", skipIntro); skipBtn.disabled = false; gsap.killTweensOf(root); root.style.opacity = ""; });

  /* ---------- scene: values recorded live from the reference (1440×900) ----------
     Cards 270×480: radius 460 → 1800, scale 0.52 → 2.3 (squared), 16 slots.
     Ring: scale3d(s) with s = min(1.05, (W − 32)/1240, 0.66·H/800) → wallScale (the reference's own formula); lens perspective = (1000 → 450) × s;
     tilt −22° → 0, roll −20° → 0; plus the reference's anchor offset curve (x, y) sampled below.
     The ring is centred on the world frame, as on the reference. */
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

  // the world's layers and their parallax depths (reference: sky 10, back petals 22, cloud bank 34, motes 40, front petals 48)
  const depthOn = !reduce && matchMedia("(hover: hover) and (pointer: fine)").matches;
  const depthLayers = ([
    [".world-view:not(.world-front) .sky", 10], [".world-view:not(.world-front) .petals", 22],
    [".world-front .cloud-layer", 34], [".world-front .motes", 40], [".world-front .petals", 48],
  ] as const).map(([s, d]) => [$(s), d] as const).filter(([el]) => el);
  const depthCache: string[] = [];
  let sx = 0, sy = 0, svx = 0, svy = 0;

  const tick = () => {
    if (!alive) return;
    const now = performance.now();
    const dt = Math.min(0.05, gsap.ticker.deltaRatio(60) / 60);
    if (!active || document.hidden) return;

    const F = state.formation, E = state.expansion;
    // the counter runs on the deal's clock, finishing ~1 s before the last card lands; it waits at 99 while assets load
    const shownCount = Math.min(100, (F * FORMATION * 100) / COUNT_DONE);
    setCount(shownCount >= 100 && !assetsReady() ? 99 : shownCount);

    const vw = innerWidth, vh = innerHeight;
    const ws = wallScale(vw, vh);
    const s = lerp(Math.min(1.05, (vw - 32) / 1240, (0.66 * vh) / 800), ws, E);
    const P = lerp(1000, 450, E);
    const radius = lerp(460, 1800, E);
    const cardScale = 0.52 + (2.3 - 0.52) * E * E;
    const tilt = -22 * (1 - E), roll = -20 * (1 - E);
    const k = s / (0.62 * lerp(1.1976, 1, E)); // offset curves were sampled at 1440×900, where s ran 0.7425 → 0.62
    const ax = sample(ANCHOR_X, E) * k, ay = sample(ANCHOR_Y, E) * k;

    // 9°/s while loading → 18°/s (0.3°/frame) once landed; still until the deal starts, so the landing is predictable.
    // A card under the mouse (or tapped active on touch) eases it to 20% (reference: k += (target − k) × min(1, 0.08 per frame)); a drag holds it.
    hoverK += ((hovered > 0 || activeCard ? 0.2 : 1) - hoverK) * Math.min(1, 0.08 * dt * 60);
    if (dealing && !dragging) spin += (reduce ? 0 : lerp(9, 18, E)) * hoverK * dt;
    for (let t = dt; t > 1e-4; t -= 1 / 120) {
      const h = Math.min(t, 1 / 120);
      uVel += (150 * (uTarget - uOff) - 27 * uVel) * h; uOff += uVel * h;
    }
    const yawOff = uOff;

    // depth parallax on the world's layers, as on the reference: a spring (k 40, c 18, m 1) chases the pointer,
    // each layer shifts by -pointer × depth px (half that vertically)
    if (depthOn) {
      for (let t = dt; t > 1e-4; t -= 1 / 120) {
        const h = Math.min(t, 1 / 120);
        svx += (40 * (tmx - sx) - 18 * svx) * h; sx += svx * h;
        svy += (40 * (tmy - sy) - 18 * svy) * h; sy += svy * h;
      }
      depthLayers.forEach(([el, d], j) => {
        const tf = `translate(${(-sx * d).toFixed(2)}px,${(-sy * d * 0.5).toFixed(2)}px)`;
        if (depthCache[j] !== tf) { depthCache[j] = tf; el.style.transform = tf; }
      });
    }

    const pStr = (P * s).toFixed(2) + "px";
    if (lens.style.perspective !== pStr) lens.style.perspective = pStr;
    const ringTf = `translate(${ax.toFixed(2)}px,${ay.toFixed(2)}px) rotateZ(${roll.toFixed(3)}deg) rotateX(${tilt.toFixed(3)}deg) scale3d(${s.toFixed(5)},${s.toFixed(5)},${s.toFixed(5)})`;
    if (center.style.transform !== ringTf) center.style.transform = ringTf;

    const sc = { radius, perspective: P, tilt, roll, scale: cardScale };
    const recycle = E >= 1;
    // laps are counted from the landing, so no card changes reel at the moment the ring lands
    if (recycle && !turn0) turn0 = cards.map((_, i) => Math.floor(((i * 360) / SLOTS + spin + yawOff + 180) / 360));
    const yaws = E >= 1 ? cards.map((_, i) => Math.abs(reelAngle(i, spin + yawOff))).sort((x, y) => x - y) : null;
    // frame pacing once landed: every 1.5 s, compare frames with the device's usual interval and adjust the budget
    if (E >= 1 && lastNow && now - settledAt > 2500 && !document.hidden) {
      dts.push(now - lastNow);
      if (now - budgetAt > 1500 && dts.length >= 30) {
        const med = [...dts].sort((x, y) => x - y)[dts.length >> 1];
        base = Math.min(base, med);
        const share = dts.filter((d) => d > base * 1.5).length / dts.length;
        if (share > 0.2 && budget > BUDGET_MIN) { budget = Math.max(BUDGET_MIN, budget - 2); goodRuns = 0; }
        else if (share < 0.03 && budget < BUDGET_MAX && ++goodRuns >= 3) { budget++; goodRuns = 0; }
        dts.length = 0; budgetAt = now;
      }
    } else { budgetAt = now; dts.length = 0; }
    lastNow = now;
    const poses = cards.map((_, i) => reelPose(reelAngle(i, spin + yawOff), F, sc, 1));
    // nearest first: a card's rank among those on screen decides whether it may play
    const near = cards.map((_, i) => i).filter((i) => poses[i].appear * clamp01((P - 60 - poses[i].z) / 120) > 0.001).sort((x, y) => poses[y].z - poses[x].z);

    cards.forEach((c, i) => {
      const a = reelAngle(i, spin + yawOff);
      if (recycle) {
        const turn = Math.floor(((i * 360) / SLOTS + spin + yawOff + 180) / 360) - turn0![i];
        const want = mod(i + turn * SLOTS, REELS.length);
        if (want !== c.reel) setReel(c, want);
      }
      const p = poses[i];
      // behind the camera (unscaled scene: camera sits at z = P) → soft fade
      const vis = p.appear * clamp01((P - 60 - p.z) / 120);
      // seen from outside the ring (the near side of the loader ring) → flip the face so it reads correctly
      const outside = radius + P * Math.cos((p.yaw * Math.PI) / 180) < 0 ? "1" : "";
      write(c, "out", outside, () => c.el.toggleAttribute("data-outside", !!outside));
      const op = vis.toFixed(3);
      const tf = `translate3d(${(p.x - 135).toFixed(2)}px,-240px,${p.z.toFixed(2)}px) rotateY(${p.yaw.toFixed(3)}deg) scale(${cardScale.toFixed(5)})`;
      write(c, "t", tf, () => (c.el.style.transform = tf));
      write(c, "o", op, () => (c.el.style.opacity = op));
      const hidden = vis < 0.01 ? "hidden" : "visible";
      write(c, "v", hidden, () => (c.el.style.visibility = hidden));
      const pe = vis > 0.6 && E >= 1 ? "auto" : "none";
      write(c, "p", pe, () => (c.el.style.pointerEvents = pe));

      // videos wait until the ring has landed, then start centre-out one at a time (a video's first decode
      // costs a frame on slow devices, so they never start together); skip cards completely outside the viewport edge
      const dz = Math.max(60, P - p.z);
      const persp = P / dz;
      const inFrame = Math.abs(p.x * s * persp) - 135 * cardScale * s * persp <= vw * 0.55;
      const settled = E >= 1 && !!yaws && now - settledAt > 250 + Math.min(8, yaws.indexOf(Math.abs(a))) * 300;
      const front = vis > 0.001 && inFrame && !reduce;
      // all eleven reels are ~4 MB together: once landed every card buffers (calling load() kicks off detached videos on iOS Safari)
      if (E >= 1 && !reduce && !saveData && c.v.preload !== "auto") {
        c.v.preload = "auto";
        if (c.v.readyState === 0 && c.v.networkState !== 2) c.v.load();
      }
      // a playing card keeps its place until it is two past the budget, so none starts and stops at the boundary
      const rank = near.indexOf(i);
      const inBudget = rank >= 0 && rank < budget + (c.playing ? 1 : 0);
      const playIt = settled && front && inBudget;
      if (playIt && (!c.playing || c.v.paused) && c.v.readyState >= 2 && now >= c.retryAt) {
        c.playing = true;
        c.retryAt = now + 800;
        c.v.play().catch(() => { c.playing = false; });
      }
      else if (!playIt && c.playing && !c.el.matches(":hover")) { c.playing = false; c.v.pause(); }
      // a new frame of the reel goes onto the card's canvas (once a frame is up it stays: a pause holds it)
      if (front && c.g && c.v.readyState >= 2 && c.v.currentTime !== c.drawn) {
        const w = c.v.videoWidth, h = c.v.videoHeight;
        if (w && (c.cv.width !== w || c.cv.height !== h)) { c.cv.width = w; c.cv.height = h; }
        c.g.drawImage(c.v, 0, 0, c.cv.width, c.cv.height);
        c.drawn = c.v.currentTime;
        if (!c.cv.classList.contains("live")) c.cv.classList.add("live");
      }
    });
  };
  gsap.ticker.add(tick);
  offs.push(() => gsap.ticker.remove(tick));
  offs.push(() => tweens.forEach((t) => t.kill()));

  /* pause everything while the hero is scrolled away */
  const io = new IntersectionObserver(([e]) => {
    active = e.isIntersecting;
    if (!active) cards.forEach((c) => { c.playing = false; c.v.pause(); });
  }, { threshold: 0.02 });
  io.observe(root);
  /* once the sky frame is wholly off screen, its ring, reels, petals and clouds leave rendering (content-visibility in
     hero.css): about ninety GPU layers the browser would otherwise rebuild on every frame of scrolling further down */
  const frameIo = new IntersectionObserver(([e]) => frame.classList.toggle("is-off", !e.isIntersecting));
  frameIo.observe(frame);
  offs.push(() => frameIo.disconnect());

  on(window, "keydown", (e) => { if (!chromeDone && (e.key === "Escape" || e.key === "Tab")) skip(); });

  /* ---------- interaction: parallax, drag-to-spin, wheel, tap-to-highlight ---------- */
  let startX = 0, startY = 0, startOff = 0, activePid = -1, pendingDrag = false, moved = false;
  let lastDownCard: Card | null = null;
  const endDrag = (e?: PointerEvent) => {
    if (e && activePid !== -1 && e.pointerId !== activePid) return;
    const wasMoved = moved, tapped = lastDownCard;
    pendingDrag = false; dragging = false; moved = false; activePid = -1; lastDownCard = null;
    lens.classList.remove("dragging");
    if (e && e.type === "pointerup" && !wasMoved && e.pointerType !== "mouse") {
      setActiveCard(tapped && tapped !== activeCard ? tapped : null);
    }
  };
  on(window, "pointermove", (e) => {
    if (!active) return;
    tmx = (e.clientX / innerWidth) * 2 - 1;
    tmy = (e.clientY / innerHeight) * 2 - 1;
    if (pendingDrag && e.pointerId === activePid) {
      const dx = e.clientX - startX, dy = e.clientY - startY;
      if (!dragging) {
        if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
          pendingDrag = false; activePid = -1; lastDownCard = null;
          return;
        }
        if (Math.abs(dx) > 6 && Math.abs(dx) >= Math.abs(dy)) {
          dragging = true; moved = true;
          lens.classList.add("dragging");
        }
      }
      if (dragging) uTarget = startOff + dx * 0.2; // 0.2° per px, as on the reference
    }
  }, { passive: true });
  const down = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    startX = e.clientX; startY = e.clientY; startOff = uTarget;
    activePid = e.pointerId; pendingDrag = true; moved = false;
    const hit = (e.target as Element | null)?.closest?.(".card") as HTMLElement | null;
    lastDownCard = hit ? (cards.find((c) => c.el === hit) ?? null) : null;
    if (e.pointerType === "mouse") { dragging = true; lens.classList.add("dragging"); }
  };
  lens.addEventListener("pointerdown", down);
  on(window, "pointerup", endDrag);
  on(window, "pointercancel", endDrag);
  const wheel = (e: WheelEvent) => {
    // sideways wheel turns the ring (0.5° per unit, as on the reference); vertical wheel keeps scrolling the page
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { uTarget += 0.5 * Math.max(-480, Math.min(480, e.deltaX)); e.preventDefault(); }
  };
  lens.addEventListener("wheel", wheel, { passive: false });

  const enter = (c: (typeof cards)[number]) => (e: PointerEvent) => {
    c.v.play().catch(() => {});
    if (e.pointerType === "mouse") hovered = 1;
  };
  const leave = (e?: PointerEvent) => { if (!e || e.pointerType === "mouse") hovered = 0; };
  cards.forEach((c) => {
    c.el.addEventListener("pointerenter", enter(c));
    c.el.addEventListener("pointerleave", leave);
  });
  lens.addEventListener("pointerleave", leave);
  const onOutsideTap = (e: PointerEvent) => {
    if (activeCard && !(e.target as Element | null)?.closest?.(".card")) setActiveCard(null);
    if (active && !reduce && state.expansion >= 1) {
      const now = performance.now();
      cards.forEach((c) => {
        if (c.el.style.visibility === "visible" && c.v.paused && c.v.readyState >= 2) {
          c.playing = true;
          c.retryAt = now + 800;
          c.v.play().catch(() => { c.playing = false; });
        }
      });
    }
  };
  on(window, "pointerdown", onOutsideTap, { passive: true });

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
    body.classList.remove("loading", "landing", "landed");
  };
}
