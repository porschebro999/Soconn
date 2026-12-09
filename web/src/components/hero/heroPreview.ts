/* Sentence preview, after avivashishta.com: hovering a coloured word in the home sentence brings up a small
   card that follows the pointer (spring: stiffness 260, damping 28, mass 0.6; it never rises above the sentence),
   showing that pillar's work, and fades the reels of the other pillars. "talk to us" shows a dark prompt card.
   Mouse and fine pointers only; keyboard focus places it over the focused word. Returns a cleanup function. */

type Preview = { label: string; meta: string; video?: string; poster?: string; site?: string; ai?: boolean };

/* real Soconn work only: reels and site captures that are already on this website */
const PREVIEWS: Record<string, Preview> = {
  brand: { label: "BRAND", meta: "Identity systems, campaign creative and content, made in-house in Mumbai.", video: "/hero/reels/sc1.mp4", poster: "/hero/posters/sc1.jpg" },
  marketing: { label: "MARKETING", meta: "Social, reels and paid campaigns for HIFAB, Moi Desserts, Teddy Eyewear and more.", video: "/hero/reels/sc7.mp4", poster: "/hero/posters/sc7.jpg" },
  digital: { label: "DIGITAL", meta: "Websites and search for HIFAB, Aurica Ceramica, Studio Yellow Pataka and Terra Nova.", site: "/work/scroll/hifab.webp" },
  talk: { label: "SOCONN", meta: "Tell us about a brand, a campaign, a website or a system.", ai: true },
};

export function initHeroPreview(root: HTMLElement): () => void {
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const sentence = root.querySelector<HTMLElement>(".sentence");
  const choices = [...root.querySelectorAll<HTMLElement>(".choice[data-world]")];
  if (!sentence || !choices.length) return () => {};

  const anchor = document.createElement("div");
  anchor.className = "hp-anchor";
  anchor.setAttribute("aria-hidden", "true");
  anchor.innerHTML = `<div class="hp"><div class="hp-media"></div><p class="hp-ask">What are you working on?<span class="hp-caret"></span></p><p class="hp-meta"><b><i></i><span></span></b><span></span></p></div>`;
  const card = anchor.firstElementChild as HTMLElement;
  const media = card.querySelector(".hp-media") as HTMLElement;
  const label = card.querySelector(".hp-meta b span") as HTMLElement;
  const meta = card.querySelector(".hp-meta > span") as HTMLElement;

  // one element per pillar; videos load a few seconds after the hero lands, or as soon as the pointer reaches the sentence
  const els: Record<string, HTMLVideoElement | HTMLImageElement> = {};
  Object.entries(PREVIEWS).forEach(([k, p]) => {
    if (p.video) {
      const v = document.createElement("video");
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = "auto"; v.poster = p.poster ?? "";
      v.dataset.src = p.video;
      els[k] = v; media.appendChild(v);
    } else if (p.site) {
      const im = document.createElement("img");
      im.className = "hp-site"; im.alt = ""; im.decoding = "async"; im.loading = "lazy"; im.dataset.src = p.site;
      els[k] = im; media.appendChild(im);
    }
  });
  let warmed = false;
  const warm = () => {
    if (warmed) return;
    warmed = true;
    Object.values(els).forEach((el) => { if (el.dataset.src) el.setAttribute("src", el.dataset.src); });
  };
  document.body.appendChild(anchor);
  // buffered ahead of the first hover (fine pointers only), so the card shows the reel the moment it opens
  const early = window.setTimeout(() => { if (fine.matches) warm(); }, 4000);

  /* the anchor chases the pointer on a spring */
  let tx = 0, ty = 0, x = 0, y = 0, vx = 0, vy = 0, raf = 0, last = 0;
  const step = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 1 / 60);
    last = now;
    for (let t = dt; t > 1e-4; t -= 1 / 120) {
      const h = Math.min(t, 1 / 120);
      vx += ((260 * (tx - x) - 28 * vx) / 0.6) * h; x += vx * h;
      vy += ((260 * (ty - y) - 28 * vy) / 0.6) * h; y += vy * h;
    }
    anchor.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(vx) + Math.abs(vy) > 0.1) raf = requestAnimationFrame(step);
    else raf = 0;
  };
  const move = (cx: number, cy: number, jump = false) => {
    tx = cx; ty = Math.min(cy, sentence.getBoundingClientRect().top + 12);
    if (jump) { x = tx; y = ty; vx = vy = 0; }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
  };

  let current: string | null = null;
  const show = (k: string | null) => {
    if (k === current) return;
    const prev = current;
    current = k;
    root.dataset.focus = k && k !== "talk" ? k : "";
    if (!k) { card.removeAttribute("data-on"); if (prev) pause(prev); return; }
    const p = PREVIEWS[k];
    card.style.setProperty("--world", getComputedStyle(choices.find((c) => c.dataset.world === k)!).getPropertyValue("--world"));
    card.toggleAttribute("data-ai", !!p.ai);
    label.textContent = p.label; meta.textContent = p.meta;
    Object.entries(els).forEach(([key, el]) => el.toggleAttribute("data-on", key === k));
    if (prev) pause(prev);
    const el = els[k];
    if (el instanceof HTMLVideoElement) el.play().catch(() => {}); // from where it left off: a seek would stall and blink
    card.setAttribute("data-on", "");
  };
  const pause = (k: string) => { const el = els[k]; if (el instanceof HTMLVideoElement) el.pause(); };

  const offs: Array<() => void> = [];
  const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement, ev: K, fn: (e: HTMLElementEventMap[K]) => void) => {
    el.addEventListener(ev, fn as EventListener);
    offs.push(() => el.removeEventListener(ev, fn as EventListener));
  };
  on(sentence, "pointerenter", () => { if (fine.matches) warm(); });
  choices.forEach((c) => {
    const k = c.dataset.world!;
    on(c, "pointerenter", (e) => { if (e.pointerType !== "mouse" || !fine.matches) return; warm(); move(e.clientX, e.clientY, current === null); show(k); });
    on(c, "pointermove", (e) => { if (e.pointerType === "mouse") move(e.clientX, e.clientY); });
    on(c, "pointerleave", () => show(null));
    on(c, "focus", () => {
      if (!c.matches(":focus-visible") || !fine.matches) return;
      warm();
      const r = c.getBoundingClientRect();
      move(r.left + r.width / 2, r.top, true); show(k);
    });
    on(c, "blur", () => show(null));
  });

  return () => {
    offs.forEach((f) => f());
    clearTimeout(early);
    cancelAnimationFrame(raf);
    Object.values(els).forEach((el) => { if (el instanceof HTMLVideoElement) { el.pause(); el.removeAttribute("src"); el.load(); } });
    anchor.remove();
    delete root.dataset.focus;
  };
}
