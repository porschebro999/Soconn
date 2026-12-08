import Link from "next/link";
import { CONTACT, NAV, PROJECTS, PILLARS, POSITIONING, CTA_LABEL } from "@/lib/content";

/** base: "" on the homepage (in-page anchors), "/" on other pages so section links lead home.
    Layout: the hero's dusk sky returns as the closing band. The wordmark and description on the left,
    contact details on the right, then the site index as single-line rows, then the legal bar.
    Same text as before; only the arrangement changed. `band`: the header drops a band in the footer's colour
    over it (the home page's ink footer). */
export default function Footer({ base = "", className = "", band = false }: { base?: string; className?: string; band?: boolean }) {
  const year = new Date().getFullYear();
  return (
    <footer id="contact" className={`footer ${className}`} aria-labelledby="ft-title" data-theme={band ? "" : undefined}>
      <div className="ft-sky" aria-hidden="true" />
      <div className="wrap ft-in">
        <div className="ft-top">
          <div className="ft-about">
            <p id="ft-title" className="ft-mark">
              <span className="brand-logo" aria-hidden="true" /><span className="brand-sr">Soconn Media</span>
            </p>
            <p className="ft-desc">
              {POSITIONING.short}
            </p>
          </div>

          <div className="ft-reach">
            <h3 className="ft-k">Contact</h3>
            <ul>
              <li className="ft-big-link"><a href={CONTACT.mailto}>{CONTACT.email}</a></li>
              {CONTACT.phones.map((ph) => (
                <li key={ph} className="ft-big-link"><a href={`tel:+91${ph}`}>{ph}</a></li>
              ))}
              <li>{CONTACT.address}</li>
              {/* social links show once their URLs are set in CONTACT */}
              {CONTACT.instagram && (
                <li><a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>
              )}
              {CONTACT.linkedin && (
                <li><a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
              )}
            </ul>
          </div>
        </div>

        <div className="ft-index">
          <nav aria-label="Footer: sections" className="ft-row">
            <h3 className="ft-k">Navigate</h3>
            <ul>
              <li><Link href="/">Home</Link></li>
              {NAV.map((n) => (
                <li key={n.href}><Link href={n.href}>{n.label}</Link></li>
              ))}
              <li><a href={base + "#contact"} data-contact>{CTA_LABEL}</a></li>
            </ul>
          </nav>
          <div className="ft-row">
            <h3 className="ft-k">What we do</h3>
            <ul>
              <li><Link href="/services">Strategy</Link></li>
              {PILLARS.map((p) => (
                <li key={p.key}><Link href="/services">{p.title}</Link></li>
              ))}
            </ul>
          </div>
          <div className="ft-row">
            <h3 className="ft-k">Portfolio</h3>
            <ul>
              {PROJECTS.filter((p) => p.device !== "private").map((p) => (
                <li key={p.id}>
                  <a href={p.url} target="_blank" rel="noopener noreferrer">
                    {p.name}
                    {p.status !== "Delivered" && <small> · in dev</small>}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="ft-bottom">
          <span>© {year} Soconn Media. All rights reserved.</span>
          <span>Mumbai, India</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
