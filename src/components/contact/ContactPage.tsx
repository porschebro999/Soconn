"use client";

/* /contact, on the shared page skeleton (DESIGN-RULES.md), with the booking card after dzinrstudio.com/contact:
   1. opening: the card, "Let's talk" huge and the line, over the meadow of /services with a lake and its falls behind it (backdrop "contact" in components/meadow/MeadowEngine.tsx; user ask 2026-12-22)
   2. the statement beside the direct details (email, studio, calling hours; no phone numbers)
   3. one card in three panes, as on DZINR: the call itself (what it is, how long, how, which time zone, the three
      steps and the time chosen) beside the month (day tiles, the chosen one in ink with a dot) and the day's
      times (outlined rows, a 12h / 24h switch). Steps 2 and 3 open in the two right panes:
      2, Your brief: what they need (Soconn's services, each chip in its pillar's colour), a budget range for each
         one chosen (ranges in SERVICES, booking.ts), and the idea.
      3, Your details: how to meet, and who we are meeting.
   4. questions, as rows that open
   5. the shared footer, whose Let's talk bar here leads back to the card.
   Confirming sends the request to the studio through /api/contact, and the studio confirms the time by email.
   Where sending is not set up, the same message opens ready to send in Gmail. */
import Meadow from "@/components/meadow/Meadow";
import { useEffect, useRef, useState } from "react";
import { CONTACT, PILLARS } from "@/lib/content";
import {
  SERVICES, serviceOf, METHODS, CALL, PHONE_CODES, STEPS, stepOf, slotsOf, dayOf, monthGrid, monthKey, monthLabel, shiftMonth,
  todayKey, slotMs, timeLabel, endOf, dayLabel, callLabel, validate, gmailDraft, methodLabel, type Booking, type Errors,
} from "@/lib/booking";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { reveal, skyMotion } from "@/lib/motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PageOpen from "@/components/layout/PageOpen";
import Arrow from "@/components/ui/Arrow";


type Form = Omit<Booking, "day" | "time"> & { website: string };
const EMPTY: Form = { name: "", email: "", organisation: "", code: "+91", phone: "", services: [], budget: {}, message: "", method: "meet", website: "" };
const nextDay = (key: string) => todayKey(Date.parse(`${key}T12:00:00+05:30`) + 86400000);
const only = (errors: Errors, keys: string[]) => Object.fromEntries(Object.entries(errors).filter(([k]) => keys.includes(k))) as Errors;
const HOURS = `${timeLabel(CALL.slots[0])} – ${timeLabel(endOf(CALL.slots[CALL.slots.length - 1]))}`;
const ord = (n: number) => n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");
/* "Thu 10th", as DZINR heads the day's times */
const dayHead = (d: string) => `${dayLabel(d, true).slice(0, 3)} ${ord(Number(d.slice(8)))}`;
const clock = (t: string, h24: boolean) => (h24 ? t : timeLabel(t));

/* the questions under the card: only what the booking itself already says */
const FAQ = [
  { q: "What happens after I book?", a: `We confirm the time by email, with the Google Meet link, or we call you on the number you give. Calls are ${CALL.minutes} minutes, Monday to Friday, ${HOURS} India time.` },
  { q: "What should I tell you beforehand?", a: "Whatever you have: what the business does, what you need, links, numbers, anything already made. The brief in step two reaches us with the booking, so we have read it before we speak." },
  { q: "What can I ask you about?", a: `Anything across the four things we do: ${PILLARS.map((p) => p.title.toLowerCase()).join(", ").replace(/, ([^,]*)$/, " and $1")}, planned together on one strategy. Not sure yet is a fine answer too.` },
  { q: "None of the times suit me.", a: `Write to ${CONTACT.email} with a few times that do, and we will find one.` },
];

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const I_CLOCK = "M10 2.75a7.25 7.25 0 1 0 0 14.5a7.25 7.25 0 1 0 0-14.5M10 6v4.2l2.8 1.7";
const I_VIDEO = "M2.75 5.75h9.5v8.5h-9.5zM12.25 8.6l5-2.6v8l-5-2.6";
const I_PHONE = "M6.2 2.9l2 3.4-1.6 1.5a9.5 9.5 0 0 0 5.6 5.6l1.5-1.6 3.4 2-1 2.6c-6.7.3-12.8-5.8-12.5-12.5z";
const I_GLOBE = "M10 2.75a7.25 7.25 0 1 0 0 14.5a7.25 7.25 0 1 0 0-14.5M2.75 10h14.5M10 2.75c2.2 2.2 2.2 12.3 0 14.5M10 2.75c-2.2 2.2-2.2 12.3 0 14.5";

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className={`tk-field${error ? " has-error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <p className="tk-err" id={`${id}-err`} role="alert">{error}</p>}
    </div>
  );
}

function Calendar({ month, setMonth, day, onPick, now }: { month: string; setMonth: (m: string) => void; day: string; onPick: (d: string) => void; now: number }) {
  const [y, m] = month.split("-").map(Number);
  const today = todayKey(now);
  const [name, year] = monthLabel(month).split(" ");
  return (
    <div className="tk-cal">
      <div className="tk-pane-head">
        <p className="tk-cal-month" aria-live="polite">{name} <b>{year}</b></p>
        <div className="tk-cal-nav">
          <button type="button" aria-label="Previous month" onClick={() => setMonth(shiftMonth(month, -1))}><span aria-hidden="true">‹</span></button>
          <button type="button" aria-label="Next month" onClick={() => setMonth(shiftMonth(month, 1))}><span aria-hidden="true">›</span></button>
        </div>
      </div>
      <div className="tk-cal-grid" role="grid" aria-label={`Days in ${monthLabel(month)}`}>
        <div className="tk-cal-row" role="row">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((w) => <span key={w} className="tk-cal-wd" role="columnheader">{w}</span>)}</div>
        {monthGrid(y, m).map((week, wi) => (
          <div className="tk-cal-row" role="row" key={wi}>
            {week.map((d, i) => {
              if (!d) return <span key={i} className="tk-cal-cell" role="gridcell" />;
              const open = dayOf(d, now) === "open";
              return (
                <span key={i} className="tk-cal-cell" role="gridcell">
                  <button type="button" className={`tk-cal-day${d === day ? " is-on" : ""}${d === today ? " is-today" : ""}`}
                    disabled={!open} aria-pressed={d === day} aria-label={`${dayLabel(d)}${open ? "" : ", unavailable"}`} onClick={() => onPick(d)}>
                    {Number(d.slice(8))}
                  </button>
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function Times({ day, time, onPick, now, h24, setH24 }: { day: string; time: string; onPick: (t: string) => void; now: number; h24: boolean; setH24: (v: boolean) => void }) {
  const slots = slotsOf(day, now).filter((s) => s.state !== "past");
  const away = new Date(now).getTimezoneOffset() !== -330;
  const local = (t: string) => new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", hour12: !h24 }).format(slotMs(day, t));
  return (
    <div className="tk-times">
      <div className="tk-pane-head">
        <p className="tk-times-day">{dayHead(day)}</p>
        <div className="tk-switch" role="group" aria-label="Clock">
          <button type="button" aria-pressed={!h24} onClick={() => setH24(false)}>12h</button>
          <button type="button" aria-pressed={h24} onClick={() => setH24(true)}>24h</button>
        </div>
      </div>
      <div className="tk-slots" role="group" aria-label="Times">
        {slots.map(({ t }, i) => (
          <button key={`${day}${t}`} type="button" className={`tk-slot${t === time ? " is-on" : ""}`} aria-pressed={t === time} style={{ "--i": i } as React.CSSProperties}
            aria-label={`${timeLabel(t)} to ${timeLabel(endOf(t))} India time`} onClick={() => onPick(t)}>
            <span>{clock(t, h24)}</span>
            {away && <em>yours {local(t)}</em>}
          </button>
        ))}
      </div>
      {day === todayKey(now) && <p className="tk-note">Calls need two hours’ notice, so earlier times today are not shown.</p>}
    </div>
  );
}

export default function ContactPage() {
  const root = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(1);
  const [f, setF] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "fallback">("idle");
  const [meet, setMeet] = useState(""); // the Google Meet link, when Google is set up on the server
  const [result, setResult] = useState<Booking | null>(null);
  const [now, setNow] = useState<number | null>(null);
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [h24, setH24] = useState(false);
  const [faq, setFaq] = useState(-1);
  const card = useRef<HTMLElement>(null);
  const back = useRef(false); // the form comes back after a send: its [data-in] arrival already ran once, so it shows at once

  useEffect(() => {
    const el = root.current!;
    document.body.classList.remove("loading");
    window.__lenis?.start();
    const offReveal = reveal(el);
    const ctx = gsap.context(() => skyMotion(el), el);
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    return () => { offReveal(); ctx.revert(); };
  }, []);

  // the clock is read in the browser, so the server render never shows stale times; start on the first open day
  useEffect(() => {
    const t0 = Date.now();
    setNow(t0);
    let d = todayKey(t0);
    for (let i = 0; i < 10 && dayOf(d, t0) !== "open"; i++) d = nextDay(d);
    setDay(d); setMonth(monthKey(d));
    const t = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);

  // a chosen time that has gone inside the notice period is cleared
  useEffect(() => {
    if (!now || !day) return;
    if (time && !slotsOf(day, now).some((s) => s.t === time && s.state === "open")) setTime("");
  }, [now, day, time]);

  const set = (patch: Partial<Form>) => {
    setF((v) => ({ ...v, ...patch }));
    setErrors((e) => { const n = { ...e }; Object.keys(patch).forEach((k) => delete n[k as keyof Errors]); return n; });
  };
  const toCard = () => {
    const el = card.current; if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 90;
    const l = window.__lenis as unknown as { scrollTo?: (y: number, o: object) => void } | null | undefined;
    if (l?.scrollTo) l.scrollTo(y, { duration: 0.8 }); else window.scrollTo({ top: y, behavior: "smooth" });
  };
  const toError = () => requestAnimationFrame(() => document.querySelector(".tk-form .has-error, .tk-form .tk-err")?.scrollIntoView({ behavior: "smooth", block: "center" }));
  const pickDay = (d: string) => { setDay(d); setTime(""); setErrors({}); };
  const pickMonth = (mk: string) => {
    setMonth(mk);
    if (!now) return;
    const first = monthGrid(...(mk.split("-").map(Number) as [number, number])).flat().find((d) => d && dayOf(d, now) === "open");
    if (first) { setDay(first); setTime(""); }
  };

  const payload = () => ({ ...f, day, time, kind: "call" });
  const missing = (n: number) => {
    const { errors: e = {} } = validate(payload(), Date.now());
    return only(e, STEPS.slice(0, n).flatMap((s) => s.fields));
  };
  const go = (n: number) => {
    if (n > step) {
      const e = missing(n - 1);
      if (Object.keys(e).length) { setErrors(e); setStep(Math.min(...Object.keys(e).map(stepOf))); toError(); return; }
    }
    setErrors({}); setStep(n); toCard();
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    if (step < STEPS.length) { go(step + 1); return; }
    const check = validate(payload(), Date.now());
    if (!check.data) {
      setErrors(check.errors!);
      const at = Math.min(...Object.keys(check.errors!).map(stepOf));
      if (at < step) { setStep(at); toCard(); } else toError();
      return;
    }
    const data = check.data;
    setStatus("sending");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload()) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        setResult(data); setMeet(j.meet || ""); setStatus("sent");
        setF((v) => ({ ...EMPTY, method: v.method })); setTime(""); setStep(1); toCard();
        return;
      }
      if (r.status === 400 && j.errors) { setErrors(j.errors); setStep(Math.min(...Object.keys(j.errors).map(stepOf).filter(Boolean), 3)); setStatus("idle"); return; }
      setResult(data); setStatus("fallback");
    } catch {
      setResult(data); setStatus("fallback");
    }
  };

  const chosen = !!(day && time);
  const input = (k: "name" | "organisation" | "email" | "phone", props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input id={`tk-${k}`} name={k} value={f[k]} onChange={(e) => set({ [k]: e.target.value })} required
      aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `tk-${k}-err` : undefined} {...props} />
  );
  const timeErr = errors.time || errors.day;

  // the left pane: the call itself, the steps, and the time once it is chosen
  const info = (
    <aside className="tk-info">
      <span className="tk-dot" aria-hidden="true" />
      <p className="tk-k">Soconn</p>
      <h2 className="tk-meet">A call with the studio</h2>
      <p className="tk-desc">Tell us about the brand, the campaign, the website or the system. It comes straight to the people who will make it.</p>
      <ul className="tk-facts">
        <li><Icon d={I_CLOCK} />{CALL.minutes} min</li>
        <li><Icon d={f.method === "phone" ? I_PHONE : I_VIDEO} />{methodLabel(f.method)}</li>
        <li><Icon d={I_GLOBE} />{CALL.zone} <span className="tk-dim">· IST</span></li>
      </ul>
      <ol className="tk-steps" aria-label="Steps">
        {STEPS.map((s, i) => {
          const n = i + 1;
          return (
            <li key={s.id} className={n === step ? "is-on" : n < step ? "is-done" : ""}>
              <button type="button" onClick={() => go(n)} disabled={n === step} aria-current={n === step ? "step" : undefined}>
                <span>{n < step ? "✓" : n}</span>{s.label}
              </button>
            </li>
          );
        })}
      </ol>
      <div className={`tk-chosen${chosen ? " is-on" : ""}`} aria-live="polite">
        {timeErr ? <p className="tk-err">{timeErr}</p> : chosen ? (
          <>
            <p className="tk-k">Your call</p>
            <p className="tk-chosen-t">{dayLabel(day).replace(/ \d{4}$/, "")}</p>
            <p className="tk-chosen-s">{clock(time, h24)} – {clock(endOf(time), h24)} IST{step > 1 && <> · <button type="button" className="tk-again" onClick={() => go(1)}>Change</button></>}</p>
          </>
        ) : <p className="tk-dim">Pick a day, then a time.</p>}
      </div>
    </aside>
  );

  return (
    <div className="tk sc-page" ref={root}>
      <Header />
      <main id="main">
        <PageOpen title={<>Let’s <i>talk</i></>} label="Contact" lede={`Book ${CALL.minutes} minutes with the studio and bring the brief. We read it before we speak.`}
          scene={<><Meadow backdrop="contact" /><span className="sc-open-shade" /></>} />

        <section className="tk-intro" aria-labelledby="tk-st">
          <p className="sc-label tk-intro-k" data-in="">[Book a call]</p>
          <h2 id="tk-st" className="tk-st" data-in="">Bring the idea. We will bring the <i>plan</i>.</h2>
          <dl className="tk-direct" data-in="">
            <div><dt>New business</dt><dd><a href={CONTACT.mailto}>{CONTACT.email}</a></dd></div>
            <div><dt>Studio</dt><dd><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.address)}`} target="_blank" rel="noopener noreferrer">{CONTACT.address}</a></dd></div>
            <div><dt>Calls</dt><dd>Monday to Friday, {HOURS} IST</dd></div>
          </dl>
        </section>

        <section className="tk-body" id="book" aria-label="Book a call" ref={card}>
          {status === "sent" && result ? (
            <div className="tk-card tk-done" role="status">
              <span className="tk-dot" aria-hidden="true" />
              <p className="tk-done-h">Request sent, {result.name.split(" ")[0]}.</p>
              <p className="tk-done-when">{callLabel(result.day, result.time)}</p>
              <p className="tk-done-p">
                {meet ? <>It is in our calendar, and the invite with the <a href={meet} target="_blank" rel="noopener noreferrer">Google Meet link</a> is on its way to {result.email}
                  {result.method === "phone" ? `. We will call you on ${result.code} ${result.phone}` : ""}.</>
                  : <>We will confirm the time by email at {result.email}
                  {result.method === "meet" ? ", with the Google Meet link" : `, then call you on ${result.code} ${result.phone}`}.</>} Your brief is with us, so we will have read it before we speak.
              </p>
              <button type="button" className="tk-again" onClick={() => { back.current = true; setStatus("idle"); setResult(null); }}>Book another call</button>
            </div>
          ) : status === "fallback" && result ? (
            <div className="tk-card tk-done" role="status">
              <span className="tk-dot" aria-hidden="true" />
              <p className="tk-done-h">Almost there.</p>
              <p className="tk-done-p">We could not send it from this page just now, so it is written for you in Gmail. Open it and press send: it goes to {CONTACT.email}.</p>
              <div className="tk-done-row">
                <a className="sc-pill" href={gmailDraft(result)} target="_blank" rel="noopener noreferrer">Open in Gmail <i aria-hidden="true"><Arrow /></i></a>
                <button type="button" className="tk-again" onClick={() => { back.current = true; setStatus("idle"); }}>Back to the form</button>
              </div>
            </div>
          ) : (
            <form className={`tk-card tk-form${back.current ? " is-in" : ""}`} onSubmit={submit} noValidate data-in="">
              {/* only bots fill this in */}
              <label className="tk-trap" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set({ website: e.target.value })} /></label>
              {info}

              <div className={`tk-main tk-main-${step}`} key={step}>
                {step === 1 && (now && month ? (
                  <>
                    <Calendar month={month} setMonth={pickMonth} day={day} onPick={pickDay} now={now} />
                    {day ? <Times day={day} time={time} onPick={(t) => { setTime(t); setErrors({}); }} now={now} h24={h24} setH24={setH24} />
                      : <div className="tk-times"><p className="tk-note">Pick a day to see its times.</p></div>}
                  </>
                ) : <p className="tk-note">Loading the calendar…</p>)}

                {step === 2 && (
                  <div className="tk-who">
                    <div className="tk-pane-head"><p className="tk-pane-t">Your <b>brief</b></p><p className="tk-k">Step 2 of 3</p></div>
                    <div className="tk-row">
                      <p className="tk-label">What do you need?</p>
                      <div className="tk-chips" role="group" aria-label="Services">
                        {SERVICES.map((s) => {
                          const on = f.services.includes(s.id);
                          const pick = () => {
                            const budget = { ...f.budget };
                            if (on) delete budget[s.id];
                            set({ services: on ? f.services.filter((v) => v !== s.id) : [...f.services, s.id], budget });
                          };
                          return (
                            <button key={s.id} type="button" className={`tk-chip${on ? " is-on" : ""}`} data-world={s.world} aria-pressed={on} onClick={pick}>
                              {s.label}
                            </button>
                          );
                        })}
                      </div>
                      {errors.services && <p className="tk-err" role="alert">{errors.services}</p>}
                    </div>
                    <div className="tk-row">
                      <p className="tk-label">Budget</p>
                      {f.services.length === 0 ? <p className="tk-note tk-note-0">Pick what you need above, and its ranges show here.</p>
                        : f.services.map((id) => {
                          const sv = serviceOf(id)!;
                          return (
                            <div className="tk-budget" key={id}>
                              <p className="tk-budget-k">{sv.label} <span>· {sv.per}</span></p>
                              <div className="tk-chips" role="group" aria-label={`Budget for ${sv.label}`}>
                                {sv.budgets.map((b) => {
                                  const on = f.budget[id] === b.id;
                                  return (
                                    <button key={b.id} type="button" className={`tk-chip${on ? " is-on" : ""}`} data-world={sv.world} aria-pressed={on}
                                      onClick={() => set({ budget: { ...f.budget, [id]: b.id } })}>
                                      {b.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      {errors.budget && <p className="tk-err" role="alert">{errors.budget}</p>}
                    </div>
                    <Field id="tk-message" label="Tell us the idea" error={errors.message}>
                      <textarea id="tk-message" rows={4} value={f.message} onChange={(e) => set({ message: e.target.value })} aria-invalid={!!errors.message}
                        placeholder="Your business, what you need, and anything you already have" />
                    </Field>
                  </div>
                )}

                {step === 3 && (
                  <div className="tk-who">
                    <div className="tk-pane-head"><p className="tk-pane-t">Your <b>details</b></p><p className="tk-k">Step 3 of 3</p></div>
                    <div className="tk-row">
                      <p className="tk-label">Meet on</p>
                      <div className="tk-chips" role="group" aria-label="Call type">
                        {METHODS.map((m) => (
                          <button key={m.id} type="button" className={`tk-chip${f.method === m.id ? " is-on" : ""}`} aria-pressed={f.method === m.id} onClick={() => set({ method: m.id })}>
                            {m.label}
                          </button>
                        ))}
                      </div>
                      {errors.method && <p className="tk-err" role="alert">{errors.method}</p>}
                    </div>
                    <div className="tk-fields">
                      <Field id="tk-name" label="Your name" error={errors.name}>{input("name", { autoComplete: "name" })}</Field>
                      <Field id="tk-organisation" label="Business name" error={errors.organisation}>{input("organisation", { autoComplete: "organization" })}</Field>
                      <Field id="tk-email" label="Email" error={errors.email}>{input("email", { type: "email", autoComplete: "email", inputMode: "email" })}</Field>
                      <Field id="tk-phone" label="Phone" error={errors.phone}>
                        <div className="tk-phone">
                          <select aria-label="Country code" value={f.code} onChange={(e) => set({ code: e.target.value })}>
                            {PHONE_CODES.map((c) => <option key={c} value={c}>{c}</option>)}
                          </select>
                          {input("phone", { type: "tel", autoComplete: "tel-national", inputMode: "tel" })}
                        </div>
                      </Field>
                    </div>
                  </div>
                )}

                <div className="tk-foot">
                  {step > 1 ? <button type="button" className="tk-back" onClick={() => go(step - 1)}><span aria-hidden="true">←</span> Back</button> : <span />}
                  {step < STEPS.length
                    ? <button key={`next-${step}`} type="submit" className="sc-pill" disabled={step === 1 && !chosen}>Continue <i aria-hidden="true">→</i></button>
                    : <button key="confirm" type="submit" className="sc-pill" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Confirm call"} <i aria-hidden="true"><Arrow /></i></button>}
                </div>
              </div>
            </form>
          )}
          <p className="tk-fine">We only use your details to reply to you · Call times are India time ({CALL.zone})</p>
        </section>

        <section className="tk-faq" aria-labelledby="tk-faq-t">
          <div className="tk-faq-head">
            <p className="sc-label" data-in="">[Questions]</p>
            <h2 id="tk-faq-t" className="tk-faq-t" data-in="">Before you book</h2>
          </div>
          <ul className="tk-faq-list">
            {FAQ.map((it, i) => {
              const open = faq === i;
              return (
                <li key={i} data-open={open || undefined} data-in="">
                  <button type="button" id={`tk-q${i}`} aria-expanded={open} aria-controls={`tk-a${i}`} onClick={() => setFaq(open ? -1 : i)}>
                    <span>{it.q}</span><i aria-hidden="true" />
                  </button>
                  <div className="tk-faq-a" id={`tk-a${i}`} role="region" aria-labelledby={`tk-q${i}`}>
                    <div><p>{it.a}</p></div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
      <Footer talkHref="#book" />
    </div>
  );
}
