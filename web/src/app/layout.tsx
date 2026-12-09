import type { Metadata, Viewport } from "next";
import { Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import "./hero.css";
import "./theme.css";
import "./ui.css";
import "./system.css";
import { MODE_SCRIPT } from "@/lib/modeScript";
import ContactPanel from "@/components/ui/ContactPanel";
import PageTransition from "@/components/PageTransition";

const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
/* Instrument Serif is the one typeface of the site; Geist Mono only for small labels and the loader counter */
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Soconn Media | Creative & digital growth agency, Mumbai",
  description:
    "Soconn Media is a creative and digital growth studio in Mumbai: brand and creative, marketing and growth, websites and search, and AI and automation, planned together and built in-house.",
  openGraph: {
    title: "Soconn Media",
    description: "We build brands. Create demand. Engineer growth. Brand, marketing, digital and intelligent systems from Mumbai.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f8f6" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistMono.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        {/* always light, and the window height for the hero (--vh), before first paint */}
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
      </head>
      <body className="loading">
        {children}
        <ContactPanel />
        <PageTransition />
      </body>
    </html>
  );
}
