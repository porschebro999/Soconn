import { CONTACT, NAV, PROJECTS, SERVICES } from "@/lib/content";

/** base: "" on the homepage (in-page anchors), "/" on other pages so section links lead home.
    Layout: the hero's dusk sky returns as the closing band. The wordmark and description on the left,
    contact details on the right, then the site index as single-line rows, then the legal bar.
    Same text as before; only the arrangement changed. */
export default function Footer({ base = "", className = "" }: { base?: string; className?: string }) {
  const year = new Date().getFullYear();
  return (
    <footer id="contact" className={`footer ${className}`} aria-labelledby="ft-title">
      <div className="ft-sky" aria-hidden="true" />
      <div className="wrap ft-in">
        <div className="ft-top">
          <div className="ft-about">
            <p id="ft-title" className="ft-mark">
              <span className="brand-logo" aria-hidden="true" /><span className="brand-sr">Soconn Media</span>
            </p>
            <p className="ft-desc">
              A creative and digital growth agency in Mumbai. Strategy, branding, social media, websites and search, built
              under one roof.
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
              {[...NAV, { label: "Contact", href: "#contact" }].map((n) => (
                <li key={n.href}>
                  <a href={n.href.startsWith("#") ? base + n.href : n.href}>{n.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ft-row">
            <h3 className="ft-k">Services</h3>
            <ul>
              {SERVICES.map((s) => (
                <li key={s.key}><a href="/services">{s.title}</a></li>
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
