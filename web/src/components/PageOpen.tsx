import type { ReactNode } from "react";
import SkyFrame from "@/components/home/SkyFrame";
import { placeOf } from "@/lib/places";

/* The opening every inner page shares (DESIGN-RULES.md, block 1): a framed card, the page name huge, a one-line
   descriptor with the page's place and coordinates at the bottom right, an arrow down.
   After avivashishta.com, the card's background is the picture the page transition showed (lib/places.ts): the
   transition's picture shrinks into this card and stays as the page. The picture is laid out at the size of the
   whole window and offset by the card's place, so the card shows exactly the part of it the transition showed there.
   While the transition is landing (html.pt-on) the card's words wait, then rise. A page without a place keeps the sky.
   A page can give a live scene instead of the picture (/services: the meadow); its words are then set in ink. */
export default function PageOpen({ title, lede, place, coords, label, at, scene }: {
  title: ReactNode; lede: string; place?: string; coords?: string; label?: string;   // no place line under a scene (user ask 2026-12-17)
  at?: string; // the page's section ("/contact", "/services"): which picture the card shows
  scene?: ReactNode;
}) {
  const pl = at ? placeOf(at) : undefined;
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
      {pl ? (
        <div className={`sc-sky sc-open-sky sc-open-photo is-live${scene ? " sc-open-lit" : ""}`} data-photo="">
          {scene ? <div className="sc-open-scene" aria-hidden="true">{scene}</div> : (
            <div className="sc-open-pic" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pl.img} alt="" decoding="async" fetchPriority="high" draggable={false} />
            </div>
          )}
          {inner}
        </div>
      ) : (
        <SkyFrame className="sc-open-sky">{inner}</SkyFrame>
      )}
    </section>
  );
}
