"use client";

/* Full-screen contact panel: name, phone and email, plus the studio's own contact details.
   Mounted once in the root layout. Anything can open it:
   - a "Contact Us" button (ContactPop) dispatches the "soconn:contact" event,
   - any element with [data-contact] opens it instead of following its link.
   Submissions go to /api/contact; if email sending is not configured there, the visitor's
   own email app opens with the details filled in, so no enquiry is lost. */
import { useCallback, useEffect, useRef, useState } from "react";
import { CONTACT } from "@/lib/content";

type Field = "name" | "phone" | "email";
type Status = "idle" | "sending" | "sent" | "mailto" | "error";

const check: Record<Field, (v: string) => string> = {
  name: (v) => (v.trim().length < 2 ? "Please enter your name." : ""),
  phone: (v) => (v.replace(/\D/g, "").length < 10 ? "Please enter a phone number with at least 10 digits." : ""),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Please enter a valid email address."),
};
const fmtPhone = (p: string) => p.replace(/(\d{5})(\d{5})/, "$1 $2");

export default function ContactPanel() {
  const [open, setOpen] = useState(false);
  const [vals, setVals] = useState<Record<Field, string>>({ name: "", phone: "", email: "" });
  const [errs, setErrs] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const panel = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const show = useCallback((from?: Element | null) => {
    opener.current = (from as HTMLElement) || (document.activeElement as HTMLElement);
    setOpen(true);
  }, []);
  const hide = useCallback(() => { setOpen(false); setErrs({}); }, []);

  // open from the event or from any [data-contact] element
  useEffect(() => {
    const onEvt = (e: Event) => show((e as CustomEvent).detail?.from);
    const onClick = (e: MouseEvent) => {
      const t = (e.target as Element)?.closest?.("[data-contact]");
      if (!t) return;
      e.preventDefault();
      e.stopPropagation();
      show(t);
    };
    window.addEventListener("soconn:contact", onEvt);
    document.addEventListener("click", onClick, true);
    return () => { window.removeEventListener("soconn:contact", onEvt); document.removeEventListener("click", onClick, true); };
  }, [show]);

  // while open: lock scroll, trap focus, Escape closes, focus returns to the opener
  useEffect(() => {
    if (!open) return;
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    lenis?.stop();
    document.body.classList.add("contact-open");
    const t = setTimeout(() => first.current?.focus(), 350);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); hide(); return; }
      if (e.key !== "Tab" || !panel.current) return;
      const f = panel.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled]),input:not([disabled])");
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    window.addEventListener("keydown", key);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", key);
      document.body.classList.remove("contact-open");
      lenis?.start();
      opener.current?.focus?.();
    };
  }, [open, hide]);

  const set = (k: Field) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setVals((s) => ({ ...s, [k]: v }));
    if (errs[k]) setErrs((s) => ({ ...s, [k]: check[k](v) }));
  };
  const blur = (k: Field) => () => { if (vals[k]) setErrs((s) => ({ ...s, [k]: check[k](vals[k]) })); };

  const mailtoHref = () => {
    const body = `Name: ${vals.name}\nPhone: ${vals.phone}\nEmail: ${vals.email}\n`;
    return `mailto:${CONTACT.email}?subject=${encodeURIComponent(`New project enquiry from ${vals.name}`)}&body=${encodeURIComponent(body)}`;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next = { name: check.name(vals.name), phone: check.phone(vals.phone), email: check.email(vals.email) };
    setErrs(next);
    const bad = (Object.keys(next) as Field[]).find((k) => next[k]);
    if (bad) { panel.current?.querySelector<HTMLInputElement>(`#cp-${bad}`)?.focus(); return; }
    setStatus("sending");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(vals) });
      if (r.ok) { setStatus("sent"); return; }
      const j = await r.json().catch(() => ({}));
      if (j?.fallback) { window.location.href = mailtoHref(); setStatus("mailto"); return; }
      setStatus("error");
    } catch {
      setStatus("error");
    }
  };

  const reset = () => { setVals({ name: "", phone: "", email: "" }); setErrs({}); setStatus("idle"); };
  const done = status === "sent" || status === "mailto";

  return (
    <div className={`cp ${open ? "is-open" : ""}`} ref={panel} role="dialog" aria-modal="true" aria-labelledby="cp-title" aria-hidden={!open} inert={!open}>
      <div className="cp-top">
        <span className="cp-k">[Contact]</span>
        <button type="button" className="cp-close" onClick={hide}>Close <span aria-hidden="true">×</span></button>
      </div>

      <div className="cp-grid">
        <div className="cp-main">
          <h2 id="cp-title" className="cp-title">Start a project</h2>

          {done ? (
            <div className="cp-done" role="status">
              <p className="cp-done-h">{status === "sent" ? "Thank you. We’ll be in touch shortly." : "Your email app should now be open with your details."}</p>
              {status === "mailto" && (
                <p className="cp-done-s">If it didn’t open, write to <a href={mailtoHref()}>{CONTACT.email}</a>.</p>
              )}
              <button type="button" className="b-sec cp-again" onClick={reset}>Send another</button>
            </div>
          ) : (
            <form className="cp-form" onSubmit={submit} noValidate>
              {([
                ["name", "Name", "text", "name", "Your full name"],
                ["phone", "Phone number", "tel", "tel", "+91 00000 00000"],
                ["email", "Email", "email", "email", "you@company.com"],
              ] as [Field, string, string, string, string][]).map(([k, label, type, ac, ph], i) => (
                <div className={`cp-f ${errs[k] ? "has-err" : ""}`} key={k}>
                  <label htmlFor={`cp-${k}`}><span className="cp-n">0{i + 1}</span>{label}</label>
                  <input
                    ref={i === 0 ? first : undefined}
                    id={`cp-${k}`} name={k} type={type} autoComplete={ac} placeholder={ph}
                    inputMode={k === "phone" ? "tel" : k === "email" ? "email" : undefined}
                    value={vals[k]} onChange={set(k)} onBlur={blur(k)}
                    required aria-invalid={!!errs[k]} aria-describedby={errs[k] ? `cp-${k}-e` : undefined}
                  />
                  <span className="cp-err" id={`cp-${k}-e`} aria-live="polite">{errs[k]}</span>
                </div>
              ))}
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
          )}
        </div>

        <aside className="cp-side" aria-label="Contact details">
          <div className="cp-blk">
            <span className="cp-k">[Email]</span>
            <a className="cp-big" href={CONTACT.mailto}>{CONTACT.email}</a>
          </div>
          <div className="cp-blk">
            <span className="cp-k">[Call]</span>
            {CONTACT.phones.map((p) => (
              <a key={p} className="cp-big" href={`tel:+91${p}`}>+91 {fmtPhone(p)}</a>
            ))}
          </div>
          <div className="cp-blk">
            <span className="cp-k">[Studio]</span>
            <a className="cp-big" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.address)}`} target="_blank" rel="noopener noreferrer">
              {CONTACT.address}
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
