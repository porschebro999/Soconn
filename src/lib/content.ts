/* Single source of truth for homepage copy and portfolio data.
   Everything here is real Soconn information; nothing is invented.
   Items marked TODO need details from the team before launch. */

export const CONTACT = {
  email: "soconnmain@gmail.com",
  mailto:
    "mailto:soconnmain@gmail.com?subject=New%20project%20enquiry%20%E2%80%94%20Soconn%20Media",
  address: "Ashar Titan, Ghatkopar, Mumbai",
  phones: ["7304671995", "8104978718"],
  // TODO: add real handles when supplied. Rendered as clearly marked placeholders until then.
  instagram: null as string | null,
  linkedin: null as string | null,
};

export const FOUNDERS = ["Mahek Gupta", "Svayam Shah", "Jinay Modi"];   // in this order everywhere (user ask 2026-12-17)

/* ---------- positioning ---------- */
export const POSITIONING = {
  line: "Technology. AI. Automation. Growth.",
  promise: "We build products. Add intelligence. Automate the work.",
  support:
    "Technology, AI, automation and design working together to move businesses forward.",
  long:
    "We bring technology, AI, automation and design together to help businesses build better products, run smarter operations and grow.",
  short:
    "A technology and digital growth studio in Mumbai. Software, AI, automation and digital experience, planned together and built under one roof.",
}

/* Primary navigation. The logo is Home; "Let's Talk" opens the contact panel. */
export const NAV = [
  { label: "What We Do", href: "/services" },
  { label: "Our Work", href: "/work" },
  { label: "About", href: "/about" },
];
export const CTA_LABEL = "Let\u2019s Talk";

export type Shot = { src: string; w: number; h: number; tall?: boolean };
export type Discipline = "branding" | "social" | "websites" | "seo" | "ai";
export const DISCIPLINES: { key: Discipline; label: string }[] = [
  { key: "branding", label: "Branding" },
  { key: "social", label: "Social Media & Campaigns" },
  { key: "websites", label: "Websites & Digital Experiences" },
  { key: "seo", label: "SEO & Search" },
  { key: "ai", label: "AI & Automation" },
];

export type Project = {
  id: string;
  /* what Soconn did for this client; only disciplines with real work behind them */
  disciplines: Discipline[];
  name: string;
  category: string;
  place?: string;
  status: "Delivered" | "In development";
  url: string;
  urlLabel: string;
  device: "desktop" | "mobile" | "private" | "social";
  main?: Shot;
  second?: Shot;
  phones?: string[];
  note?: string;
};

export const PROJECTS: Project[] = [
  {
    id: "hifab",
    disciplines: ["websites", "social"],
    name: "HIFAB",
    category: "Façade engineering",
    place: "Ahmedabad",
    status: "In development",
    url: "https://hifab.vercel.app/",
    urlLabel: "hifab.vercel.app",
    device: "desktop",
    main: { src: "/work/hifab.webp", w: 800, h: 500 },
    second: { src: "/work/hifab-full.webp", w: 920, h: 6900, tall: true },
  },
  {
    id: "aurica",
    disciplines: ["websites"],
    name: "Aurica Ceramica",
    category: "European tile collections",
    status: "Delivered",
    url: "https://www.auricaceramica.com",
    urlLabel: "auricaceramica.com",
    device: "desktop",
    main: { src: "/work/aurica.webp", w: 1600, h: 1000 },
    second: { src: "/work/aurica-full.webp", w: 720, h: 4061, tall: true },
  },
  {
    id: "pataka",
    disciplines: ["websites"],
    name: "Studio Yellow Pataka",
    category: "Interior design studio",
    place: "Mumbai",
    status: "In development",
    url: "https://studio-yellow-pataka-european.vercel.app/",
    urlLabel: "studio-yellow-pataka-european.vercel.app",
    device: "desktop",
    main: { src: "/work/pataka.webp", w: 1600, h: 1000 },
    second: { src: "/work/pataka-2.webp", w: 1600, h: 1000 },
  },
  {
    id: "terra",
    disciplines: ["websites"],
    name: "Terra Nova Sourcing",
    category: "Luxury materials sourcing",
    status: "In development",
    url: "https://terranova-sourcing.vercel.app/",
    urlLabel: "terranova-sourcing.vercel.app",
    device: "desktop",
    main: { src: "/work/terra.webp", w: 1600, h: 1000 },
    second: { src: "/work/terra-2.webp", w: 1600, h: 1000 },
  },
  {
    id: "moi",
    disciplines: ["websites", "social"],
    name: "Moi Desserts",
    category: "Dessert studio & café",
    place: "Ahmedabad",
    status: "Delivered",
    url: "https://moidesserts.in",
    urlLabel: "moidesserts.in",
    device: "mobile",
    phones: ["/work/moi-phone-1.webp", "/work/moi-phone-2.webp", "/work/moi-phone-3.webp"],
    note: "Mobile-first build",
  },
  {
    id: "niyant",
    disciplines: ["websites", "social"],
    name: "Niyant Dave & Associates",
    category: "Home interiors",
    place: "Mumbai",
    status: "Delivered",
    url: "https://www.niyantdavedesigns.com",
    urlLabel: "niyantdavedesigns.com",
    device: "desktop",
    main: { src: "/work/niyant.webp", w: 1600, h: 1000 },
    second: { src: "/work/niyant-2.webp", w: 800, h: 500 },
  },
  {
    id: "teddy",
    disciplines: ["websites", "social"],
    name: "Teddy Eyewear",
    category: "Kids’ eyewear",
    status: "Delivered",
    url: "https://teddyeyewear.com",
    urlLabel: "teddyeyewear.com",
    device: "desktop",
    main: { src: "/work/teddy.webp", w: 1600, h: 1000 },
  },
  {
    id: "smits",
    disciplines: ["websites"],
    name: "Smits Bathline",
    category: "Bathware",
    status: "Delivered",
    url: "https://smitsbathline.in",
    urlLabel: "smitsbathline.in",
    device: "desktop",
    main: { src: "/work/smits.webp", w: 1600, h: 1000 },
  },
  {
    id: "prashant",
    disciplines: ["websites"],
    name: "Prashant Glass",
    category: "Architectural & decorative glass",
    place: "Mumbai",
    status: "In development",
    url: "https://prashant-glass.vercel.app/",
    urlLabel: "prashant-glass.vercel.app",
    device: "desktop",
    main: { src: "/work/prashant.webp", w: 1600, h: 1000 },
    second: { src: "/work/prashant-2.webp", w: 1600, h: 1000 },
  },
  {
    id: "twf",
    disciplines: ["social"],
    name: "The Window Factory",
    category: "Windows & skylights",
    status: "Delivered",
    url: "",
    urlLabel: "",
    device: "social",
  },
  {
    id: "sheetal",
    disciplines: ["social"],
    name: "Sheetal Mouth Fresheners",
    category: "Mouth fresheners",
    status: "Delivered",
    url: "",
    urlLabel: "",
    device: "social",
  },
  {
    id: "mayank",
    disciplines: ["social"],
    name: "Mayank Caterers",
    category: "Catering & events",
    status: "Delivered",
    url: "",
    urlLabel: "",
    device: "social",
  },
  {
    id: "ccb",
    disciplines: ["social"],
    name: "Choti Choti Baatein",
    category: "Creator content",
    status: "Delivered",
    url: "",
    urlLabel: "",
    device: "social",
  },
  {
    id: "runbhumi",
    disciplines: ["social"],
    name: "Runbhumi",
    category: "Cricket",
    status: "Delivered",
    url: "",
    urlLabel: "",
    device: "social",
  },
  {
    id: "forme",
    disciplines: ["websites"],
    name: "Forme 3D",
    category: "Private preview",
    status: "In development",
    url: "https://forme-k6k5ryjkn-jinay07s-projects.vercel.app/landing/",
    urlLabel: "Private preview, sign-in required",
    device: "private",
  },
];

export type Service = {
  n: string;
  key: string;
  title: string;
  short: string;
  copy: string;
  deliver: string[];
  color: string;
  ink: string;
};

export const SERVICES: Service[] = [
  {
    n: "01",
    key: "social",
    title: "Social Media & Marketing",
    short: "Social",
    copy:
      "We run your social presence end to end: what to say, when to say it and how it should look, so your brand shows up consistently and keeps growing its audience.",
    deliver: [
      "Social media management",
      "Content strategy",
      "Content calendars",
      "Campaign management",
      "Audience growth",
      "Brand communication",
    ],
    color: "#2F55FF",
    ink: "#f8f8f6",
  },
  {
    n: "02",
    key: "brand",
    title: "Branding & Creative Direction",
    short: "Branding",
    copy:
      "Identities, art direction and campaign creative built as one system, so every post, page and print piece looks unmistakably like you.",
    deliver: [
      "Brand identity",
      "Creative direction",
      "Visual communication",
      "Graphic design",
      "Campaign creatives",
      "Content production",
    ],
    color: "#0a0a0a",
    ink: "#f8f8f6",
  },
  {
    n: "03",
    key: "web",
    title: "Website Design & Development",
    short: "Websites",
    copy:
      "Designed and engineered in-house: business sites, premium portfolios and online stores that load fast, work on every screen and are a pleasure to use.",
    deliver: [
      "Business websites",
      "Premium portfolio websites",
      "E-commerce websites",
      "UI/UX design",
      "Responsive development",
      "Website redesigns",
    ],
    color: "#f8f8f6",
    ink: "#0a0a0a",
  },
  {
    n: "04",
    key: "seo",
    title: "SEO & Search Visibility",
    short: "SEO",
    copy:
      "We make sure the right people can find you. Clean technical foundations, optimised pages and content that search engines understand.",
    deliver: [
      "On-page SEO",
      "Technical SEO",
      "Website optimisation",
      "Search visibility",
      "Content optimisation",
    ],
    color: "#2F55FF",
    ink: "#f8f8f6",
  },
  {
    n: "05",
    key: "growth",
    title: "Digital Strategy & Growth",
    short: "Strategy",
    copy:
      "The plan behind the work: positioning, campaign planning and a clear roadmap for building your digital presence step by step.",
    deliver: [
      "Digital strategy",
      "Campaign planning",
      "Marketing strategy",
      "Brand positioning",
      "Digital presence development",
    ],
    color: "#0a0a0a",
    ink: "#f8f8f6",
  },
];

/* ---------- the four pillars, on a foundation of strategy ----------
   Services are the ones Soconn has listed as its own. `work` points only at projects with real
   evidence in this file; a pillar without case studies says so instead of borrowing someone else's. */
export const STRATEGY = {
  title: "Strategy",
  line: "Every engagement starts with the business, not the deliverable.",
  copy:
    "Before anything is designed, posted or built, we work out who you are for, what is holding growth back and which levers matter. Strategy is what connects the four pillars, so the product, the intelligence, the systems and the growth behind them pull in the same direction.",
  deliver: ["Business and audience research", "Brand positioning", "Digital and marketing strategy", "Campaign planning", "Roadmaps and priorities"],
};

export type Pillar = {
  n: string;
  key: "tech" | "ai" | "automation" | "growth";
  slug: string;
  title: string;
  short: string;
  headline: string;
  copy: string;
  problem: string;
  approach: string[];
  receive: string[];
  deliver: string[];
  connects: string;
  work: string[];
};

/* the four pillars, tech first (user's list, 2026-12-14): technology, AI, automation, then digital experience and growth.
   Keys double as world colours (system.css): tech blue, ai red, automation yellow, growth ink. */
export const PILLARS: Pillar[] = [
  {
    n: "01",
    key: "tech",
    slug: "technology-digital-products",
    title: "Technology & Digital Products",
    short: "Technology",
    headline: "Websites, apps and software, engineered in-house.",
    copy:
      "Websites, web applications, SaaS products, mobile apps and online stores, planned around the people who use them and built in-house, from the first screen to the last line of code.",
    problem:
      "Most businesses run on a patchwork: a website from one agency, a spreadsheet for operations and tools that never talk to each other. Every gap costs time, data and customers.",
    approach: [
      "Start from the users and the job the product has to do",
      "Design and build in-house, mobile first, on a modern stack",
      "Ship in stages, measure, and keep improving after launch",
    ],
    receive: ["Product plan and architecture", "A designed and engineered website, app or platform", "Store and payments, where you sell", "Hosting, handover and support"],
    deliver: [
      "Website and web application development",
      "Custom software development",
      "SaaS product development",
      "Mobile applications",
      "E-commerce solutions",
    ],
    connects: "The product is where everything meets: AI makes it smarter, automation connects it to the rest of the business, and growth brings people to it.",
    work: ["hifab", "aurica", "pataka", "terra", "moi", "niyant", "teddy", "smits", "prashant"],
  },
  {
    n: "02",
    key: "ai",
    slug: "ai-intelligent-solutions",
    title: "AI & Intelligent Solutions",
    short: "AI",
    headline: "AI that knows your business and works inside it.",
    copy:
      "AI agents and copilots, knowledge systems built on your own documents, support that answers around the clock, and vision and analytics that see what your team doesn’t have time to.",
    problem:
      "Generic AI tools don’t know your products, policies or customers. Without your data and a clear job to do, they give confident answers that are wrong.",
    approach: [
      "Pick the jobs where AI saves real time or money",
      "Ground it in your own data with retrieval, not guesswork",
      "Keep people in the loop, and measure every answer",
    ],
    receive: ["A map of where AI pays off", "Agents and copilots inside the tools you use", "A knowledge base your team and customers can ask", "Dashboards on what the AI does"],
    deliver: [
      "AI agents and copilots",
      "RAG-based knowledge systems",
      "AI customer support",
      "AI-powered business applications",
      "Computer vision and intelligent analytics",
    ],
    connects: "AI sits on top of the products and systems we build, and automation turns its answers into actions.",
    work: [],
  },
  {
    n: "03",
    key: "automation",
    slug: "automation-systems",
    title: "Automation & Systems",
    short: "Automation",
    headline: "Systems that run the repetitive work for you.",
    copy:
      "Business processes, CRMs and ERPs connected and automated, so leads are captured, work moves on its own and every team sees the numbers in one place.",
    problem:
      "Enquiries arrive on WhatsApp, Instagram, email and forms, and orders and data sit in separate tools. Copying, chasing and reporting by hand is slow, and things slip through the gaps.",
    approach: [
      "Map how leads, orders and work actually flow today",
      "Automate the repetitive steps and connect the tools you already use",
      "Build the internal tools and dashboards that are missing",
    ],
    receive: ["Mapped processes", "Working automations and integrations", "Lead management that never lets one go cold", "Internal tools and live dashboards"],
    deliver: [
      "Business process automation",
      "CRM and ERP integrations",
      "Workflow automation",
      "Lead management systems",
      "Internal business tools and dashboards",
    ],
    connects: "Automation is the wiring: it links the product, the AI and the marketing, so data flows once and nothing is done twice.",
    work: [],
  },
  {
    n: "04",
    key: "growth",
    slug: "digital-experience-growth",
    title: "Digital Experience & Growth",
    short: "Growth",
    headline: "Brands people choose, and the campaigns that grow them.",
    copy:
      "Brand identity and strategy, UI/UX design, and the digital and performance marketing that puts it all in front of the right people, measured on what it does for the business.",
    problem:
      "Good products still lose to better-known ones. A brand that looks different everywhere, screens that confuse and campaigns without a plan quietly cost trust and sales.",
    approach: [
      "Start from positioning: what you stand for and who you are for",
      "Design the brand and the interface as one system",
      "Run marketing against clear goals, and report on results",
    ],
    receive: ["Brand strategy and identity", "UI/UX design for web and app", "Campaigns, content and creative", "Performance reporting"],
    deliver: [
      "Brand identity and strategy",
      "UI/UX design",
      "Digital marketing",
      "Performance marketing",
      "Creative and communication",
    ],
    connects: "Growth brings people to the product, and the systems behind it turn that attention into customers.",
    work: ["hifab", "moi", "teddy", "twf", "niyant", "sheetal", "mayank", "ccb", "runbhumi"],
  },
];

export const PROCESS = [
  {
    n: "01",
    title: "Discover",
    copy: "We learn the business first: audience, market, numbers and what has been tried before.",
    out: ["Business and audience deep-dive", "Competitor and channel scan", "Goals we agree on"],
  },
  {
    n: "02",
    title: "Strategise",
    copy: "We decide what to do and, just as important, what not to do, then plan it.",
    out: ["Positioning and creative direction", "Channel and content plan", "Scope and timeline"],
  },
  {
    n: "03",
    title: "Create",
    copy: "Products, systems and content are designed and built in-house, and you see the work at every milestone.",
    out: ["Design and build", "Content production", "Reviews at every milestone"],
  },
  {
    n: "04",
    title: "Activate",
    copy: "The work goes live: launched, connected, promoted and handed over properly.",
    out: ["Launch and QA", "Publishing and campaigns", "Integrations switched on"],
  },
  {
    n: "05",
    title: "Optimise",
    copy: "We measure what it does, report it plainly and improve it month by month.",
    out: ["Monthly reporting", "Testing and iteration", "Ongoing support"],
  },
];

export const WHY = [
  {
    t: "One team across brand, marketing, digital and systems.",
    d: "The people who shape your brand also plan the content, build the site and set up the automation. Nothing gets lost between agencies.",
  },
  {
    t: "Strategy before output.",
    d: "Every post, page and workflow starts from a business goal, so the work has a reason to exist.",
  },
  {
    t: "Made in-house.",
    d: "Design, content, development and automation are done by us, not outsourced and stitched back together.",
  },
  {
    t: "Shaped to the business.",
    d: "No packages. A dessert studio and a façade engineer get very different brands, feeds and websites.",
  },
  {
    t: "Measured on what goes live.",
    d: "We report on the work in market and keep improving it, rather than handing over a deck.",
  },
];

/* Client names. `onSite` are already public on this website. `drive` come from Soconn's portfolio folder
   (social and content work); they stay hidden until the team confirms each client may be named.
   No results or quotes are claimed for anyone. */
export const CLIENTS = {
  onSite: ["HIFAB", "Aurica Ceramica", "Studio Yellow Pataka", "Terra Nova Sourcing", "Moi Desserts", "Teddy Eyewear", "Niyant Dave & Associates", "Smits Bathline", "Prashant Glass"],
  drive: ["The Window Factory", "Choti Choti Baatein", "Mayank Caterers", "Runbhumi", "School of Meaningful Experiences", "Sheetal Mouth Fresheners"],
};

/* ---------- /services page ----------
   The big statement under the opening card. */
export const SERVICE_PAGE = {
  intro:
    "We bring technology, AI, automation and design together to help businesses build better products, run smarter operations and grow. Not isolated services:",
  intro2: "four connected pillars on one strategy,",
  intro3: "planned together, made in-house and measured on what they do for your business.",
};

/* ---------- /work page ----------
   Per-project galleries for the case view, built only from the project screenshots above.
   Each shot is [src, width, height]; tall full-page captures are cropped from the top. */
export type GalleryShot = [string, number, number];

/* ---------- social work (from the studio's Drive) ----------
   One cover per client, shown as cards on the Digital Experience & Growth page. */
const cover = (file: string, w = 720, h = 1280) => ({ src: `/work/social/${file}.webp`, w, h });
export const SOCIAL: Record<string, { cover: { src: string; w: number; h: number } }> = {
  hifab: { cover: cover("hifab/01", 720, 900) },
  moi: { cover: cover("moi/01", 720, 950) },
  teddy: { cover: cover("teddy/01", 720, 900) },
  twf: { cover: cover("twf/01", 720, 901) },
  niyant: { cover: cover("niyant/reel-2") },
  sheetal: { cover: cover("sheetal/reel-2", 720, 1272) },
  mayank: { cover: cover("mayank/02", 720, 900) },
  ccb: { cover: cover("ccb/reel-2") },
  runbhumi: { cover: cover("runbhumi/reel-2") },
};

/* ---------- the gallery in the film room (home): the six projects hung on its walls ----------
   Images are the client mockups in /work/gallery. Every line is what the site itself shows or what Soconn built. */
export type GalleryWork = {
  id: string; img: string; w: number; h: number;
  name: string; kind: string; place?: string;
  story: string; did: string[]; status: "Live" | "In development";
  url: string; urlLabel: string;
};
export const GALLERY: GalleryWork[] = [
  {
    id: "niyant", img: "/work/gallery/niyant.webp", w: 1600, h: 901,
    name: "Niyant Dave & Associates", kind: "Home interiors", place: "Mumbai",
    story: "An interiors practice whose rooms say more than any paragraph could. So we built a quiet, image-first site: big rooms, few words, and a short walk from a project you love to a conversation with the studio.",
    did: ["Website", "Social"], status: "Live",
    url: "https://www.niyantdavedesigns.com", urlLabel: "niyantdavedesigns.com",
  },
  {
    id: "hifab", img: "/work/gallery/hifab.webp", w: 1600, h: 900,
    name: "HIFAB", kind: "Façade engineering", place: "Ahmedabad",
    story: "Thirty-five years of façades deserved more than a brochure. The site opens on the buildings themselves, names every one, and takes visitors from the finished tower straight into the factory where it was made.",
    did: ["Website", "Social"], status: "In development",
    url: "https://hifab.vercel.app/", urlLabel: "hifab.vercel.app",
  },
  {
    id: "prashant", img: "/work/gallery/prashant.webp", w: 1600, h: 900,
    name: "Prashant Glass", kind: "Architectural & decorative glass", place: "Mumbai",
    story: "Glass is hard to sell on a screen, so we let people look through it. Pick fluted, frosted, textured, tinted or mirror, and watch the same room change behind the pane, then ask for a quote.",
    did: ["Website"], status: "In development",
    url: "https://prashant-glass.vercel.app/", urlLabel: "prashant-glass.vercel.app",
  },
  {
    id: "moi", img: "/work/gallery/moi.webp", w: 1199, h: 1312,
    name: "Moi Desserts", kind: "Dessert studio & café", place: "Ahmedabad",
    story: "Moi began in 2019 in a small kitchen. We built a mobile-first shop that keeps that story in it, the founder's note beside the cakes, because people buy from people long before they buy dessert.",
    did: ["Website", "Social"], status: "Live",
    url: "https://moidesserts.in", urlLabel: "moidesserts.in",
  },
  {
    id: "aurica", img: "/work/gallery/aurica.webp", w: 1600, h: 901,
    name: "Aurica", kind: "European tile collections",
    story: "A tile is chosen with the eye before the hand. So the site opens in a finished room, not a catalogue: collections from Spain and Italy shown on walls you could stand beside, a shortlist to build as you browse, and the team one WhatsApp away.",
    did: ["Website"], status: "Live",
    url: "https://auricaceramica.com", urlLabel: "auricaceramica.com",
  },
  {
    id: "terra", img: "/work/gallery/terra.webp", w: 1600, h: 900,
    name: "Terra Nova Sourcing", kind: "Luxury materials sourcing",
    story: "Twenty-five years of sourcing finishing materials for projects in India and overseas, retold around the client's project instead of the catalogue, with one clear next step: discuss your project.",
    did: ["Website"], status: "Live",
    url: "https://terranovasourcing.in/", urlLabel: "terranovasourcing.in",
  },
];

/* ---------- /work: each project's picture (user ask 2026-12-18) ----------
   The home gallery's mockups, plus three that are only for /work and never hang in the home gallery:
   Teddy Eyewear, Studio Yellow Pataka and Smits Bathline. */
export const WORK_COVER: Record<string, GalleryShot> = {
  ...Object.fromEntries(GALLERY.map((g) => [g.id, [g.img, g.w, g.h] as GalleryShot])),
  teddy: ["/work/gallery/teddy.webp", 1671, 941],
  pataka: ["/work/gallery/pataka.webp", 1671, 941],
  smits: ["/work/gallery/smits.webp", 1672, 941],
};
