"use client";

/* Light / dark switch: a small half-filled circle and the name of the mode it switches to. */
import { useEffect, useRef, useState } from "react";
import { getMode, switchMode, type Mode } from "@/lib/theme";

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [mode, setMode] = useState<Mode>("light");
  useEffect(() => {
    setMode(getMode());
    const on = (e: Event) => setMode((e as CustomEvent<Mode>).detail);
    window.addEventListener("soconn:mode", on);
    return () => window.removeEventListener("soconn:mode", on);
  }, []);
  const dark = mode === "dark";
  return (
    <button
      ref={ref}
      type="button"
      className={`mode-tg ${className}`}
      aria-pressed={dark}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => switchMode(ref.current)}
    >
      <svg viewBox="0 0 12 12" aria-hidden="true">
        <circle cx="6" cy="6" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <path d="M6 .75a5.25 5.25 0 0 1 0 10.5z" fill="currentColor" />
      </svg>
      <span className="mode-tg-l">{dark ? "Light" : "Dark"}</span>
    </button>
  );
}
