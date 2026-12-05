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

export const NAV = [
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "Case Studies", href: "#work" },
];

export type Shot = { src: string; w: number; h: number; tall?: boolean };
export type Project = {
  id: string;
  name: string;
  category: string;
  place?: string;
  status: "Delivered" | "In development";
  url: string;
  urlLabel: string;
  device: "desktop" | "mobile" | "private";
  main?: Shot;
  second?: Shot;
  phones?: string[];
  note?: string;
};

export const PROJECTS: Project[] = [
  {
    id: "niyant",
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
    id: "moi",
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
    id: "teddy",
    name: "Teddy Eyewear",
    category: "Kids’ eyewear",
    status: "Delivered",
    url: "https://teddyeyewear.com",
    urlLabel: "teddyeyewear.com",
    device: "desktop",
    main: { src: "/work/teddy.webp", w: 1600, h: 1000 },
  },
  {
    id: "aurica",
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
    id: "smits",
    name: "Smits Bathline",
    category: "Bathware",
    status: "Delivered",
    url: "https://smitsbathline.in",
    urlLabel: "smitsbathline.in",
    device: "desktop",
    main: { src: "/work/smits.webp", w: 1600, h: 1000 },
  },
  {
    id: "hifab",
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
    id: "prashant",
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
    id: "terra",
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
    id: "forme",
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
    color: "#7357FF",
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
    color: "#FFB36B",
    ink: "#17153A",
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
    color: "#3FE0D0",
    ink: "#17153A",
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
    color: "#17153A",
    ink: "#f8f8f6",
  },
];

export const PROCESS = [
  {
    n: "01",
    title: "Discover",
    copy: "Understanding the business, audience, objectives and challenges.",
    out: ["Business & audience deep-dive", "Competitor scan", "Goals we agree on"],
  },
  {
    n: "02",
    title: "Strategise",
    copy: "Defining the creative direction, digital strategy and execution plan.",
    out: ["Creative direction", "Channel & content plan", "Scope and timeline"],
  },
  {
    n: "03",
    title: "Create",
    copy: "Designing, developing and producing the required experience.",
    out: ["Design & build", "Content production", "Reviews at every milestone"],
  },
  {
    n: "04",
    title: "Launch",
    copy: "Deploying, publishing and bringing the work to life.",
    out: ["Go-live & QA", "Publishing", "Handover"],
  },
  {
    n: "05",
    title: "Evolve",
    copy: "Optimising, refining and improving performance.",
    out: ["Performance reviews", "Iteration", "Ongoing support"],
  },
];

export const WHY = [
  {
    t: "Creative thinking, backed by strategy.",
    d: "Every idea starts from your business goals, so the work looks good and has a reason to exist.",
    img: "/work/terra2_08.webp",
  },
  {
    t: "Design and development under one roof.",
    d: "The people who design your site are the people who build it. Nothing gets lost in a handover.",
    img: "/work/prashant_d_00.webp",
  },
  {
    t: "Marketing and technology, working together.",
    d: "Your social, your website and your search presence are planned as one connected system.",
    img: "/work/aurica_d_00.webp",
  },
  {
    t: "Solutions shaped to your business.",
    d: "No templates or packages. A dessert studio and a façade engineer get very different websites.",
    img: "/work/moi2_hero.webp",
  },
  {
    t: "Focused on execution, not just ideas.",
    d: "Decks are easy. We measure ourselves by what actually goes live.",
    img: "/work/niyant_d_00.webp",
  },
];

/* ---------- /services page ----------
   Statements are drawn from each service's copy above; small words sit inline at a tiny size,
   as on the reference layout. Images are the licensed stock stills already used on the homepage. */
export type Word = { t: string; s?: boolean };
const w = (line: string): Word[] =>
  line.split(" ").map((t) => (t.startsWith("_") ? { t: t.slice(1), s: true } : { t }));

export const SERVICE_PAGE = {
  intro:
    "We bring strategy, creative thinking and technology together to create digital experiences that move businesses forward. Not isolated services:",
  intro2: "one studio for social, brand, websites, search and strategy,",
  intro3: "planned together, built in-house and measured on what they do for your business.",
  portrait: "/hero/posters/42310.jpg",
  areas: [
    { key: "social", name: "Social", img: "/hero/posters/41289.jpg",
      line: w("WE RUN YOUR SOCIAL _end TO END: WHAT TO SAY, _when TO SAY IT AND _how IT SHOULD LOOK.") },
    { key: "brand", name: "Branding", img: "/hero/posters/3255.jpg",
      line: w("IDENTITY, ART DIRECTION _and CAMPAIGNS BUILT AS ONE SYSTEM, SO EVERY PIECE _looks UNMISTAKABLY LIKE YOU.") },
    { key: "web", name: "Websites", img: "/hero/posters/42653.jpg",
      line: w("DESIGNED AND ENGINEERED _in-house: SITES THAT LOAD FAST, WORK ON _every SCREEN AND ARE A PLEASURE _to USE.") },
    { key: "seo", name: "SEO", img: "/hero/posters/5437.jpg",
      line: w("THE RIGHT PEOPLE _find YOU: CLEAN FOUNDATIONS, OPTIMISED PAGES _and CONTENT SEARCH ENGINES UNDERSTAND.") },
    { key: "growth", name: "Strategy", img: "/hero/posters/9072.jpg",
      line: w("THE PLAN BEHIND _the WORK: POSITIONING, CAMPAIGNS AND A CLEAR ROADMAP, STEP _by STEP.") },
  ],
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
  terra: [["/work/terra2_00.webp", 1600, 1000], ["/work/terra2_02-s.webp", 800, 500], ["/work/terra2_08.webp", 1600, 1000], ["/work/terra2_16.webp", 1600, 1000]],
  forme: [],
};
