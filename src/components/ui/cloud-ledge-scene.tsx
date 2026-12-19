"use client"

import * as React from "react"

/**
 * Cloud Ledge, scene only: the environment of the Cloud Ledge Hero (kedhar-components) with none of its copy,
 * for the /contact opening card (user ask 2026-12-17: "just the background and environment"). A painted
 * clifftop with a shed, a leaning pole and its wires, a designer whose laptop throws a warm pool of light, and a
 * cloud sea. Regraded from the original night to the /services meadow's day (user ask, same day): its sky, cloud,
 * spring-grass colours and its finish (sun glow and rays, floating motes, white haze, soft vignette, light grain).
 * The clouds drift, the haze slides, the wires sway, the motes float, and the two layers separate under the pointer. Kept from the original: the paintings, the layer stack, the bleed and phone crop,
 * the build-in beats and the reduced-motion rule. Dropped: the word, eyebrow, blurb, button, logo, footer row,
 * Google Fonts and the letter lighting. Fills its parent (position it inside a sized box).
 */

/** Both paintings are 1536 x 1024. Full paths on purpose: the preview export finds images by their literal path. */
const SKY = "/contact/sky.webp"
const CLIFF = "/contact/cliff.webp"
const ART_W = 1536
const ART_H = 1024
/** The art overhangs the box by this much on every side, so drift and parallax never open an edge. */
const BLEED = 28
/** The laptop screen, in art pixels. */
const LAPTOP = { x: 634, y: 686 }
/** The two wires: from a crossbar insulator, sagging off the left edge. [x1, y1, x2, y2, sag] in art pixels. */
const WIRES = [
  [417, 357, -40, 402, 34],
  [471, 344, -40, 380, 30],
]

/** Topmost land pixel (of 1024) in each of 48 equal columns of the clifftop cut-out (from the original). */
const LAND = [
  611, 602, 584, 575, 566, 558, 521, 505, 490, 477, 476, 475, 355, 333, 340, 533, 549, 557, 578, 589, 589, 585, 573, 572,
  582, 605, 607, 625, 633, 639, 643, 638, 644, 653, 673, 743, 823, 839, 869, 958, 978, 1008, 1024, 1024, 1024, 1024, 1024,
  1024,
]
/** The leaning pole's columns: the one piece of land allowed to rise in front of the title's lower half. */
const POLE_COLS = [12, 13, 14]
/** Clearance between the title and the land below it, in px. */
const TEXT_GAP = 14

interface TextRect { l: number; r: number; t: number; b: number }

/**
 * Where the art sits in a box of w x h (the original's artBox): it covers the box plus BLEED and rests on the
 * bottom edge, unless that puts land under the title; then it drops (and grows, so it still covers the top)
 * until every column under the title is TEXT_GAP below it. Phones crop towards the designer and the light,
 * and the laptop never drops below 92% of the box.
 */
function artBox(w: number, h: number, text: TextRect[] = []) {
  const cover = Math.max((w + 2 * BLEED) / ART_W, (h + 2 * BLEED) / ART_H)
  const col = ART_W / LAND.length
  let drop = 0, s = cover, x = 0, y = 0
  const place = () => {
    s = Math.max(cover, (h + 2 * BLEED + drop) / ART_H)
    y = h + BLEED + drop - ART_H * s
    x = w < 600 ? w * 0.6 - LAPTOP.x * s : (w - ART_W * s) / 2
    x = Math.min(-BLEED, Math.max(w + BLEED - ART_W * s, x))
  }
  place()
  for (let pass = 0; pass < 60; pass++) {
    let need = 0
    text.forEach((t) => {
      const i0 = Math.max(0, Math.floor((t.l - x) / s / col))
      const i1 = Math.min(LAND.length - 1, Math.floor((t.r - x) / s / col))
      for (let i = i0; i <= i1; i++) {
        const floor = POLE_COLS.indexOf(i) >= 0 ? t.t + (t.b - t.t) * 0.5 : t.b + TEXT_GAP
        need = Math.max(need, floor - (y + LAND[i] * s))
      }
    })
    if (need < 0.5) break
    drop += need
    place()
  }
  const maxDrop = drop - Math.max(0, y + LAPTOP.y * s - h * 0.92)
  if (maxDrop < drop) {
    drop = Math.max(0, maxDrop)
    place()
  }
  return { s, x, y, w: ART_W * s, h: ART_H * s }
}

/** Frame-rate independent easing factor for a per-frame lerp. */
function easeFor(dt: number, k: number) {
  return 1 - Math.pow(1 - k, Math.min(dt, 64) / 16.67)
}

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .6 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")"

const EASE = "cubic-bezier(.22,.61,.36,1)"

const CSS = [
  ".cls-root{position:absolute;inset:0;overflow:hidden;container-type:size;isolation:isolate;background:#cfe1ef}",
  ".cls-l{position:absolute;left:0;top:0;will-change:transform}",
  ".cls-l img{position:absolute;left:0;top:0;display:block;max-width:none;user-select:none;-webkit-user-drag:none}",
  ".cls-drift{position:absolute;inset:0}",
  ".cls-mist{position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen}",
  // day haze over the cloud sea (the meadow's fog #c9dbe8, lit white)
  ".cls-mist i{position:absolute;display:block;border-radius:50%;width:70cqw;height:26cqh;left:40cqw;top:52cqh;background:radial-gradient(closest-side,rgba(255,255,255,.28),rgba(255,255,255,0))}",
  ".cls-mist i+i{width:52cqw;height:20cqh;left:58cqw;top:66cqh;background:radial-gradient(closest-side,rgba(201,219,232,.24),rgba(201,219,232,0))}",
  // the sun, high and to the right (meadow sun #fff1d6): a bloom, and soft rays that turn very slowly
  ".cls-sun{position:absolute;left:62cqw;top:-34cqh;width:90cqw;height:90cqw;pointer-events:none;mix-blend-mode:screen;background:radial-gradient(closest-side,rgba(255,241,214,.55),rgba(255,241,214,.18) 35%,rgba(255,241,214,0) 70%)}",
  ".cls-rays{position:absolute;left:62cqw;top:-34cqh;width:90cqw;height:90cqw;margin:0;pointer-events:none;mix-blend-mode:soft-light;opacity:.55;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(255,248,230,.9) 0deg 3deg,rgba(255,248,230,0) 7deg 15deg);-webkit-mask:radial-gradient(closest-side,#000 10%,transparent 72%);mask:radial-gradient(closest-side,#000 10%,transparent 72%)}",
  // motes floating in the sunlight (meadow mote #fff3d8)
  ".cls-motes{position:absolute;inset:0;pointer-events:none}",
  ".cls-motes i{position:absolute;display:block;width:3px;height:3px;border-radius:50%;background:#fff3d8;box-shadow:0 0 6px 1px rgba(255,243,216,.8);opacity:0}",
  ".cls-wires{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}",
  ".cls-wires path{fill:none;stroke:#141110;stroke-width:1.6px;vector-effect:non-scaling-stroke;stroke-linecap:round}",
  ".cls-sway{transform-box:view-box;transform-origin:444px 350px}",
  ".cls-glow{position:absolute;border-radius:50%;pointer-events:none;mix-blend-mode:screen}",
  ".cls-glow{opacity:.45}",   // by day the laptop light is a soft warm pool, not a lamp
  ".cls-glow i{position:absolute;inset:0;display:block;border-radius:50%;background:radial-gradient(closest-side,rgba(255,214,150,.5),rgba(255,178,96,.2) 42%,rgba(255,160,80,0) 78%)}",
  ".cls-glow b{position:absolute;left:50%;top:50%;width:16%;height:12%;margin:-6% 0 0 -8%;display:block;border-radius:50%;background:radial-gradient(closest-side,rgba(255,244,220,.85),rgba(255,230,190,0))}",
  ".cls-grain{position:absolute;inset:-60px;pointer-events:none;opacity:.1;mix-blend-mode:overlay;background-image:" + GRAIN + "}",
  ".cls-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(130% 110% at 50% 45%,rgba(10,30,20,0) 55%,rgba(10,30,20,.28) 100%)}",
  // build-in: nothing shows until both paintings are in
  ".cls-root:not([data-ready=true]) .cls-in{opacity:0}",
  "@keyframes cls-fade{from{opacity:0}to{opacity:1}}",
  "@keyframes cls-up{from{opacity:0;transform:translateY(var(--rise,14px))}to{opacity:1;transform:translateY(0)}}",
  "@keyframes cls-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}",
  "@keyframes cls-drift{from{transform:translateX(-15px)}to{transform:translateX(15px)}}",
  "@keyframes cls-mist{from{transform:translateX(-6cqw)}to{transform:translateX(5cqw)}}",
  "@keyframes cls-breath{from{opacity:.55}to{opacity:1}}",
  "@keyframes cls-sway{from{transform:rotate(-.35deg)}to{transform:rotate(.35deg)}}",
  "@keyframes cls-turn{to{transform:rotate(360deg)}}",
  "@keyframes cls-mote{0%{opacity:0;transform:translate(0,0)}20%{opacity:var(--o,.8)}80%{opacity:var(--o,.8)}100%{opacity:0;transform:translate(var(--dx),var(--dy))}}",
  "@keyframes cls-grain{0%{transform:translate(0,0)}25%{transform:translate(-23px,17px)}50%{transform:translate(19px,-29px)}75%{transform:translate(-11px,-13px)}100%{transform:translate(0,0)}}",
  ".cls-root[data-ready=true] .cls-in{animation:cls-up 1.15s " + EASE + " var(--d,0s) both}",
  ".cls-root[data-ready=true] .cls-fade{animation-name:cls-fade;animation-duration:1.4s}",
  ".cls-root[data-ready=true] .cls-wires path{stroke-dasharray:1;animation:cls-draw 1.6s cubic-bezier(.45,.05,.25,1) .55s both}",
  ".cls-root[data-ready=true] .cls-drift{animation:cls-drift 26s ease-in-out -13s infinite alternate}",
  ".cls-root[data-ready=true] .cls-mist i{animation:cls-mist 19s ease-in-out infinite alternate}",
  ".cls-root[data-ready=true] .cls-mist i+i{animation-duration:27s;animation-direction:alternate-reverse}",
  ".cls-root[data-ready=true] .cls-glow i{animation:cls-breath 3.8s ease-in-out 2.6s infinite alternate both}",
  ".cls-root[data-ready=true] .cls-sway{animation:cls-sway 7s ease-in-out infinite alternate}",
  ".cls-root[data-ready=true] .cls-grain{animation:cls-grain 1.2s steps(4) infinite}",
  ".cls-root[data-ready=true] .cls-rays{animation:cls-turn 240s linear infinite}",
  ".cls-root[data-ready=true] .cls-motes i{animation:cls-mote var(--t) ease-in-out var(--w) infinite}",
  "@media (prefers-reduced-motion:reduce){.cls-root .cls-in,.cls-root .cls-drift,.cls-root .cls-mist i,.cls-root .cls-glow i,.cls-root .cls-sway,.cls-root .cls-grain,.cls-root .cls-rays,.cls-root .cls-motes i,.cls-root .cls-wires path{animation:none!important;opacity:1!important;transform:none!important;stroke-dashoffset:0!important}}",
].join("\n")

/** Motes in the sunlight: [left %, top %, drift x px, drift y px, seconds, phase s, opacity], fixed so render is stable. */
const MOTES = Array.from({ length: 16 }, (_, i) => {
  const r = (k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1
  // rounded: Math.sin differs in the last digits between the server and the browser, which breaks hydration
  return [8 + r(1) * 84, 14 + r(2) * 60, (r(3) - 0.5) * 90, -20 - r(4) * 60, 9 + r(5) * 9, r(6) * 18, 0.4 + r(7) * 0.5].map((v) => v.toFixed(1))
})

/** Build-in beats, in seconds. */
const BEAT = { sky: 0, land: 0.35, glow: 1.35 }

function delay(s: number, rise?: string): React.CSSProperties {
  const st: Record<string, string> = { "--d": s.toFixed(2) + "s" }
  if (rise) st["--rise"] = rise
  return st as React.CSSProperties
}

/** avoid: a selector for the page's title (searched in the nearest section) that the land must stay below. */
export default function CloudLedgeScene({ avoid }: { avoid?: string }) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const skyRef = React.useRef<HTMLDivElement>(null)
  const landRef = React.useRef<HTMLDivElement>(null)
  const pointer = React.useRef({ x: 0, y: 0, tx: 0, ty: 0, inside: false })
  const [size, setSize] = React.useState({ w: 0, h: 0, text: [] as TextRect[] })
  const [loaded, setLoaded] = React.useState(0)
  const [imgTimeout, setImgTimeout] = React.useState(false)

  const box = size.w > 0 ? artBox(size.w, size.h, size.text) : null
  const ready = (loaded >= 2 || imgTimeout) && box !== null

  React.useEffect(() => {
    // the page is pre-rendered: a cached painting can finish before React attaches onLoad, which then never fires
    const done = Array.from(rootRef.current?.querySelectorAll("img") ?? []).filter((i) => i.complete && i.naturalWidth).length
    if (done) setLoaded((n) => Math.max(n, done))
    const t = window.setTimeout(() => setImgTimeout(true), 4500)
    return () => window.clearTimeout(t)
  }, [])

  React.useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const title = avoid ? el.closest("section")?.querySelector(avoid) : null
    const measure = () => {
      const r = el.getBoundingClientRect()
      // the title's real box; it rises in on load, so this runs again when its animation or transition ends
      const text: TextRect[] = []
      if (title) {
        const t = title.getBoundingClientRect()
        text.push({ l: t.left - r.left, r: t.right - r.left, t: t.top - r.top, b: t.bottom - r.top })
      }
      setSize((s) =>
        Math.abs(s.w - r.width) < 0.5 && Math.abs(s.h - r.height) < 0.5 && s.text.length === text.length &&
        s.text.every((q, i) => Math.abs(q.b - text[i].b) < 0.5 && Math.abs(q.r - text[i].r) < 0.5)
          ? s : { w: r.width, h: r.height, text })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    if (title) ro.observe(title)
    const sec = el.closest("section")
    sec?.addEventListener("animationend", measure)
    sec?.addEventListener("transitionend", measure)
    return () => {
      ro.disconnect()
      sec?.removeEventListener("animationend", measure)
      sec?.removeEventListener("transitionend", measure)
    }
  }, [avoid])

  // pointer parallax: the cloud sea moves a little, the clifftop more, eased every frame
  React.useEffect(() => {
    const el = rootRef.current
    if (!el || !ready || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const p = pointer.current
    let visible = true
    const io = new IntersectionObserver((e) => (visible = e[0].isIntersecting))
    io.observe(el)
    let prev = performance.now()
    let raf = 0
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = now - prev
      prev = now
      if (!visible || document.hidden) return
      const e = easeFor(dt, 0.07)
      p.x += (p.tx - p.x) * e
      p.y += (p.ty - p.y) * e
      const ax = p.inside ? (p.x / (el.clientWidth || 1)) * 2 - 1 : 0
      const ay = p.inside ? (p.y / (el.clientHeight || 1)) * 2 - 1 : 0
      if (skyRef.current) skyRef.current.style.transform = "translate3d(" + (-ax * 6).toFixed(2) + "px," + (-ay * 4).toFixed(2) + "px,0)"
      if (landRef.current) landRef.current.style.transform = "translate3d(" + (-ax * 20).toFixed(2) + "px," + (-ay * 11).toFixed(2) + "px,0)"
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [ready])

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return
    const r = e.currentTarget.getBoundingClientRect()
    const p = pointer.current
    if (!p.inside) {
      p.x = r.width / 2
      p.y = r.height / 2
    }
    p.tx = e.clientX - r.left
    p.ty = e.clientY - r.top
    p.inside = true
  }
  const onLeave = () => {
    const p = pointer.current
    p.inside = false
    p.tx = p.x
    p.ty = p.y
  }
  const onImg = () => setLoaded((n) => n + 1)

  const boxStyle: React.CSSProperties = box ? { left: box.x, top: box.y, width: box.w, height: box.h } : { visibility: "hidden" }
  const imgW = box ? Math.round(box.w) : ART_W
  const imgH = box ? Math.round(box.h) : ART_H
  const glowD = box ? 520 * box.s : 0

  return (
    <div ref={rootRef} className="cls-root" data-ready={ready ? "true" : "false"} onPointerMove={onMove} onPointerLeave={onLeave} aria-hidden="true">
      <style>{CSS}</style>
      {/* back: sky and the cloud sea, drifting */}
      <div ref={skyRef} className="cls-l" style={boxStyle}>
        <div className="cls-drift">
          {/* eslint-disable-next-line @next/next/no-img-element -- sized per frame by artBox */}
          <img className="cls-in cls-fade" style={{ ...delay(BEAT.sky), width: imgW, height: imgH }} src={SKY}
            width={imgW} height={imgH} alt="" draggable={false} decoding="async" onLoad={onImg} onError={onImg} />
        </div>
      </div>
      <div className="cls-mist cls-in cls-fade" style={delay(BEAT.sky + 0.5)}>
        <i />
        <i />
      </div>

      {/* front: the clifftop, its wires and the laptop light */}
      <div ref={landRef} className="cls-l" style={boxStyle}>
        <div className="cls-in" style={{ ...delay(BEAT.land, "44px"), position: "absolute", inset: 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- sized per frame by artBox */}
          <img style={{ width: imgW, height: imgH }} src={CLIFF} width={imgW} height={imgH} alt=""
            draggable={false} decoding="async" onLoad={onImg} onError={onImg} />
          <svg className="cls-wires" viewBox={"0 0 " + ART_W + " " + ART_H} preserveAspectRatio="none">
            <g className="cls-sway">
              {WIRES.map(([x1, y1, x2, y2, sag], i) => (
                <path key={i} pathLength={1} d={"M" + x1 + " " + y1 + " Q" + (x1 + x2) / 2 + " " + ((y1 + y2) / 2 + sag * 2) + " " + x2 + " " + y2} />
              ))}
            </g>
          </svg>
          {box ? (
            <div className="cls-glow cls-in cls-fade"
              style={{ ...delay(BEAT.glow), left: LAPTOP.x * box.s - glowD / 2, top: LAPTOP.y * box.s - glowD / 2, width: glowD, height: glowD }}>
              <i />
              <b />
            </div>
          ) : null}
        </div>
      </div>

      <div className="cls-sun cls-in cls-fade" style={delay(BEAT.glow)} />
      <div className="cls-rays" />
      <div className="cls-motes">
        {MOTES.map((m, i) => (
          <i key={i} style={{ left: m[0] + "%", top: m[1] + "%", "--dx": m[2] + "px", "--dy": m[3] + "px", "--t": m[4] + "s", "--w": "-" + m[5] + "s", "--o": m[6] } as React.CSSProperties} />
        ))}
      </div>
      <div className="cls-grain" />
      <div className="cls-vig" />
    </div>
  )
}
