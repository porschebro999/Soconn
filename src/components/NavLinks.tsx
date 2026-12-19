"use client";

/* The primary links, from NAV in content.ts, so every page's header lists the same places in the same order.
   The current page is marked with aria-current (styled with the blue underline in ui.css). */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "@/lib/content";

export default function NavLinks() {
  const path = usePathname();
  return (
    <>
      {NAV.map((n) => (
        <Link key={n.href} href={n.href} aria-current={path === n.href || path.startsWith(n.href + "/") ? "page" : undefined}>
          {n.label}
        </Link>
      ))}
    </>
  );
}
