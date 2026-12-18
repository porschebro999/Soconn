"use client";

/* /services, the last two steps of the page's flow (user ask 2026-12-16: Attention, Interest, Desire, Trust, Action):
   Trust: where the studio is, where our named clients are, and where the visitor is, on a globe, with the call hours
          turned into the visitor's own time. Only facts from lib/content.ts and lib/booking.ts.
   Action: one booking call to action. */
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Globe, { type Pin } from "./Globe";
import { CONTACT, PROJECTS } from "@/lib/content";
import { CALL, endOf, timeLabel } from "@/lib/booking";
import { visitorPlace, km, type Here } from "@/lib/tzPlace";
import Arrow from "@/components/ui/Arrow";

const STUDIO: Pin = { lat: 19.086, lon: 72.908, label: "Studio, Mumbai", kind: "studio" };
const CITY: Record<string, [number, number]> = { Ahmedabad: [23.03, 72.58], Mumbai: [19.08, 72.88] };
/* the two countries marked on the globe, named on it */
const COUNTRIES: Pin[] = [{ lat: 14, lon: 65, label: "India", kind: "country" }, { lat: 57, lon: -13, label: "UK", kind: "country" }];   // set in the sea beside each

/* the named clients, by the city lib/content.ts gives them */
const BY_CITY = PROJECTS.reduce<Record<string, string[]>>((m, p) => {
  if (p.place && CITY[p.place]) (m[p.place] ??= []).push(p.name);
  return m;
}, {});

/* "HH:MM" in India time, as "h:mm am" in another zone (today's date, so daylight saving is right); every time on this
   section has am or pm (user ask 2026-12-17) */
const IST_MIN = 330;
function inZone(hhmm: string, tz: string) {
  const [h, m] = hhmm.split(":").map(Number), d = new Date();
  const utc = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, h * 60 + m - IST_MIN);
  return timeLabel(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tz }).format(utc));
}
const FIRST = CALL.slots[0], LAST = endOf(CALL.slots[CALL.slots.length - 1]);

export default function Reach() {
  const [here, setHere] = useState<Here>(null);
  const [tz, setTz] = useState("");
  const [now, setNow] = useState("");

  useEffect(() => {
    setHere(visitorPlace());
    try { setTz(Intl.DateTimeFormat().resolvedOptions().timeZone || ""); } catch {}
    const tick = () => setNow(timeLabel(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: CALL.zone }).format(new Date())));
    tick();
    const id = window.setInterval(tick, 20000);
    return () => clearInterval(id);
  }, []);

  const away = here && !here.india ? here : null;   // a visitor outside India
  const { pins, arcs, center } = useMemo(() => {
    const clients: Pin[] = Object.keys(BY_CITY).filter((c) => c !== "Mumbai")
      .map((c) => ({ lat: CITY[c][0], lon: CITY[c][1], label: c, kind: "client" as const }));
    const you: Pin | null = away ? { lat: away.lat, lon: away.lon, label: `You, ${away.city}`, kind: "you" } : null;
    const pins = [...COUNTRIES, STUDIO, ...clients, ...(you ? [you] : [])];
    const arcs: [Pin, Pin][] = [...clients.map((c) => [STUDIO, c] as [Pin, Pin]), ...(you ? [[STUDIO, you] as [Pin, Pin]] : [])];
    /* face India and the UK together (user ask 2026-12-17); a visitor farther off than that pulls the view between */
    let center: [number, number] = [33, 40];
    if (you && km([33, 40], [you.lat, you.lon]) > 4500) {
      const r = Math.PI / 180, v = (la: number, lo: number) => [Math.cos(la * r) * Math.cos(lo * r), Math.cos(la * r) * Math.sin(lo * r), Math.sin(la * r)];
      const a = v(STUDIO.lat, STUDIO.lon), b = v(you.lat, you.lon), m = [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
      if (Math.hypot(...m) > 0.2) center = [Math.atan2(m[2], Math.hypot(m[0], m[1])) / r, Math.atan2(m[1], m[0]) / r];
    }
    return { pins, arcs, center };
  }, [away]);

  const dist = away ? Math.round(km([STUDIO.lat, STUDIO.lon], [away.lat, away.lon]) / 10) * 10 : 0;

  return (
    <>
      <section className="svw" aria-labelledby="svw-t">
        <div className="svw-head">
          <p className="sc-label" data-in="">[Where we work]</p>
          <h2 id="svw-t" className="sc-title" data-in="">Made in Mumbai. On a call with you, wherever you are.</h2>
        </div>
        <dl className="svw-facts svw-l">
          <div data-in="">
            <dt className="sc-label">The studio</dt>
            <dd>{CONTACT.address}<span className="svw-sub" suppressHydrationWarning>{now ? `${now} there now, India time` : "India time"}</span></dd>
          </div>
          <div data-in="">
            <dt className="sc-label">You</dt>
            <dd>
              {away ? <>{away.exact ? away.city : `Around ${away.city}`}, about {dist.toLocaleString("en-IN")} km from the studio</>
                : here?.india ? <>In India, on the studio’s clock</> : <>Wherever you are</>}
              <span className="svw-sub">Worked out from your browser’s time zone. Nothing is stored.</span>
            </dd>
          </div>
        </dl>
        <div className="svw-stage" data-in="">
          <Globe pins={pins} arcs={arcs} center={center} />
          <p className="sc-label svw-hint" aria-hidden="true">Drag to turn</p>
        </div>
        <div className="svw-r">
          <dl className="svw-facts">
            <div data-in="">
              <dt className="sc-label">Call hours</dt>
              <dd>
                {timeLabel(FIRST)} to {timeLabel(LAST)} India time{away && tz ? <>, which is {inZone(FIRST, tz)} to {inZone(LAST, tz)} for you</> : null}
                <span className="svw-sub">{CALL.minutes}-minute calls, booked at least two hours ahead.</span>
              </dd>
            </div>
            <div data-in="">
              <dt className="sc-label">Clients on the map</dt>
              <dd>
                {Object.entries(BY_CITY).map(([c, names]) => <span className="svw-city" key={c}><b>{c}</b> {names.join(", ")}</span>)}
              </dd>
            </div>
          </dl>
          <Link className="svw-link" href="/work">See the work <i aria-hidden="true"><Arrow /></i></Link>
        </div>
      </section>

      <section className="svx" aria-labelledby="svx-t">
        <p className="sc-label svw-k" data-in="">[Start here]</p>
        <div className="svx-body">
          <h2 id="svx-t" className="sc-display" data-in="">One call. One plan for all four.</h2>
          <p className="svx-lede" data-in="">Bring the idea to a {CALL.minutes}-minute call. We work out which pillars it needs, in what order, and what comes first.</p>
          <div className="svx-acts" data-in="">
            <Link className="sc-pill" href="/contact">Book a call <i aria-hidden="true"><Arrow /></i></Link>
            <a className="svx-mail" href={CONTACT.mailto}>or write to {CONTACT.email}</a>
          </div>
        </div>
      </section>
    </>
  );
}
