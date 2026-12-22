"use client";

/* /privacy, on the shared page skeleton (DESIGN-RULES.md):
   1. opening: the painted sky card (PageOpen without a place keeps the sky), "Privacy Policy" huge at left
   2. the statement beside the policy facts (effective date, contact email, studio)
   3. sticky mono index beside numbered sections covering what Soconn actually collects, uses and shares,
      including an explicit Google API Services Limited Use disclosure for Calendar, Meet and Gmail.
   4. the shared footer. */
import { useEffect, useRef } from "react";
import Link from "next/link";
import { CONTACT } from "@/lib/content";
import { gsap } from "@/lib/gsap";
import { reveal, skyMotion } from "@/lib/motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PageOpen from "@/components/layout/PageOpen";
import Arrow from "@/components/ui/Arrow";

const UPDATED = "20 December 2026";
const SITE = "soconn.in";

const INDEX = [
  { id: "overview", n: "01", label: "Overview" },
  { id: "collect", n: "02", label: "What we collect" },
  { id: "use", n: "03", label: "How we use it" },
  { id: "google", n: "04", label: "Google Calendar & Gmail" },
  { id: "storage", n: "05", label: "Cookies & local storage" },
  { id: "sharing", n: "06", label: "Service providers" },
  { id: "retention", n: "07", label: "Retention & security" },
  { id: "rights", n: "08", label: "Your rights" },
  { id: "questions", n: "09", label: "Contact us" },
];

export default function PrivacyPage() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    document.body.classList.remove("loading");
    window.__lenis?.start();
    const offReveal = reveal(el);
    const ctx = gsap.context(() => skyMotion(el), el);
    return () => { offReveal(); ctx.revert(); };
  }, []);

  const scrollTo = (id: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const l = window.__lenis as unknown as { scrollTo?: (y: number | HTMLElement, o: object) => void } | null | undefined;
    if (l?.scrollTo) l.scrollTo(target, { offset: -96, duration: 0.9 });
    else target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="pv sc-page" ref={root}>
      <Header />
      <main id="main">
        <PageOpen
          label="Legal"
          title={<>Privacy <i>policy</i></>}
          lede="How Soconn Media handles the details you share when you visit soconn.in, send an enquiry, or book a call."
          place="Mumbai, India"
          coords="19.08° N · 72.91° E"
        />

        <section className="pv-intro" aria-labelledby="pv-st">
          <p className="sc-label pv-intro-k" data-in="">[Plainly stated]</p>
          <h2 id="pv-st" className="pv-st" data-in="">We only collect what we need to <i>reply</i>.</h2>
          <dl className="pv-meta" data-in="">
            <div><dt>Last updated</dt><dd>{UPDATED}</dd></div>
            <div><dt>Website</dt><dd>{SITE}</dd></div>
            <div><dt>Contact</dt><dd><a href={CONTACT.mailto}>{CONTACT.email}</a></dd></div>
            <div><dt>Studio</dt><dd>{CONTACT.address}</dd></div>
          </dl>
        </section>

        <section className="pv-body" aria-label="Privacy policy details">
          <nav className="pv-toc" aria-label="On this page" data-in="">
            <p className="pv-k">[Contents]</p>
            <ol>
              {INDEX.map((it) => (
                <li key={it.id}>
                  <a href={`#${it.id}`} onClick={scrollTo(it.id)}>
                    <span>{it.n}</span>{it.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <article className="pv-doc">
            <section id="overview" className="pv-sec" data-in="">
              <div className="pv-sec-head">
                <span className="pv-n">01</span>
                <h3 className="pv-h">Overview</h3>
              </div>
              <div className="pv-prose">
                <p>
                  This Privacy Policy explains how <strong>Soconn Media</strong> (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) collects, uses, and protects personal information when you visit <strong>{SITE}</strong>, send a project enquiry, or book a discovery call with our studio.
                </p>
                <p>
                  We believe in keeping data handling simple and transparent. We do not sell your personal information, run advertising trackers, or ask you to create an account to browse our website.
                </p>
              </div>
            </section>

            <section id="collect" className="pv-sec" data-in="">
              <div className="pv-sec-head">
                <span className="pv-n">02</span>
                <h3 className="pv-h">What we collect</h3>
              </div>
              <div className="pv-prose">
                <p>We only collect personal information that you choose to submit through our enquiry forms or call-booking flow:</p>
                <ul>
                  <li><strong>Contact details:</strong> your name, email address, phone number (including country code), and business or organisation name when provided.</li>
                  <li><strong>Project brief:</strong> the services or pillars you are interested in, approximate budget ranges, preferred timeline, and any message or links you share.</li>
                  <li><strong>Call details:</strong> your chosen call date and time (India Standard Time) and preferred meeting method (Google Meet or phone call).</li>
                  <li><strong>Basic technical logs:</strong> standard server and security request logs handled by our hosting provider (such as IP address, browser type, and timestamp) to keep the site reliable and protect against abuse.</li>
                </ul>
              </div>
            </section>

            <section id="use" className="pv-sec" data-in="">
              <div className="pv-sec-head">
                <span className="pv-n">03</span>
                <h3 className="pv-h">How we use your information</h3>
              </div>
              <div className="pv-prose">
                <p>We use the information you send solely to:</p>
                <ul>
                  <li>Read your brief and reply to your enquiry.</li>
                  <li>Schedule, confirm, reschedule, or conduct the discovery call you requested.</li>
                  <li>Send calendar invites (including a Google Meet link when applicable) and confirmation emails.</li>
                  <li>Prepare proposals and deliver work if you decide to partner with us.</li>
                  <li>Prevent spam and keep our website and contact endpoint secure.</li>
                </ul>
                <p>We do not use your enquiry details for unsolicited marketing newsletters or share them with third-party advertisers.</p>
              </div>
            </section>

            <section id="google" className="pv-sec" data-in="">
              <div className="pv-sec-head">
                <span className="pv-n">04</span>
                <h3 className="pv-h">Google Calendar &amp; <i>Gmail</i></h3>
              </div>
              <div className="pv-prose">
                <p>
                  To schedule calls and send confirmations automatically, our backend connects exclusively to our own studio Google account (<strong>{CONTACT.email}</strong>) using Google&rsquo;s official APIs:
                </p>
                <ul>
                  <li><strong>Google Calendar API:</strong> creates a 30-minute calendar event on the studio&rsquo;s calendar with a Google Meet link and adds your email address as an invitee so Google sends you the calendar invitation.</li>
                  <li><strong>Gmail API:</strong> sends your submitted enquiry details to our studio inbox and sends you a confirmation email with your call time and meeting details.</li>
                </ul>
                <p>
                  We do <strong>not</strong> ask visitors to sign in with Google, and we never request access to your personal Google account, Gmail inbox, contacts, or calendar. Our server integration only requests the minimal scopes needed for our studio account: <code>calendar.events</code> and <code>gmail.send</code>.
                </p>
                <div className="pv-note">
                  <p className="pv-k">[Google API Limited Use]</p>
                  <p>
                    Soconn Media&rsquo;s use and transfer of information received from Google APIs to any other app adheres to the{" "}
                    <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer">
                      Google API Services User Data Policy
                    </a>
                    , including the Limited Use requirements.
                  </p>
                </div>
              </div>
            </section>

            <section id="storage" className="pv-sec" data-in="">
              <div className="pv-sec-head">
                <span className="pv-n">05</span>
                <h3 className="pv-h">Cookies &amp; local storage</h3>
              </div>
              <div className="pv-prose">
                <p>
                  We do not set advertising cookies or run third-party behavioral analytics trackers on {SITE}.
                </p>
                <p>
                  The site uses a small amount of browser <strong>localStorage</strong> strictly for interface preferences and experience features that stay on your own device:
                </p>
                <ul>
                  <li>Your display theme preference.</li>
                  <li>Sound preference and personal best score in the interactive game on <Link href="/play">/play</Link>.</li>
                </ul>
                <p>You can clear this anytime through your browser settings without affecting core browsing.</p>
              </div>
            </section>

            <section id="sharing" className="pv-sec" data-in="">
              <div className="pv-sec-head">
                <span className="pv-n">06</span>
                <h3 className="pv-h">Service providers</h3>
              </div>
              <div className="pv-prose">
                <p>We do not sell, rent, or trade personal data. We rely on a small number of trusted infrastructure providers strictly to operate this site and communicate with you:</p>
                <ul>
                  <li><strong>Cloudflare:</strong> website hosting, DNS, TLS encryption, and network security.</li>
                  <li><strong>Google (Calendar, Meet &amp; Gmail):</strong> scheduling discovery calls and delivering booking invitations and confirmation emails.</li>
                  <li><strong>Resend (fallback only):</strong> transactional email delivery to our studio inbox only when our primary Gmail integration is unavailable.</li>
                </ul>
                <p>We may also disclose information if required by applicable law, court order, or valid legal process.</p>
              </div>
            </section>

            <section id="retention" className="pv-sec" data-in="">
              <div className="pv-sec-head">
                <span className="pv-n">07</span>
                <h3 className="pv-h">Retention &amp; security</h3>
              </div>
              <div className="pv-prose">
                <p>
                  Enquiries, project briefs, and calendar entries are kept only for as long as needed to respond to your request, manage an active engagement, or satisfy legal and accounting obligations.
                </p>
                <p>
                  All communication between your browser and {SITE} is encrypted over HTTPS. API credentials and tokens used to connect to Google Calendar and Gmail are stored exclusively as private server-side environment secrets and are never exposed to the browser.
                </p>
              </div>
            </section>

            <section id="rights" className="pv-sec" data-in="">
              <div className="pv-sec-head">
                <span className="pv-n">08</span>
                <h3 className="pv-h">Your rights</h3>
              </div>
              <div className="pv-prose">
                <p>You may contact us at any time to:</p>
                <ul>
                  <li>Ask what personal information we hold from your enquiry or booking.</li>
                  <li>Correct inaccurate details such as your name, email address, or phone number.</li>
                  <li>Cancel a scheduled call or request deletion of your enquiry email and calendar event.</li>
                </ul>
                <p>Write to <a href={CONTACT.mailto}>{CONTACT.email}</a> from the email address associated with your request, and we will respond promptly.</p>
              </div>
            </section>

            <section id="questions" className="pv-sec" data-in="">
              <div className="pv-sec-head">
                <span className="pv-n">09</span>
                <h3 className="pv-h">Changes &amp; contact</h3>
              </div>
              <div className="pv-prose">
                <p>
                  We may update this Privacy Policy from time to time as our services or tools evolve. When we do, we will revise the &ldquo;Last updated&rdquo; date at the top of this page.
                </p>
                <div className="pv-contact">
                  <p className="pv-k">[Questions about privacy]</p>
                  <div className="pv-contact-row">
                    <div className="pv-contact-d">
                      <a href={CONTACT.mailto}>{CONTACT.email}</a>
                      <span>Soconn Media · {CONTACT.address}</span>
                    </div>
                    <Link className="sc-pill" href="/contact" data-world="brand">
                      Contact page <i aria-hidden="true"><Arrow /></i>
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          </article>
        </section>
      </main>
      <Footer />
    </div>
  );
}
