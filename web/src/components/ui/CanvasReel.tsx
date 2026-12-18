"use client";

/* A looping, muted reel drawn into a canvas instead of shown as a <video>.
   Measured on a low-end laptop (i3, Intel UHD, Chrome, 2026-12-14): two or more <video> elements playing on a page
   hold the whole page to 30 fps, while the same reels drawn into canvases leave it at 60. So the video element is
   never put on the page; it plays only while the reel is on screen, and each new frame is drawn into the canvas.
   The poster shows until the first frame is up. */
import { useEffect, useRef } from "react";

type Props = { src: string; poster: string; label?: string; className?: string };

export default function CanvasReel({ src, poster, label, className = "" }: Props) {
  const box = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = box.current!;
    const cv = el.querySelector("canvas")!;
    const g = cv.getContext("2d", { alpha: false });
    const v = document.createElement("video");
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = "none";
    v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
    let raf = 0, drawn = -1, on = false, loaded = false;
    const draw = () => {
      raf = 0;
      if (!on) return;
      if (g && v.readyState >= 2 && v.currentTime !== drawn) {
        if (v.videoWidth && (cv.width !== v.videoWidth || cv.height !== v.videoHeight)) { cv.width = v.videoWidth; cv.height = v.videoHeight; }
        g.drawImage(v, 0, 0, cv.width, cv.height);
        drawn = v.currentTime;
        if (!el.hasAttribute("data-live")) el.setAttribute("data-live", "");
      }
      raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      if (on) {
        if (!loaded) { v.src = src; loaded = true; }
        v.play().catch(() => {});
        if (!raf) raf = requestAnimationFrame(draw);
      } else v.pause();
    }, { rootMargin: "120px 0px" });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); v.pause(); v.removeAttribute("src"); v.load(); };
  }, [src]);

  return (
    <span ref={box} className={`canvas-reel ${className}`} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt="" loading="lazy" decoding="async" />
      <canvas />
    </span>
  );
}
