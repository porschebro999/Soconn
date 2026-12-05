import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif, Lusitana } from "next/font/google";
import "./globals.css";
import "./hero.css";
import "./theme.css";
import "./ui.css";
import { MODE_SCRIPT } from "@/lib/modeScript";
import ContactPanel from "@/components/ui/ContactPanel";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});
// editorial serif for section titles and long-form pages (case studies, services, pillars)
const lusitana = Lusitana({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-lusitana", display: "swap" });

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
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${serif.variable} ${lusitana.variable}`} suppressHydrationWarning>
      <head>
        {/* light / dark before first paint, so the page never flashes the wrong mode */}
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
      </head>
      <body className="loading">
        {children}
        <ContactPanel />
      </body>
    </html>
  );
}
