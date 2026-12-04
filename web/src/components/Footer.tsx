import { CONTACT, NAV, PROJECTS, SERVICES } from "@/lib/content";

/** base: "" on the homepage (in-page anchors), "/" on other pages so section links lead home */
export default function Footer({ base = "", className = "" }: { base?: string; className?: string }) {
  const year = new Date().getFullYear();
  return (
    <footer id="contact" className={`footer ${className}`} data-theme="light" aria-labelledby="ft-title">
      <div className="wrap">
        <div className="ft-grid">
          <div className="ft-about">
            <p id="ft-title" className="ft-mark">
              SoConn Media<span>.</span>
            </p>
            <p>
              A creative and digital growth agency in Mumbai. Strategy, branding, social media, websites and search, built
              under one roof.
            </p>
          </div>

          <nav aria-label="Footer: sections" className="ft-col">
            <h3>Navigate</h3>
            <ul>
              {[...NAV, { label: "Contact", href: "#contact" }].map((n) => (
                <li key={n.href}>
                  <a href={n.href.startsWith("#") ? base + n.href : n.href}>{n.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ft-col">
            <h3>Services</h3>
            <ul>
              {SERVICES.map((s) => (
                <li key={s.key}>
                  <a href="/services">{s.title}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="ft-col">
            <h3>Portfolio</h3>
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

          <div className="ft-col">
            <h3>Contact</h3>
            <ul>
              <li>
                <a href={CONTACT.mailto}>{CONTACT.email}</a>
              </li>
              {CONTACT.phones.map((ph) => (
                <li key={ph}><a href={`tel:+91${ph}`}>{ph}</a></li>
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

        <div className="ft-big" aria-hidden="true">
          SOCONN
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
