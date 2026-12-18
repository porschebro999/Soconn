/* The home sky follows the visitor's own clock (user ask 2026-12-15): the painted blue by day, the sunset version in
   the evening, the starlit one at night. <head> sets <html data-sky> before first paint (modeScript.ts), so the
   particles are the right colours from the start; swapSky() points the sky pictures at the same phase.
   Day 05:00–16:59, evening 17:00–19:59, night 20:00–04:59. ?sky=day|evening|night forces one, to check it. */
export type SkyPhase = "day" | "evening" | "night";
export const SKY_PHASE_JS =
  `(function(){var q=/[?&]sky=(day|evening|night)/.exec(location.search),h=new Date().getHours();` +
  `document.documentElement.dataset.sky=q?q[1]:h>=5&&h<17?"day":h>=17&&h<20?"evening":"night"})();`;
const SRC: Record<string, Record<SkyPhase, string>> = {
  sky: { day: "/hero/sky-blue.webp", evening: "/hero/sky-evening.webp", night: "/hero/sky-night.webp" },
  clouds: { day: "/hero/clouds-front-blue.webp", evening: "/hero/clouds-front-evening.webp", night: "/hero/clouds-front-night.webp" },
};
/* every sky picture and cloud bank (<img data-sky="sky|clouds">) under root shows the current phase: the same painting
   and the same front bank in every phase (user ask 2026-12-15), only their colours change */
export function swapSky(root: ParentNode) {
  const p = (document.documentElement.dataset.sky as SkyPhase) || "day";
  root.querySelectorAll<HTMLImageElement>("img[data-sky]").forEach((im) => {
    const want = SRC[im.dataset.sky!]?.[p];
    if (want && !im.src.endsWith(want)) im.src = want;
  });
}
