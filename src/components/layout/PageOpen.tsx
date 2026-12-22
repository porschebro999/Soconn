import type { ReactNode } from "react";
import SkyFrame from "@/components/ui/SkyFrame";

/* The opening every inner page shares (DESIGN-RULES.md, block 1): a framed card, the page name huge, a one-line
   descriptor with the page's place and coordinates at the bottom right, an arrow down.
   Behind the words is a live scene (/services, /work, /about, /contact: the meadow; the words are then set in ink) or,
   when a page gives none, the painted sky. */
export default function PageOpen({ title, lede, place, coords, label, scene }: {
  title: ReactNode; lede: string; place?: string; coords?: string; label?: string;   // no place line under a scene (user ask 2026-12-17)
  scene?: ReactNode;
}) {
  const inner = (
    <div className="sc-open-in">
      {label && <p className="sc-label sc-open-k">[{label}]</p>}
      <h1 className="sc-open-t" data-in="">{title}</h1>
      <div className="sc-open-side" data-in="">
        <p className="sc-open-lede">{lede}</p>
        {place && <p className="sc-open-geo"><span>{place}</span><span>{coords}</span></p>}
        <span className="sc-open-arrow" aria-hidden="true">↓</span>
      </div>
    </div>
  );
  return (
    <section className="sc-open" aria-label={typeof title === "string" ? title : undefined}>
      {scene ? (
        <div className="sc-sky sc-open-sky sc-open-lit is-live">
          <div className="sc-open-scene" aria-hidden="true">{scene}</div>
          {inner}
        </div>
      ) : (
        <SkyFrame className="sc-open-sky">{inner}</SkyFrame>
      )}
    </section>
  );
}
