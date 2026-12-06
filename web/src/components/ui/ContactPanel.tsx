"use client";

/* Full-screen contact panel: name, phone and email, plus the studio's own contact details.
   Mounted once in the root layout. Anything can open it:
   - a "Contact Us" button (ContactPop) dispatches the "soconn:contact" event,
   - any element with [data-contact] opens it instead of following its link.
   The form itself is ContactForm, shared with the /contact page. */
import { useCallback, useEffect, useRef, useState } from "react";
import { CONTACT } from "@/lib/content";
import ContactForm from "./ContactForm";

const fmtPhone = (p: string) => p.replace(/(\d{5})(\d{5})/, "$1 $2");

export default function ContactPanel() {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const show = useCallback((from?: Element | null) => {
    opener.current = (from as HTMLElement) || (document.activeElement as HTMLElement);
    setOpen(true);
  }, []);
  const hide = useCallback(() => setOpen(false), []);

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
      const f = panel.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled])");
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

  return (
    <div className={`cp ${open ? "is-open" : ""}`} ref={panel} data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="cp-title" aria-hidden={!open} inert={!open}>
      <div className="cp-top">
        <span className="cp-k">[Contact]</span>
        <button type="button" className="cp-close" onClick={hide}>Close <span aria-hidden="true">×</span></button>
      </div>

      <div className="cp-grid">
        <div className="cp-main">
          <h2 id="cp-title" className="cp-title">Start a project</h2>

          <ContactForm ref={first} />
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
