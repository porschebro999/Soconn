"use client";

/* "Contact Us": opens a small box with the phone numbers (and the email). Closes on a second click,
   a click outside, or Escape. */
import { useEffect, useId, useRef, useState } from "react";
import { CONTACT } from "@/lib/content";

export default function ContactPop({ label = "Contact Us", className = "" }: { label?: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", away);
    window.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", away); window.removeEventListener("keydown", key); };
  }, [open]);
  return (
    <span className={`cpop ${open ? "is-open" : ""} ${className}`} ref={wrap}>
      <button type="button" className="cpop-btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        {label}
      </button>
      <span className="cpop-box" id={id} role="dialog" aria-label="Call us" hidden={!open}>
        <span className="cpop-k">[Call us on]</span>
        {CONTACT.phones.map((p) => (
          <a key={p} href={`tel:+91${p}`} className="cpop-n">{p.replace(/(\d{5})(\d{5})/, "$1 $2")}</a>
        ))}
        <a href={CONTACT.mailto} className="cpop-m">{CONTACT.email}</a>
      </span>
    </span>
  );
}
