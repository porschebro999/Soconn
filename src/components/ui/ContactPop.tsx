"use client";

/* "Let's talk": goes to /contact (through the Marine Drive page transition, PageTransition.tsx). */
import Link from "next/link";

export default function ContactPop({ label = "Let’s talk", className = "" }: { label?: string; className?: string }) {
  return (
    <span className={`cpop ${className}`}>
      <Link className="cpop-btn" href="/contact">{label}</Link>
    </span>
  );
}
