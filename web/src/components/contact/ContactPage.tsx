"use client";

/* /contact — the contact panel's form and details as a page, for direct links and search.
   Same ContactForm and the same dark layout (.cp-grid) as the panel, so both feel like one place. */
import { useEffect } from "react";
import { CONTACT } from "@/lib/content";
import ContactForm from "@/components/ui/ContactForm";
import PageHeader from "@/components/PageHeader";
import Footer from "@/components/Footer";

const fmtPhone = (p: string) => p.replace(/(\d{5})(\d{5})/, "$1 $2");

export default function ContactPage() {
  useEffect(() => {
    document.body.classList.remove("loading");
    window.__lenis?.start();
  }, []);

  return (
    <div className="svp ct">
      <PageHeader />
      <main className="cp-inline" aria-labelledby="ct-t">
        <p className="cp-k">[Contact]</p>
        <div className="cp-grid">
          <div className="cp-main">
            <h1 id="ct-t" className="cp-title">Let’s talk</h1>
            <p className="ct-lede">Tell us about the business and what you need, or call or email us directly.</p>
            <ContactForm idPrefix="ct" />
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
      </main>
      <div className="svp-venn pl-foot">
        <Footer base="/" className="svp-footer" />
      </div>
    </div>
  );
}
