import type { CSSProperties, ReactNode } from "react";
import ShootingStars from "@/components/ui/ShootingStars";
import { WORLDS } from "@/lib/worlds";

/* The hero's painted sky as a rounded surface for later sections: sky, film grain, drifting petals
   (the hero's red and yellow) and, optionally, the cloud bank along the bottom. Motion: see skyMotion(). */
type Petal = [l: number, t: number, w: number, c: "red" | "yellow", d: number, dl: number, flip?: boolean];
const PETALS: Petal[] = [
  [6, 10, 15, "red", 29, -4, true], [18, 30, 12, "yellow", 34, -12], [31, 6, 14, "red", 31, -21], [44, 22, 10, "yellow", 37, -5, true],
  [57, 12, 15, "red", 27, -16], [69, 34, 12, "yellow", 33, -27], [80, 8, 20, "red", 24, -9, true], [92, 26, 17, "yellow", 30, -2],
];
const petal = ([l, t, w, c, d, dl]: Petal) => ({
  left: `${l}%`, top: `${t}%`, width: w, height: +(w * 0.62).toFixed(2),
  "--c": WORLDS[c].world, animationDuration: `${d}s`, animationDelay: `${dl}s`,
}) as CSSProperties;

export default function SkyFrame({ children, className = "", clouds = true }: { children: ReactNode; className?: string; clouds?: boolean }) {
  return (
    <div className={`sc-sky ${className}`}>
      <div className="sc-sky-layer" aria-hidden="true">
        <img src="/hero/sky-blue.webp" data-sky="sky" alt="" loading="lazy" decoding="async" draggable={false} />
      </div>
      <ShootingStars />
      <div className="sc-sky-grain" aria-hidden="true" />
      <div className="sc-petals" aria-hidden="true">
        {PETALS.map((p, i) => <span className="petal" key={i} data-flip={p[6] ? "" : undefined} style={petal(p)} />)}
      </div>
      {clouds && (
        <div className="sc-clouds" aria-hidden="true">
          <img src="/hero/clouds-front-blue.webp" data-sky="clouds" alt="" loading="lazy" decoding="async" draggable={false} />
        </div>
      )}
      {children}
    </div>
  );
}
