/* The Work page's pictures, and their warming up before anyone gets there (user ask 2026-12-18: "make sure the images
   are loaded before I reach that page"). Every project picture has a 960 px copy in /work/gallery/960 (760 for the one
   upright picture) beside its full one; the grid asks for either through the same srcset and sizes the warm-up uses,
   so the browser picks the same file both times and the page finds it already in its cache. */
import { WORK_COVER, SOCIAL } from "./content";

export const GRID_SIZES = "(max-width: 760px) 100vw, 50vw";
export const HERO_SIZES = "(max-width: 760px) 100vw, 92vw"; // a project's picture at the top of its page

export function coverSet(src: string, w: number, h: number) {
  if (!src.startsWith("/work/gallery/")) return { src };
  const file = src.slice("/work/gallery/".length);
  return { src, srcSet: `/work/gallery/960/${file} ${w > h ? 960 : 760}w, ${src} ${w}w` };
}
/* the small copy, painted behind the big one while that loads */
export const smallOf = (src: string) => (src.startsWith("/work/gallery/") ? src.replace("/work/gallery/", "/work/gallery/960/") : src);

/* the full-page captures of the live sites, with their heights at 728 wide */
export const SITE_H: Record<string, number> = {
  aurica: 4094, hifab: 3640, moi: 1637, pataka: 3640, prashant: 6370, smits: 1409, teddy: 3273, terra: 3640,
};

const kept: HTMLImageElement[] = []; // held, so the decoded pictures stay in memory
const asked = new Set<string>();
function warm(src: string, srcSet?: string, sizes?: string, later = false) {
  const key = `${srcSet ?? src}|${sizes ?? ""}`;
  if (asked.has(key)) return;
  asked.add(key);
  const img = new Image();
  img.decoding = "async";
  if (later) img.fetchPriority = "low";   // behind whatever the page is showing now
  if (srcSet) { img.sizes = sizes ?? GRID_SIZES; img.srcset = srcSet; }
  img.src = src;
  img.decode?.().catch(() => {});
  kept.push(img);
}

/* "grid": what the Work page shows first (every project picture, and the social covers).
   "deep": what opening a project shows (the full pictures and the site captures). */
export function warmWork(level: "grid" | "deep" = "grid") {
  for (const [src, w, h] of Object.values(WORK_COVER)) warm(src, coverSet(src, w, h).srcSet);
  for (const s of Object.values(SOCIAL)) warm(s.cover.src);
  if (level === "grid") return;
  for (const [src, w, h] of Object.values(WORK_COVER)) warm(src, coverSet(src, w, h).srcSet, HERO_SIZES, true);
  for (const id of Object.keys(SITE_H)) warm(`/work/scroll/${id}.webp`, undefined, undefined, true);
}
