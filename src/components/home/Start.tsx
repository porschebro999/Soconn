"use client";

/* (04) Start a project: the sky one last time, with a white card that is the enquiry form written as a sentence.
   The visitor fills in the blanks, picks what they need (the four pillars, in their world colours) and when,
   and it is sent like the contact panel's form: /api/contact, or their own email app when sending is not set up. */
import { useEffect, useRef, useState } from "react";
import { CONTACT, PILLARS } from "@/lib/content";
import { reveal } from "@/lib/motion";
import Arrow from "@/components/ui/Arrow";

const NEEDS = [
  { key: "tech", label: "a website or app" },
  { key: "ai", label: "AI" },
  { key: "automation", label: "automation" },
  { key: "growth", label: "growth" },
] as const;
const WHEN = ["in 8 weeks", "in 3 months", "when it’s right"];
type Field = "name" | "brand" | "email" | "phone";
const check: Record<Field, (v: string) => boolean> = {
  name: (v) => v.trim().length >= 2,
  brand: () => true,
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
  phone: (v) => v.replace(/\D/g, "").length >= 10,
};

export default function Start() {
  const ref = useRef<HTMLElement>(null);
  const [v, setV] = useState<Record<Field, string>>({ name: "", brand: "", email: "", phone: "" });
  const [needs, setNeeds] = useState<string[]>([]);
  const [when, setWhen] = useState(WHEN[1]);
  const [bad, setBad] = useState<Field[]>([]);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "mailto" | "error">("idle");
  const [booked, setBooked] = useState<{ when?: string; meet?: string }>({}); // the call the server put in the calendar

  useEffect(() => {
    const el = ref.current!;
    const stop = reveal(el);
    return stop;
  }, []);

  const interest = () => PILLARS.filter((p) => needs.includes(p.key)).map((p) => p.title);
  const message = () => `${v.brand ? `Brand: ${v.brand}\n` : ""}We need: ${interest().join(", ") || "not sure yet"}\nTimeline: ${when}`;
  const mailto = () =>
    `mailto:${CONTACT.email}?subject=${encodeURIComponent(`New project enquiry from ${v.name}`)}&body=${encodeURIComponent(
      `Name: ${v.name}\nPhone: ${v.phone}\nEmail: ${v.email}\n${message()}`)}`;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const wrong = (Object.keys(check) as Field[]).filter((k) => !check[k](v[k]));
    setBad(wrong);
    if (wrong.length) { e.currentTarget.querySelector<HTMLInputElement>(`#st-${wrong[0]}`)?.focus(); return; }
    setStatus("sending");
    try {
      const r = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: v.name, phone: v.phone, email: v.email, interest: interest(), message: message() }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { setBooked(j); setStatus("sent"); return; }
      if (j?.fallback) { window.location.href = mailto(); setStatus("mailto"); return; }
      setStatus("error");
    } catch { setStatus("error"); }
  };

  const blank = (k: Field, label: string, type = "text", auto?: string) => (
    <span className="sf-blank" data-bad={bad.includes(k) ? "" : undefined}>
      <input id={`st-${k}`} type={type} autoComplete={auto} placeholder={label} aria-label={label}
        size={Math.max(label.length, v[k].length) + 1} value={v[k]}
        onChange={(e) => { const x = e.target.value; setV((s) => ({ ...s, [k]: x })); if (bad.includes(k) && check[k](x)) setBad((b) => b.filter((y) => y !== k)); }} />
    </span>
  );

  return (
    <section ref={ref} id="start" className="hm sp" data-theme aria-labelledby="sp-title">
      {/* on the paper, as a letter: the sky above belongs to How we work, so this one reads as its own page */}
        <div className="sp-in">
          <div className="hm-head" data-in>
            <p className="sc-eyebrow"><b>(04)</b> Start a project</p>
            <p className="sc-label hm-head-r">Tell us in one line</p>
          </div>
          <h2 id="sp-title" className="sc-title sp-title" data-in>So, what are we <i>building?</i></h2>

          <div className="sp-card" data-in>
            {status === "sent" || status === "mailto" ? (
              <div className="sf-done" role="status">
                <p className="sc-h3">{status === "sent" ? "Thank you. It’s with the team." : "Your email app should now be open."}</p>
                <p className="sf-note">{status === "sent" ? (booked.when ? <>We’ve booked a call for {booked.when}. The invite{booked.meet ? <>, with the <a href={booked.meet} target="_blank" rel="noopener noreferrer">Google Meet link</a>,</> : ""} is on its way to {v.email}. Need another time? Reply to it.</> : "We’ll write back to " + v.email + ".") : <>If it didn’t open, write to <a href={mailto()}>{CONTACT.email}</a>.</>}</p>
              </div>
            ) : (
              <form className="sf" onSubmit={submit} noValidate>
                <p className="sf-line">
                  Hi Soconn, I’m {blank("name", "your name", "text", "name")} from {blank("brand", "your brand", "text", "organization")},
                  and we need{" "}
                  {NEEDS.map((n, i) => (
                    <span key={n.key}>
                      <button type="button" className="sf-chip" data-world={n.key} aria-pressed={needs.includes(n.key)}
                        onClick={() => setNeeds((a) => (a.includes(n.key) ? a.filter((x) => x !== n.key) : [...a, n.key]))}>
                        {n.label}
                      </button>
                      {i < NEEDS.length - 2 ? ", " : i === NEEDS.length - 2 ? " or " : ""}
                    </span>
                  ))}
                  {" "}
                  {WHEN.map((w, i) => (
                    <span key={w}>
                      <button type="button" className="sf-when" aria-pressed={when === w} onClick={() => setWhen(w)}>{w}</button>
                      {i < WHEN.length - 1 ? <span className="sf-slash"> / </span> : "."}
                    </span>
                  ))}
                  {" "}Reach me at {blank("email", "email", "email", "email")} or {blank("phone", "phone", "tel", "tel")}.
                </p>
                <div className="sf-foot">
                  <p className="sf-note" aria-live="polite">
                    {status === "error" ? <>Something went wrong. Please try again, or email <a href={mailto()}>{CONTACT.email}</a>.</>
                      : bad.length ? "Please fill in your name, a valid email and a 10-digit phone number."
                      : <>Or write to <a href={CONTACT.mailto}>{CONTACT.email}</a></>}
                  </p>
                  <button className="sc-pill" type="submit" data-world={needs[0] ?? "brand"} disabled={status === "sending"}>
                    {status === "sending" ? "Sending…" : "Send to Soconn"} <i aria-hidden="true"><Arrow /></i>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
    </section>
  );
}
