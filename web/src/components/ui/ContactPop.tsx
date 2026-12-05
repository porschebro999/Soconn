"use client";

/* "Contact Us": opens the full-screen contact panel (ContactPanel, mounted in the root layout). */
export default function ContactPop({ label = "Contact Us", className = "" }: { label?: string; className?: string }) {
  return (
    <span className={`cpop ${className}`}>
      <button
        type="button"
        className="cpop-btn"
        aria-haspopup="dialog"
        onClick={(e) => window.dispatchEvent(new CustomEvent("soconn:contact", { detail: { from: e.currentTarget } }))}
      >
        {label}
      </button>
    </span>
  );
}
