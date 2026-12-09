"use client";

/* The thin header for inner pages (services, pillars, about, contact): the logo alone at the left; the shared nav,
   "Let's Talk" and the shared Menu at the right. Styled by .svp-head in services.css. */
import Link from "next/link";
import { CTA_LABEL } from "@/lib/content";
import ContactPop from "@/components/ui/ContactPop";
import SiteMenu from "@/components/SiteMenu";
import NavLinks from "@/components/NavLinks";

export default function PageHeader() {
  return (
    <header className="svp-head">
      <Link href="/" className="svp-logo" aria-label="Soconn Media, home">
        <span className="brand-logo" aria-hidden="true" />
      </Link>
      <div className="svp-r">
        <nav aria-label="Main">
          <NavLinks />
        </nav>
        <ContactPop className="svp-contact" label={CTA_LABEL} />
        <SiteMenu className="svp-menu" />
      </div>
    </header>
  );
}
