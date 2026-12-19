/* Each inner page's place (user ask 2026-12-10): the picture the page transition wipes in, which then becomes the
   background of that page's opening card (after avivashishta.com, where the transition's picture shrinks into the page).
   Let's talk is Mumbai (Marine Drive), Our work Bengaluru (Vidhana Soudha), About Delhi (India Gate),
   What we do and its pillar pages Ahmedabad (Atal Bridge on the Sabarmati). */
export type Place = { img: string; spot: string; city: string };

export const PLACES: Record<string, Place> = {
  "/contact": { img: "/hero/marine-drive.webp", spot: "Marine Drive · 18.94° N, 72.82° E", city: "Mumbai" },
  "/work": { img: "/hero/bengaluru.webp", spot: "Vidhana Soudha · 12.98° N, 77.59° E", city: "Bengaluru" },
  "/about": { img: "/hero/delhi.webp", spot: "India Gate · 28.61° N, 77.23° E", city: "Delhi" },
  "/services": { img: "/hero/ahmedabad.webp", spot: "Atal Bridge, Sabarmati · 23.03° N, 72.58° E", city: "Ahmedabad" },
};

/* the place for a path: its own, or its section's (/services/brand-creative is Ahmedabad too) */
export const placeOf = (path: string): Place | undefined =>
  PLACES[path.replace(/\/+$/, "")] ?? PLACES["/" + path.split("/")[1]];
