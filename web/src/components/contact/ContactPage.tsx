"use client";

/* /contact, after theflohstudio's contact page, in Soconn's paper, ink, Instrument Serif and world colours.
   A big "Let's talk" whose letters rise, a short intro with the studio's direct details, then one card in three steps:
   1, Pick a time: a month calendar (any month, back or forward, any year) beside the chosen day's times (Monday to Friday, India time; see CALL in booking.ts).
   2, Your brief: what they need (Soconn's services, each chip in its pillar's colour), a budget range for each one
      chosen (ranges in SERVICES, booking.ts), and the idea.
   3, Your details: how to meet, and who we are meeting; contact details come last, once the reason is obvious.
   Confirming sends the request to the studio through /api/contact, and the studio confirms the time by email.
   Where sending is not set up, the same message opens ready to send in Gmail. */
import { useEffect, useRef, useState } from "react";
import { CONTACT } from "@/lib/content";
import {
  SERVICES, serviceOf, METHODS, CALL, PHONE_CODES, STEPS, stepOf, slotsOf, dayOf, monthGrid, monthKey, monthLabel, shiftMonth,
  todayKey, slotMs, timeLabel, endOf, dayLabel, callLabel, validate, gmailDraft, type Booking, type Errors,
} from "@/lib/booking";
import PageHeader from "@/components/PageHeader";
import Footer from "@/components/Footer";

type Form = Omit<Booking, "day" | "time"> & { website: string };
const EMPTY: Form = { name: "", email: "", organisation: "", code: "+91", phone: "", services: [], budget: {}, message: "", method: "meet", website: "" };
const nextDay = (key: string) => todayKey(Date.parse(`${key}T12:00:00+05:30`) + 86400000);
const only = (errors: Errors, keys: string[]) => Object.fromEntries(Object.entries(errors).filter(([k]) => keys.includes(k))) as Errors;
const fmtPhone = (p: string) => p.replace(/(\d{5})(\d{5})/, "$1 $2");
const TITLE = "Let’s talk";

function Arrow({ left }: { left?: boolean }) {
  return <span aria-hidden="true">{left ? "←" : "→"}</span>;
}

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
  return (
    <div className="tk-cal">
      <div className="tk-cal-head">
        <p className="tk-cal-month" aria-live="polite">{monthLabel(month)}</p>
        <div className="tk-cal-nav">
          <button type="button" aria-label="Previous month" onClick={() => setMonth(shiftMonth(month, -1))}><Arrow left /></button>
          <button type="button" aria-label="Next month" onClick={() => setMonth(shiftMonth(month, 1))}><Arrow /></button>
        </div>
      </div>
      <div className="tk-cal-grid" role="grid" aria-label={`Days in ${monthLabel(month)}`}>
        <div className="tk-cal-row" role="row">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((w) => <span key={w} className="tk-cal-wd" role="columnheader">{w}</span>)}</div>
        {monthGrid(y, m).map((week, wi) => (
          <div className="tk-cal-row" role="row" key={wi}>
            {week.map((d, i) => {
              if (!d) return <span key={i} className="tk-cal-cell" role="gridcell" />;
              const state = dayOf(d, now);
              const open = state === "open";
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

function Times({ day, time, onPick, now }: { day: string; time: string; onPick: (t: string) => void; now: number }) {
  const slots = slotsOf(day, now).filter((s) => s.state !== "past");
  const away = new Date(now).getTimezoneOffset() !== -330;
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, " ");
  const local = (t: string) => new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(slotMs(day, t));
  return (
    <div className="tk-times">
      <p className="tk-times-day">{dayLabel(day).replace(/ \d{4}$/, "")}</p>
      <p className="tk-times-zone">India time (IST){away ? ` · in brackets, yours (${zone})` : ""}</p>
      <div className="tk-slots" role="group" aria-label="Times">
        {slots.map(({ t }) => (
          <button key={t} type="button" className={`tk-slot${t === time ? " is-on" : ""}`} aria-pressed={t === time}
            aria-label={`${timeLabel(t)} to ${timeLabel(endOf(t))}`} onClick={() => onPick(t)}>
            <span>{timeLabel(t)}</span>
            {away && <em>({local(t)})</em>}
          </button>
        ))}
      </div>
      {day === todayKey(now) && <p className="tk-note">Calls need two hours’ notice, so earlier times today are not shown.</p>}
    </div>
  );
}

function When({ day, time, onChange }: { day: string; time: string; onChange: () => void }) {
  return (
    <div className="tk-when">
      <p><b>{dayLabel(day).replace(/ \d{4}$/, "")}</b><span>{timeLabel(time)} – {timeLabel(endOf(time))} IST · {CALL.minutes} min</span></p>
      <button type="button" className="tk-again" onClick={onChange}>Change</button>
    </div>
  );
}

export default function ContactPage() {
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(1);
  const [f, setF] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "fallback">("idle");
  const [result, setResult] = useState<Booking | null>(null);
  const [now, setNow] = useState<number | null>(null);
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const card = useRef<HTMLElement>(null);

  useEffect(() => {
    document.body.classList.remove("loading");
    window.__lenis?.start();
    // the title rises once the page is on screen: straight away, or as the page transition opens
    const go = () => setReady(true);
    if (document.querySelector(".pt[data-state]")) {
      window.addEventListener("soconn:revealed", go, { once: true });
      const t = window.setTimeout(go, 2500);
      return () => { window.removeEventListener("soconn:revealed", go); clearTimeout(t); };
    }
    requestAnimationFrame(() => requestAnimationFrame(go));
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
        setResult(data); setStatus("sent");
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
  const summary = errors.time || errors.day ? <span className="tk-err">{errors.time || errors.day}</span>
    : chosen ? `${dayLabel(day, true)} · ${timeLabel(time)} IST · ${CALL.minutes} min` : "Pick a day, then a time";
  const input = (k: "name" | "organisation" | "email" | "phone", props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input id={`tk-${k}`} name={k} value={f[k]} onChange={(e) => set({ [k]: e.target.value })} required
      aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `tk-${k}-err` : undefined} {...props} />
  );

  return (
    <div className="svp tk">
      <PageHeader />
      <main id="main">
        <section className={`tk-head${ready ? " is-ready" : ""}`} aria-labelledby="tk-title">
          <h1 id="tk-title" className="tk-title" aria-label={TITLE}>
            <span className="tk-mask" aria-hidden="true">
              {[...TITLE].map((ch, i) => <span key={i} style={{ "--i": i } as React.CSSProperties}>{ch === " " ? " " : ch}</span>)}
            </span>
          </h1>
          <div className="tk-intro">
            <p>Book {CALL.minutes} minutes with us and tell us about the brand, the campaign, the website or the system. It comes straight to the studio.</p>
            <dl className="tk-direct">
              <div><dt>Email</dt><dd><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></dd></div>
              <div><dt>Call</dt><dd>{CONTACT.phones.map((p, i) => <span key={p}>{i > 0 && " · "}<a href={`tel:+91${p}`}>+91 {fmtPhone(p)}</a></span>)}</dd></div>
              <div><dt>Studio</dt><dd><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.address)}`} target="_blank" rel="noopener noreferrer">{CONTACT.address}</a></dd></div>
              <div><dt>Calls</dt><dd>Mon to Fri, {timeLabel(CALL.slots[0])} to {timeLabel(endOf(CALL.slots[CALL.slots.length - 1]))} IST</dd></div>
            </dl>
          </div>
        </section>

        <section className="tk-body" aria-label="Book a call" ref={card}>
          {status === "sent" && result ? (
            <div className="tk-card tk-done" role="status">
              <p className="tk-done-h">Request sent, {result.name.split(" ")[0]}.</p>
              <p className="tk-done-when">{callLabel(result.day, result.time)}</p>
              <p className="tk-done-p">
                We will confirm the time by email at {result.email}
                {result.method === "meet" ? ", with the Google Meet link" : `, then call you on ${result.code} ${result.phone}`}. Your brief is with us, so we will have read it before we speak.
              </p>
              <button type="button" className="tk-again" onClick={() => { setStatus("idle"); setResult(null); }}>Book another call</button>
            </div>
          ) : status === "fallback" && result ? (
            <div className="tk-card tk-done" role="status">
              <p className="tk-done-h">Almost there.</p>
              <p className="tk-done-p">We could not send it from this page just now, so it is written for you in Gmail. Open it and press send: it goes to {CONTACT.email}.</p>
              <div className="tk-done-row">
                <a className="sc-pill" href={gmailDraft(result)} target="_blank" rel="noopener noreferrer">Open in Gmail <i aria-hidden="true">↗</i></a>
                <button type="button" className="tk-again" onClick={() => setStatus("idle")}>Back to the form</button>
              </div>
            </div>
          ) : (
            <form className="tk-card tk-form" onSubmit={submit} noValidate>
              {/* only bots fill this in */}
              <label className="tk-trap" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set({ website: e.target.value })} /></label>

              <ol className="tk-steps" aria-label="Steps">
                {STEPS.map((s, i) => {
                  const n = i + 1;
                  return (
                    <li key={s.id} className={n === step ? "is-on" : n < step ? "is-done" : ""}>
                      <button type="button" onClick={() => go(n)} disabled={n === step} aria-current={n === step ? "step" : undefined}><span>{n}</span>{s.label}</button>
                    </li>
                  );
                })}
              </ol>

              {step === 1 && (
                <div className="tk-pick">
                  {now && month ? (
                    <>
                      <Calendar month={month} setMonth={pickMonth} day={day} onPick={pickDay} now={now} />
                      {day && <Times day={day} time={time} onPick={(t) => { setTime(t); setErrors({}); }} now={now} />}
                    </>
                  ) : <p className="tk-note">Loading the calendar…</p>}
                </div>
              )}

              {step === 2 && (
                <div className="tk-who">
                  <When day={day} time={time} onChange={() => go(1)} />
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
                  <When day={day} time={time} onChange={() => go(1)} />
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
                <p className="tk-summary" aria-live="polite">{summary}</p>
                {step < STEPS.length
                  ? <button key={`next-${step}`} type="submit" className="sc-pill">Continue <i aria-hidden="true">→</i></button>
                  : <button key="confirm" type="submit" className="sc-pill" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Confirm call"} <i aria-hidden="true">↗</i></button>}
              </div>
            </form>
          )}
          <p className="tk-fine">We only use your details to reply to you. Call times are India time ({CALL.zone}).</p>
        </section>
      </main>
      <div className="svp-venn pl-foot">
        <Footer base="/" className="svp-footer" />
      </div>
    </div>
  );
}
