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
    main: { src: "/work/hifab2_hero-s.webp", w: 800, h: 500 },
    second: { src: "/work/hifab2_tower.webp", w: 920, h: 6900, tall: true },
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
    main: { src: "/work/aurica_d_00.webp", w: 1600, h: 1000 },
    second: { src: "/work/aurica_full.webp", w: 720, h: 4061, tall: true },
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
    second: { src: "/work/pataka_02.webp", w: 1600, h: 1000 },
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
    main: { src: "/work/terra2_00.webp", w: 1600, h: 1000 },
    second: { src: "/work/terra2_08.webp", w: 1600, h: 1000 },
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
    phones: ["/work/moi2_m1.webp", "/work/moi2_m2.webp", "/work/moi2_m4.webp"],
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
    main: { src: "/work/niyant_d_00.webp", w: 1600, h: 1000 },
    second: { src: "/work/niyant_d_02-s.webp", w: 800, h: 500 },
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
    main: { src: "/work/prashant_d_00.webp", w: 1600, h: 1000 },
    second: { src: "/work/prashant_d_02.webp", w: 1600, h: 1000 },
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

export const ECOSYSTEM = [
  { k: "Understand", t: "Business understanding", d: "Goals, audience, market and constraints.", pillar: "strategy" },
  { k: "Position", t: "Brand strategy", d: "What you stand for and how you show up.", pillar: "brand" },
  { k: "Express", t: "Creative and content", d: "Identity, campaigns and content that carry it.", pillar: "brand" },
  { k: "Reach", t: "Marketing and distribution", d: "Social, paid and community put it in front of people.", pillar: "marketing" },
  { k: "Convert", t: "Digital discovery and conversion", d: "Search and the website turn attention into enquiries.", pillar: "digital" },
  { k: "Scale", t: "Automation and optimisation", d: "Systems answer, follow up and measure, so it compounds.", pillar: "ai" },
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
export const DRIVE_WORK_APPROVED = true;
export const CLIENTS = {
  onSite: ["HIFAB", "Aurica Ceramica", "Studio Yellow Pataka", "Terra Nova Sourcing", "Moi Desserts", "Teddy Eyewear", "Niyant Dave & Associates", "Smits Bathline", "Prashant Glass"],
  drive: ["The Window Factory", "Choti Choti Baatein", "Mayank Caterers", "Runbhumi", "School of Meaningful Experiences", "Sheetal Mouth Fresheners"],
};
export const clientList = () => (DRIVE_WORK_APPROVED ? [...CLIENTS.onSite, ...CLIENTS.drive] : CLIENTS.onSite);

/* ---------- /services page ----------
   Statements are drawn from each service's copy above; small words sit inline at a tiny size,
   as on the reference layout. Each pillar gets one clean, text-free full-bleed image (the stage lays type
   over it): Brand is Soconn's own photography for Moi; the others are stock stills in the site's mood. */
export type Word = { t: string; s?: boolean };
const w = (line: string): Word[] =>
  line.split(" ").map((t) => (t.startsWith("_") ? { t: t.slice(1), s: true } : { t }));

export const SERVICE_PAGE = {
  intro:
    "We bring technology, AI, automation and design together to help businesses build better products, run smarter operations and grow. Not isolated services:",
  intro2: "four connected pillars on one strategy,",
  intro3: "planned together, made in-house and measured on what they do for your business.",
  portrait: "/hero/posters/42310.jpg",
  areas: [
    { key: "tech", name: "Technology", img: "/hero/posters/42653.jpg",
      line: w("WEBSITES, APPS _and SOFTWARE ENGINEERED _in-house, FROM THE FIRST SCREEN _to THE LAST LINE.") },
    { key: "ai", name: "AI", img: "/hero/posters/5437.jpg",
      line: w("AGENTS, COPILOTS _and KNOWLEDGE SYSTEMS THAT _know YOUR BUSINESS.") },
    { key: "automation", name: "Automation", img: "/hero/posters/34485.jpg",
      line: w("PROCESSES, CRMS _and DASHBOARDS CONNECTED, _so THE REPETITIVE WORK RUNS ITSELF.") },
    { key: "growth", name: "Growth", img: "/services/brand.jpg",
      line: w("BRAND, UI/UX _and CAMPAIGNS THAT PUT IT _in FRONT OF THE RIGHT PEOPLE.") },
  ] as { key: Pillar["key"]; name: string; img: string; line: Word[] }[],
};

/* ---------- /work page ----------
   Per-project galleries for the case view, built only from the project screenshots above.
   Each shot is [src, width, height]; tall full-page captures are cropped from the top. */
export type GalleryShot = [string, number, number];
export const WORK_GALLERY: Record<string, GalleryShot[]> = {
  niyant: [["/work/niyant_d_00.webp", 1600, 1000], ["/work/niyant_d_01-s.webp", 800, 500], ["/work/niyant_d_02-s.webp", 800, 500], ["/work/niyant_03.webp", 1600, 1000]],
  moi: [["/work/moi2_hero.webp", 1600, 1000], ["/work/moi2_m1.webp", 585, 1266], ["/work/moi2_m2.webp", 585, 1266], ["/work/moi2_m3.webp", 585, 1266], ["/work/moi2_m4.webp", 585, 1266]],
  teddy: [["/work/teddy.webp", 1600, 1000], ["/work/teddy_01.webp", 1600, 1000], ["/work/teddy_02.webp", 1600, 1000], ["/work/teddy_03.webp", 1600, 1000]],
  aurica: [["/work/aurica_d_00.webp", 1600, 1000], ["/work/aurica_01.webp", 1600, 1000], ["/work/aurica_02.webp", 1600, 1000], ["/work/aurica_03.webp", 1600, 1000], ["/work/aurica_full.webp", 720, 960]],
  smits: [["/work/smits.webp", 1600, 1000], ["/work/smits_01.webp", 1600, 1000], ["/work/smits_02.webp", 1600, 1000], ["/work/smits_03.webp", 1600, 1000]],
  hifab: [["/work/hifab2_hero-s.webp", 800, 500], ["/work/hifab_01.webp", 1600, 1000], ["/work/hifab_02.webp", 1600, 1000], ["/work/hifab_03.webp", 1600, 1000], ["/work/hifab2_tower.webp", 920, 1227]],
  prashant: [["/work/prashant_d_00.webp", 1600, 1000], ["/work/prashant_d_02.webp", 1600, 1000], ["/work/prashant_d_03.webp", 1600, 1000], ["/work/prashant_04.webp", 1600, 1000]],
  pataka: [["/work/pataka.webp", 1600, 1000], ["/work/pataka_02.webp", 1600, 1000]],
  twf: [],
  sheetal: [],
  mayank: [],
  ccb: [],
  runbhumi: [],
  terra: [["/work/terra2_00.webp", 1600, 1000], ["/work/terra2_02-s.webp", 800, 500], ["/work/terra2_08.webp", 1600, 1000], ["/work/terra2_16.webp", 1600, 1000]],
  forme: [],
};

/* ---------- social work (from the studio's Drive) ----------
   Posts and reels Soconn made for clients, shown in the Work page's Social & Campaigns view,
   on About and on the Marketing & Growth pages. A reel has a video and its poster frame. */
export type SocialItem = { src: string; w: number; h: number; video?: string };
const post = (c: string, n: number, w = 720, h = 900): SocialItem => ({ src: `/work/social/${c}/${String(n).padStart(2, "0")}.webp`, w, h });
const reel = (c: string, n: number, w = 720, h = 1280): SocialItem => ({ src: `/work/social/${c}/reel-${n}.webp`, w, h, video: `/work/social/${c}/reel-${n}.mp4` });
/* cover: the one image that best stands for the client, shown whole (never cropped) in the Work preview */
export const SOCIAL: Record<string, { about: string; cover: SocialItem; items: SocialItem[] }> = {
  hifab: {
    about: "Instagram for HIFAB: an editorial series on the façades the company has engineered, from Ahmedabad’s towers to GIFT City, each post explaining one design decision in HIFAB’s red-and-white architectural style.",
    cover: post("hifab", 1),
    items: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => post("hifab", n)),
  },
  moi: {
    about: "Social content for Moi: the Diwali ‘Jhilmil’ gifting edit, product posts for the bonbon range, styled food photography and short reels from the kitchen.",
    cover: post("moi", 1, 720, 950),
    items: [post("moi", 1, 720, 950), reel("moi", 3), post("moi", 2, 720, 950), post("moi", 3, 720, 950), reel("moi", 2, 720, 405), post("moi", 4, 720, 950), post("moi", 5, 720, 950), reel("moi", 1, 720, 405), post("moi", 6, 720, 950), post("moi", 7, 720, 950)],
  },
  teddy: {
    about: "Social for Teddy Eyewear, built around the Teddy mascot: an animated mascot reel, unboxing and lifestyle reels, and illustrated eye-care posts written for parents. The work is reported on monthly.",
    cover: post("teddy", 1),
    items: [reel("teddy", 1), post("teddy", 1), reel("teddy", 2), post("teddy", 3), post("teddy", 4), reel("teddy", 3), post("teddy", 2), post("teddy", 5)],
  },
  twf: {
    about: "Social content for The Window Factory: window types explained in clean illustrated posts, interiors that show the products at home, and reels of finished spaces.",
    cover: post("twf", 1, 720, 901),
    items: [post("twf", 1, 720, 901), reel("twf", 3), post("twf", 2, 720, 901), reel("twf", 1, 720, 900), post("twf", 3), post("twf", 4), reel("twf", 2, 720, 900), post("twf", 5), post("twf", 6), post("twf", 7), post("twf", 8)],
  },
  niyant: {
    about: "Reels for Niyant Dave & Associates: room tours of finished homes, filmed and edited for Instagram.",
    cover: reel("niyant", 2),
    items: [reel("niyant", 2), reel("niyant", 1)],
  },
  sheetal: {
    about: "Reels for Sheetal Mouth Fresheners: bright, flavour-led product videos for the range.",
    cover: reel("sheetal", 2, 720, 1272),
    items: [reel("sheetal", 2, 720, 1272), reel("sheetal", 1)],
  },
  mayank: {
    about: "Social content for Mayank Caterers: reels from the kitchen and live counters at weddings, and posts from the events themselves.",
    cover: post("mayank", 2),
    items: [reel("mayank", 1, 720, 1272), post("mayank", 2), reel("mayank", 2, 720, 1272), post("mayank", 1)],
  },
  ccb: {
    about: "Reels for Choti Choti Baatein: short pieces to camera with bold on-screen captions, cut for Instagram.",
    cover: reel("ccb", 2),
    items: [reel("ccb", 2), reel("ccb", 3), reel("ccb", 5), reel("ccb", 1), reel("ccb", 4), reel("ccb", 6)],
  },
  runbhumi: {
    about: "Reels for Runbhumi, in cricket: a film shot at the crease with the Runbhumi name on the bat, and a reel filmed across Delhi’s landmarks at golden hour with Hindi lines on screen.",
    cover: reel("runbhumi", 2),
    items: [reel("runbhumi", 2), reel("runbhumi", 1)],
  },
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
