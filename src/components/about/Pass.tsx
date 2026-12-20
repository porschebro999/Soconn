"use client";

/* The studio pass (About, beside the founders; user ask 2026-12-16: trendier, interactive, nothing on it selectable,
   and its code opens a game). It hangs on a lanyard: pull it anywhere and it gives a little, like elastic, then springs
   back under its clip when let go (user ask 2026-12-16: no throwing it about the page). A holographic foil runs across it as it moves. The visitor's name (typed under it) goes on the pass
   and into its code: a phone camera pointed at the code opens /play, "Super Soconn", with that name in it.
   Double-click (or the button) turns it over. The ID is worked out from the name, so a name always gets the same pass. */
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CONTACT, FOUNDERS, PILLARS } from "@/lib/content";
import { okName, NAME_HINT } from "@/lib/playerName";
import { QRCode, QRErrorCorrectLevel } from "@/lib/qrcode";
import Arrow from "@/components/ui/Arrow";

const hash = (s: string) => {
  let h = 2166136261;
  for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
};
const HOSTS = FOUNDERS.map((f) => f.split(" ")[0]).join(", ").replace(/, ([^,]*)$/, " & $1");
const L = 120; // the lanyard's length at rest, px (matches .ab-hang top in about.css)
const GIVE = 46; // how far it stretches at most, px: the pull is eased so it never quite gets there
const ease = (d: number) => (d * GIVE) / (GIVE + Math.abs(d));

/* the code as one SVG path of dark modules */
function qr(text: string) {
  const q = new QRCode(-1, QRErrorCorrectLevel.M);
  q.addData(text);
  q.make();
  const n: number = q.getModuleCount();
  let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return { n, d };
}

export default function Pass({ name, onName }: { name: string; onName: (v: string) => void }) {
  const hang = useRef<HTMLDivElement>(null);
  const strap = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const play = useRef<HTMLAnchorElement>(null);
  const [back, setBack] = useState(false);
  const [issued, setIssued] = useState("");
  const [base, setBase] = useState("");

  const n = okName(name) ? name.trim() : "";   // only a real name goes on the pass and into its code
  const shown = n || "Guest";
  const h = hash(shown.toLowerCase());
  const id = `SC-${(h & 0xffff).toString(16).toUpperCase().padStart(4, "0")}-${String(h % 97).padStart(2, "0")}`;
  const q = n ? `?n=${encodeURIComponent(n)}` : "";
  const code = useMemo(() => qr((base || "/play") + q), [base, q]);

  useEffect(() => {
    setIssued(new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(Date.now()));
    // the game's full address as this site serves it (the link's own resolved href), so a phone can open it
    setBase((play.current?.href || `${location.origin}/play`).split("?")[0]);
  }, []);

  /* the give: while held the pass follows the pointer on a rubber band; let go, a stiff damped spring brings it home */
  useEffect(() => {
    const el = card.current!, hg = hang.current!, st = strap.current!;
    const s = { x: 0, y: 0, vx: 0, vy: 0, drag: false, px: 0, py: 0, moved: 0, t: 0, raf: 0 };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paint = () => {
      const a = Math.atan2(s.x, L + s.y); // the lanyard's angle from straight down
      st.style.transform = `rotate(${-a}rad)`;
      st.style.height = `${Math.hypot(s.x, L + s.y)}px`;
      hg.style.transform = `translate(${s.x}px,${s.y}px) rotate(${-a * 0.9}rad)`;
      hg.style.setProperty("--hx", `${50 + s.x * 0.5}%`);
    };
    const step = (now: number) => {
      const dt = s.t ? Math.min(0.032, (now - s.t) / 1000) : 0.016;
      s.t = now;
      if (!s.drag) {
        s.vx += (-260 * s.x - 19 * s.vx) * dt; // one small overshoot, settled in well under a second
        s.vy += (-260 * s.y - 19 * s.vy) * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
      }
      paint();
      if (s.drag || Math.abs(s.x) + Math.abs(s.y) + (Math.abs(s.vx) + Math.abs(s.vy)) * 0.05 > 0.3) s.raf = requestAnimationFrame(step);
      else { s.x = s.y = s.vx = s.vy = 0; s.t = 0; s.raf = 0; paint(); }
    };
    const run = () => { if (!s.raf) s.raf = requestAnimationFrame(step); };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      el.setPointerCapture(e.pointerId);
      delete el.dataset.dragged;
      Object.assign(s, { drag: true, px: e.clientX, py: e.clientY, x: 0, y: 0, moved: 0, vx: 0, vy: 0 });
      hg.dataset.held = "";
      run();
    };
    const move = (e: PointerEvent) => {
      if (!s.drag) {
        // at rest, the pass leans toward a mouse and the foil follows it
        if (e.pointerType !== "mouse" || reduce) return;
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--rx", `${((0.5 - y) * 14).toFixed(2)}deg`);
        el.style.setProperty("--ry", `${((x - 0.5) * 18).toFixed(2)}deg`);
        hg.style.setProperty("--hx", `${(x * 100).toFixed(1)}%`);
        return;
      }
      s.x = ease(e.clientX - s.px);
      s.y = ease(e.clientY - s.py);
      s.moved = Math.max(s.moved, Math.hypot(e.clientX - s.px, e.clientY - s.py));
    };
    const up = () => {
      if (!s.drag) return;
      s.drag = false;
      delete hg.dataset.held;
      s.vx = s.vy = 0; // no throw: it just springs back
      if (s.moved > 6) el.dataset.dragged = ""; // a pull is not a click on the code
      run();
    };
    const leave = () => { el.style.removeProperty("--rx"); el.style.removeProperty("--ry"); };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(s.raf);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  const onCode = (e: React.MouseEvent) => { if (card.current?.dataset.dragged !== undefined) e.preventDefault(); };

  return (
    <div className="ab-pass" data-in="">
      <div className="ab-lan">
        <span className="ab-strap" ref={strap} aria-hidden="true" />
        <div className="ab-hang" ref={hang}>
          <span className="ab-clip" aria-hidden="true" />
          <div className="ab-pass-card" ref={card} data-back={back ? "" : undefined} onDoubleClick={() => setBack((b) => !b)}>
            <div className="ab-pass-face ab-pass-front" aria-hidden={back}>
              <div className="ab-pass-sky">
                <span className="ab-pass-slot" aria-hidden="true" />
                <span className="ab-pass-mark">Soconn.</span>
                <span className="sc-label ab-pass-kind">Studio pass</span>
              </div>
              <div className="ab-pass-body">
                <p className="ab-pass-name" aria-live="polite">{shown}</p>
                <dl className="ab-pass-meta">
                  <div><dt className="sc-label">Hosts</dt><dd>{HOSTS}</dd></div>
                  <div><dt className="sc-label">Issued</dt><dd suppressHydrationWarning>{issued || "Today"}</dd></div>
                </dl>
                <ul className="ab-pass-access" aria-label="Access to">
                  {PILLARS.map((p) => <li key={p.key} data-world={p.key}>{p.short}</li>)}
                </ul>
                <div className="ab-pass-code">
                  <a className="ab-qr" href={`/play${q}`} target="_blank" rel="noopener" onClick={onCode} draggable={false}
                    aria-label="Play Super Soconn, the Soconn game">
                    <svg viewBox={`-2 -2 ${code.n + 4} ${code.n + 4}`} shapeRendering="crispEdges" aria-hidden="true"><path d={code.d} /></svg>
                    <i aria-hidden="true" />
                  </a>
                  <p className="ab-qr-t">
                    <span className="sc-label ab-qr-k">Scan to play</span>
                    <span>Super Soconn: a pixel platformer, World 1-1 and on, with your name on it.</span>
                    <span className="sc-label">{id}</span>
                  </p>
                </div>
              </div>
              <span className="ab-holo" aria-hidden="true" />
            </div>
            <div className="ab-pass-face ab-pass-back" aria-hidden={!back}>
              <span className="ab-pass-slot" aria-hidden="true" />
              <p className="sc-label">If found</p>
              <p className="ab-pass-return">Please bring it back to the studio.</p>
              <p className="ab-pass-addr">{CONTACT.address}<br />{CONTACT.email}</p>
              <p className="sc-label ab-pass-who">Issued to {shown}</p>
              <span className="ab-holo" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
      <div className="ab-pass-ctrl">
        <label className="ab-pass-in">
          <span className="sc-label">Your name on it</span>
          <input id="ab-pass-name" name="passName" type="text" value={name} maxLength={24} autoComplete="name" spellCheck={false} placeholder="Type it here"
            aria-invalid={!!name.trim() && !n} aria-describedby="ab-pass-hint" onChange={(e) => onName(e.target.value)} />
          <span id="ab-pass-hint" className="ab-pass-hint" aria-live="polite">{name.trim() && !n ? NAME_HINT : "\u00a0"}</span>
        </label>
        <div className="ab-pass-btns">
          <button type="button" className="ab-pass-btn" onClick={() => setBack((b) => !b)} aria-pressed={back}>
            {back ? "Front" : "Turn over"} <i aria-hidden="true">↻</i>
          </button>
          <Link ref={play} className="ab-pass-btn ab-pass-play" href={`/play${q}`}>Play here <i aria-hidden="true"><Arrow /></i></Link>
        </div>
      </div>
    </div>
  );
}
