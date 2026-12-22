import type { Metadata, Viewport } from "next";
import { Bungee, Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import "./hero.css";
import "./theme.css";
import "./ui.css";
import "./system.css";
import { HEAD_SCRIPT } from "@/lib/headScript";
import ContactPanel from "@/components/ui/ContactPanel";
import WorkPreload from "@/components/layout/WorkPreload";

/* "block", not "swap": the loader counter is set in it at 180px, and a stand-in font drawn first and swapped a moment
   later made the counter jump in size (user report 2026-12-14). It is preloaded, so the wait is a frame or two. */
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "block" });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans", display: "swap", weight: ["400", "500"] });
/* the brand kit (system.css): Instrument Serif for display and links, Geist for reading copy and buttons, Geist Mono for labels */
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

// the game's name in the header and footer (user ask 2026-12-22, after an "Alienkind" sample): a chunky arcade face
const game = Bungee({ subsets: ["latin"], weight: "400", variable: "--font-game", display: "swap" });

export const metadata: Metadata = {
  title: "Soconn Media | Technology & digital growth studio, Mumbai",
  description:
    "Soconn Media is a technology and digital growth studio in Mumbai: websites, apps and software, AI and intelligent solutions, automation and systems, and digital experience and growth, planned together and built in-house.",
  openGraph: {
    title: "Soconn Media",
    description: "We build brands. Create demand. Engineer growth. Brand, marketing, digital and intelligent systems from Mumbai.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3F3F1" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistMono.variable} ${geist.variable} ${serif.variable} ${game.variable}`} suppressHydrationWarning>
      <head>
        {/* always light, and the window height for the hero (--vh), before first paint */}
        <script dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }} />
      </head>
      <body className="loading">
        {children}
        <ContactPanel />
        <WorkPreload />
      </body>
    </html>
  );
}
