"use client";

/* The thin header for inner pages (services, pillars, about, contact): logo, shared nav, mode switch,
   "Let's Talk" and the shared Menu. Styled by .svp-head in services.css. */
import Link from "next/link";
import { CTA_LABEL } from "@/lib/content";
import ThemeToggle from "@/components/ui/ThemeToggle";
import ContactPop from "@/components/ui/ContactPop";
import SiteMenu from "@/components/SiteMenu";
import NavLinks from "@/components/NavLinks";

export default function PageHeader() {
  return (
    <header className="svp-head">
      <Link href="/" className="svp-logo" aria-label="Soconn Media, home">
        <span className="brand-logo" aria-hidden="true" />
      </Link>
      <nav aria-label="Main">
        <NavLinks />
      </nav>
      <div className="svp-r">
        <ThemeToggle />
        <ContactPop className="svp-contact" label={CTA_LABEL} />
        <SiteMenu className="svp-menu" />
      </div>
    </header>
  );
}
