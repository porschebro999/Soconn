"use client";

/* The project enquiry form, shared by the full-screen contact panel and the /contact page.
   Name, phone and email are required; the pillar of interest and a message are optional.
   Submissions go to /api/contact; if email sending is not configured there, the visitor's own
   email app opens with the details filled in, so no enquiry is lost. */
import { forwardRef, useState } from "react";
import { CONTACT, PILLARS } from "@/lib/content";

type Field = "name" | "phone" | "email";
type Status = "idle" | "sending" | "sent" | "mailto" | "error";

const check: Record<Field, (v: string) => string> = {
  name: (v) => (v.trim().length < 2 ? "Please enter your name." : ""),
  phone: (v) => (v.replace(/\D/g, "").length < 10 ? "Please enter a phone number with at least 10 digits." : ""),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Please enter a valid email address."),
};
const INTERESTS = [...PILLARS.map((p) => p.title), "Not sure yet"];

const ContactForm = forwardRef<HTMLInputElement, { idPrefix?: string }>(function ContactForm({ idPrefix = "cp" }, firstRef) {
  const [vals, setVals] = useState<Record<Field, string>>({ name: "", phone: "", email: "" });
  const [interest, setInterest] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [when, setWhen] = useState(""); // the call the server booked with a Meet link, if any
  const [errs, setErrs] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const id = (k: string) => `${idPrefix}-${k}`;

  const set = (k: Field) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setVals((s) => ({ ...s, [k]: v }));
    if (errs[k]) setErrs((s) => ({ ...s, [k]: check[k](v) }));
  };
  const blur = (k: Field) => () => { if (vals[k]) setErrs((s) => ({ ...s, [k]: check[k](vals[k]) })); };
  const toggle = (t: string) => setInterest((a) => (a.includes(t) ? a.filter((x) => x !== t) : [...a, t]));

  const mailtoHref = () => {
    const body = `Name: ${vals.name}\nPhone: ${vals.phone}\nEmail: ${vals.email}\nInterested in: ${interest.join(", ") || "-"}\n\n${message}`;
    return `mailto:${CONTACT.email}?subject=${encodeURIComponent(`New project enquiry from ${vals.name}`)}&body=${encodeURIComponent(body)}`;
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next = { name: check.name(vals.name), phone: check.phone(vals.phone), email: check.email(vals.email) };
    setErrs(next);
    const bad = (Object.keys(next) as Field[]).find((k) => next[k]);
    if (bad) { e.currentTarget.querySelector<HTMLInputElement>(`#${id(bad)}`)?.focus(); return; }
    setStatus("sending");
    try {
      const r = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...vals, interest, message }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { setWhen(j.meet ? j.when : ""); setStatus("sent"); return; }
      if (j?.fallback) { window.location.href = mailtoHref(); setStatus("mailto"); return; }
      setStatus("error");
    } catch {
      setStatus("error");
    }
  };

  const reset = () => { setVals({ name: "", phone: "", email: "" }); setInterest([]); setMessage(""); setErrs({}); setStatus("idle"); };

  if (status === "sent" || status === "mailto") {
    return (
      <div className="cp-done" role="status">
        <p className="cp-done-h">{status === "sent" ? "Thank you. We’ll be in touch shortly." : "Your email app should now be open with your details."}</p>
        {status === "sent" && when && <p className="cp-done-s">We’ve booked a call for {when}. The invite with the Google Meet link is on its way to {vals.email}.</p>}
        {status === "mailto" && <p className="cp-done-s">If it didn’t open, write to <a href={mailtoHref()}>{CONTACT.email}</a>.</p>}
        <button type="button" className="b-sec cp-again" onClick={reset}>Send another</button>
      </div>
    );
  }

  return (
    <form className="cp-form" onSubmit={submit} noValidate>
      {([
        ["name", "Name", "text", "name", "Your full name"],
        ["phone", "Phone number", "tel", "tel", "+91 00000 00000"],
        ["email", "Email", "email", "email", "you@company.com"],
      ] as [Field, string, string, string, string][]).map(([k, label, type, ac, ph], i) => (
        <div className={`cp-f ${errs[k] ? "has-err" : ""}`} key={k}>
          <label htmlFor={id(k)}><span className="cp-n">0{i + 1}</span>{label}</label>
          <input
            ref={i === 0 ? firstRef : undefined}
            id={id(k)} name={k} type={type} autoComplete={ac} placeholder={ph}
            inputMode={k === "phone" ? "tel" : k === "email" ? "email" : undefined}
            value={vals[k]} onChange={set(k)} onBlur={blur(k)}
            required aria-invalid={!!errs[k]} aria-describedby={errs[k] ? `${id(k)}-e` : undefined}
          />
          <span className="cp-err" id={`${id(k)}-e`} aria-live="polite">{errs[k]}</span>
        </div>
      ))}

      <fieldset className="cp-f cp-interest">
        <legend><span className="cp-n">04</span>What can we help with? <span className="cp-opt">(optional)</span></legend>
        <div className="cp-chips">
          {INTERESTS.map((t) => (
            <button key={t} type="button" className="cp-chip" aria-pressed={interest.includes(t)} onClick={() => toggle(t)}>{t}</button>
          ))}
        </div>
      </fieldset>

      <div className="cp-f">
        <label htmlFor={id("msg")}><span className="cp-n">05</span>Tell us a little about the project <span className="cp-opt">(optional)</span></label>
        <textarea id={id("msg")} name="message" rows={2} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Your business, what you need and any timing" />
      </div>

      <div className="cp-actions">
        <button type="submit" className="b-pri cp-send" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send enquiry"} <span aria-hidden="true">→</span>
        </button>
        {status === "error" && (
          <p className="cp-fail" role="alert">
            Something went wrong. Please try again, or email <a href={mailtoHref()}>{CONTACT.email}</a>.
          </p>
        )}
      </div>
    </form>
  );
});

export default ContactForm;
