/* Sentence preview, after avivashishta.com: hovering a coloured word in the home sentence brings up a small
   card that follows the pointer (spring: stiffness 260, damping 28, mass 0.6; it never rises above the sentence):
   every word, product included, shows the same prompt card (user ask 2026-12-15: no site capture on product),
   and fades the reels of the other pillars.
   Mouse and fine pointers only; keyboard focus places it over the focused word. Returns a cleanup function. */

type Preview = { label: string; meta: string; ask: string };

const PREVIEWS: Record<string, Preview> = {
  tech: { label: "TECHNOLOGY", meta: "Soconn · websites, apps and stores, designed and built in-house", ask: "What should we build for you?" },
  ai: { label: "AI", meta: "Soconn’s AI · agents, copilots and support on your own data", ask: "Ask your business anything." },
  automation: { label: "AUTOMATION", meta: "Soconn · leads, follow-ups, CRMs and dashboards that run themselves", ask: "What should run on its own?" },
  talk: { label: "SOCONN", meta: "Soconn · tell us about a product, an app, an AI idea or a process", ask: "What are you working on?" },
};

export function initHeroPreview(root: HTMLElement): () => void {
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const sentence = root.querySelector<HTMLElement>(".sentence");
  const choices = [...root.querySelectorAll<HTMLElement>(".choice[data-world]")];
  if (!sentence || !choices.length) return () => {};

  const anchor = document.createElement("div");
  anchor.className = "hp-anchor";
  anchor.setAttribute("aria-hidden", "true");
  anchor.innerHTML = `<div class="hp" data-ai><p class="hp-ask"><span class="hp-ask-t"></span><span class="hp-caret"></span></p><p class="hp-meta"><b><i></i><span></span></b><span></span></p></div>`;
  const card = anchor.firstElementChild as HTMLElement;
  const label = card.querySelector(".hp-meta b span") as HTMLElement;
  const meta = card.querySelector(".hp-meta > span") as HTMLElement;

  document.body.appendChild(anchor);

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
  let sentenceTop = 0;
  const syncTop = () => { sentenceTop = sentence.getBoundingClientRect().top + 12; };
  const move = (cx: number, cy: number, jump = false, clampTouch = false) => {
    if (clampTouch) {
      // Keep the 220px preview card (positioned left:+18, bottom:+22 from anchor) fully inside mobile/tablet viewports
      const left = Math.max(12, Math.min(innerWidth - 232, cx - 110));
      tx = left - 18;
      ty = Math.max(170, cy + 22);
    } else {
      tx = cx; ty = Math.min(cy, sentenceTop);
    }
    if (jump) { x = tx; y = ty; vx = vy = 0; }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
  };

  let current: string | null = null;
  let tapChoice: HTMLElement | null = null;
  const setTap = (el: HTMLElement | null) => {
    if (tapChoice === el) return;
    tapChoice?.classList.remove("is-tap");
    tapChoice = el;
    el?.classList.add("is-tap");
  };
  const show = (k: string | null) => {
    if (k === current) return;
    current = k;
    root.dataset.focus = k && k !== "talk" ? k : "";
    if (!k) { card.removeAttribute("data-on"); return; }
    const p = PREVIEWS[k];
    card.style.setProperty("--world", getComputedStyle(choices.find((c) => c.dataset.world === k)!).getPropertyValue("--world"));
    (card.querySelector(".hp-ask-t") as HTMLElement).textContent = p.ask;
    label.textContent = p.label; meta.textContent = p.meta;
    card.setAttribute("data-on", "");
  };
  const clearTap = () => {
    if (!tapChoice) return;
    setTap(null);
    show(null);
  };

  const offs: Array<() => void> = [];
  window.addEventListener("scroll", syncTop, { passive: true });
  window.addEventListener("resize", syncTop, { passive: true });
  offs.push(() => { window.removeEventListener("scroll", syncTop); window.removeEventListener("resize", syncTop); });
  const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement, ev: K, fn: (e: HTMLElementEventMap[K]) => void) => {
    el.addEventListener(ev, fn as EventListener);
    offs.push(() => el.removeEventListener(ev, fn as EventListener));
  };
  let lastPointer = "mouse";
  const onPointerType = (e: PointerEvent) => { lastPointer = e.pointerType || "mouse"; };
  window.addEventListener("pointerdown", onPointerType, { capture: true, passive: true });
  offs.push(() => window.removeEventListener("pointerdown", onPointerType, true));

  choices.forEach((c) => {
    const k = c.dataset.world!;
    on(c, "pointerenter", (e) => { if (e.pointerType !== "mouse" || !fine.matches) return; setTap(null); syncTop(); move(e.clientX, e.clientY, current === null); show(k); });
    on(c, "pointermove", (e) => { if (e.pointerType === "mouse") move(e.clientX, e.clientY); });
    on(c, "pointerleave", (e) => { if (e.pointerType === "mouse") show(null); });
    on(c, "focus", () => {
      if (!c.matches(":focus-visible") || !fine.matches) return;
      const r = c.getBoundingClientRect();
      sentenceTop = r.top + 12;
      move(r.left + r.width / 2, r.top, true); show(k);
    });
    on(c, "blur", () => { if (!tapChoice) show(null); });
  });

  // Capture on window (fires before ContactPanel's document capture listener on [data-contact]):
  // on touch/tablet, first tap shows the colored highlight + preview card; second tap on the same choice navigates/opens.
  const onWinClick = (e: MouseEvent) => {
    const target = (e.target as Element | null)?.closest?.(".choice[data-world]") as HTMLElement | null;
    if (!target || !root.contains(target)) { if (tapChoice) clearTap(); return; }
    if (lastPointer === "mouse" && fine.matches) return;
    if (tapChoice === target) { clearTap(); return; } // second tap proceeds to navigation / contact panel
    e.preventDefault();
    e.stopPropagation();
    setTap(target);
    const r = target.getBoundingClientRect();
    syncTop();
    move(r.left + r.width / 2, r.top - 10, true, true);
    show(target.dataset.world!);
  };
  const onOutsideScroll = () => { if (tapChoice) clearTap(); };
  window.addEventListener("click", onWinClick, true);
  window.addEventListener("scroll", onOutsideScroll, { passive: true });
  offs.push(() => {
    window.removeEventListener("click", onWinClick, true);
    window.removeEventListener("scroll", onOutsideScroll);
  });

  return () => {
    offs.forEach((f) => f());
    cancelAnimationFrame(raf);
    setTap(null);
    anchor.remove();
    delete root.dataset.focus;
  };
}
