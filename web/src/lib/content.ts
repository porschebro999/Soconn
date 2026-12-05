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

export const FOUNDERS = ["Svayam Shah", "Mahek Gupta", "Jinay Modi"];

/* ---------- positioning ---------- */
export const POSITIONING = {
  line: "Brand. Marketing. Digital. Intelligence.",
  promise: "We build brands. Create demand. Engineer growth.",
  support:
    "Strategy, creativity, marketing and technology working together to move businesses forward.",
  long:
    "We bring strategy, creativity, marketing and technology together to help businesses build stronger brands, reach the right audiences and operate smarter.",
  short:
    "A creative and digital growth studio in Mumbai. Brand, marketing, digital and intelligent systems, planned together and built under one roof.",
};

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
    url: "https://studio-yellow-pataka.vercel.app/",
    urlLabel: "studio-yellow-pataka.vercel.app",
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
    color: "#FF4F8B",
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
    color: "#ff4f8b",
    ink: "#0a0a0a",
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
    "Before anything is designed, posted or built, we work out who you are for, what is holding growth back and which levers matter. Strategy is what connects the four pillars, so the brand, the marketing, the website and the systems behind them pull in the same direction.",
  deliver: ["Business and audience research", "Brand positioning", "Digital and marketing strategy", "Campaign planning", "Roadmaps and priorities"],
};

export type Pillar = {
  n: string;
  key: "brand" | "marketing" | "digital" | "ai";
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

export const PILLARS: Pillar[] = [
  {
    n: "01",
    key: "brand",
    slug: "brand-creative",
    title: "Brand & Creative",
    short: "Brand",
    headline: "A brand people recognise before they read the name.",
    copy:
      "Positioning, identity and creative direction built as one system, so every post, page, pack and pitch looks and sounds unmistakably like you.",
    problem:
      "Most growing businesses look slightly different everywhere they appear: a logo from one year, a website from another, social posts made in a hurry. Inconsistency quietly costs trust.",
    approach: [
      "Start from positioning: what you stand for and who you are for",
      "Build the identity as a system, not a single logo",
      "Direct every creative output against that system",
    ],
    receive: ["Brand strategy and positioning", "Identity and logo system", "Brand guidelines", "Campaign and content creative"],
    deliver: [
      "Brand strategy and positioning",
      "Brand identity",
      "Logo systems and guidelines",
      "Creative direction",
      "Visual communication and graphic design",
      "Campaign creatives",
      "Brand storytelling",
      "Content production",
    ],
    connects: "The brand system becomes the rulebook for every social post, campaign, website and interface that follows.",
    work: [],
  },
  {
    n: "02",
    key: "marketing",
    slug: "marketing-growth",
    title: "Marketing & Growth",
    short: "Marketing",
    headline: "Content and campaigns that build an audience, then move it.",
    copy:
      "Social media run end to end, from strategy and calendars to reels, community and paid campaigns, measured on what it does for the business.",
    problem:
      "Posting regularly is not the same as marketing. Without a plan, a voice and a way to measure, social and ads turn into a cost rather than a channel.",
    approach: [
      "Set goals, audiences and content pillars before the first post",
      "Plan monthly calendars and produce the content in-house",
      "Run paid campaigns alongside organic, and report on both",
    ],
    receive: ["Content strategy and calendars", "Posts, carousels and reels", "Community management", "Campaign management and reporting"],
    deliver: [
      "Social media strategy",
      "Instagram and Facebook management",
      "Content calendars",
      "Reels and short-form video",
      "Content creation and copywriting",
      "Community management",
      "Influencer marketing",
      "Meta Ads and Google Ads",
      "Performance marketing and campaign management",
      "Marketing analytics and reporting",
    ],
    connects: "Campaigns send people somewhere: the website and search work make sure that visit turns into an enquiry.",
    work: ["hifab", "moi", "teddy", "twf", "niyant", "sheetal", "mayank", "ccb", "runbhumi"],
  },
  {
    n: "03",
    key: "digital",
    slug: "digital-search",
    title: "Digital & Search",
    short: "Digital",
    headline: "Websites that are found, understood and acted on.",
    copy:
      "Websites, online stores and landing pages designed and engineered in-house, with the technical and on-page SEO that helps the right people find them.",
    problem:
      "A website is often the first serious conversation a customer has with a business. Slow, generic or invisible in search, it loses that conversation before it starts.",
    approach: [
      "Plan the structure around what visitors need to decide",
      "Design and develop in-house, mobile first",
      "Build search foundations in from the start, then optimise",
    ],
    receive: ["Website or store, designed and built", "UI/UX design", "Technical and on-page SEO", "Conversion improvements"],
    deliver: [
      "Website design and development",
      "E-commerce development",
      "Landing pages",
      "UI/UX design",
      "Website redesigns",
      "Technical SEO",
      "On-page and content SEO",
      "Local SEO",
      "Conversion optimisation",
    ],
    connects: "The site is where brand, content and campaigns meet, and where automation picks up every lead it captures.",
    work: ["hifab", "aurica", "pataka", "terra", "moi", "niyant", "teddy", "smits", "prashant"],
  },
  {
    n: "04",
    key: "ai",
    slug: "ai-automation",
    title: "AI & Automation",
    short: "AI",
    headline: "Systems that answer, follow up and report while you work.",
    copy:
      "Custom AI agents, WhatsApp and CRM automation and workflow tools that take repetitive work off your team and make sure no lead goes cold.",
    problem:
      "Enquiries arrive on WhatsApp, Instagram, email and forms. Answering, logging and following up by hand is slow, and leads slip through the gaps.",
    approach: [
      "Map how enquiries and work actually flow through the business",
      "Automate the repetitive steps and connect the tools you already use",
      "Add AI where it saves real time, and keep people in the loop",
    ],
    receive: ["Mapped workflows", "Working automations and integrations", "AI assistants trained on your business", "Dashboards to see it all"],
    deliver: [
      "Custom AI agents",
      "AI-powered customer support",
      "Lead management automation",
      "WhatsApp automation",
      "CRM integrations",
      "Automated follow-ups",
      "Workflow and business process automation",
      "Marketing automation",
      "Analytics dashboards",
      "Custom software integrations",
    ],
    connects: "Automation closes the loop: leads from campaigns and the website are captured, answered and tracked without manual work.",
    work: [],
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
    copy: "Identity, content, websites and systems are designed and built in-house.",
    out: ["Design and build", "Content production", "Reviews at every milestone"],
  },
  {
    n: "04",
    title: "Activate",
    copy: "The work goes live: launched, published, promoted and connected.",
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
    "We bring strategy, creativity, marketing and technology together to help businesses build stronger brands, reach the right audiences and operate smarter. Not isolated services:",
  intro2: "four connected pillars on one strategy,",
  intro3: "planned together, made in-house and measured on what they do for your business.",
  portrait: "/hero/posters/42310.jpg",
  areas: [
    { key: "brand", name: "Brand", img: "/services/brand.jpg",
      line: w("IDENTITY _and CREATIVE DIRECTION BUILT AS ONE SYSTEM, SO EVERYTHING _looks LIKE YOU.") },
    { key: "marketing", name: "Marketing", img: "/hero/posters/34485.jpg",
      line: w("SOCIAL, CONTENT _and CAMPAIGNS RUN END TO END, _and MEASURED ON RESULTS.") },
    { key: "digital", name: "Digital", img: "/hero/posters/42653.jpg",
      line: w("WEBSITES BUILT _in-house, WITH SEARCH FOUNDATIONS _so THE RIGHT PEOPLE FIND THEM.") },
    { key: "ai", name: "AI & Automation", img: "/hero/posters/5437.jpg",
      line: w("AGENTS _and AUTOMATION THAT ANSWER, FOLLOW UP _and REPORT. NO LEAD GOES COLD.") },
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

