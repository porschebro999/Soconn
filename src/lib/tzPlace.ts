/* Where a visitor roughly is, from their browser's time zone alone (no location permission, nothing sent anywhere):
   used by the globe on /services to draw a line from the studio to them. Coordinates are the zone's main city. */
const ZONES: Record<string, [string, number, number]> = {
  "America/New_York": ["New York", 40.71, -74.01], "America/Chicago": ["Chicago", 41.88, -87.63],
  "America/Denver": ["Denver", 39.74, -104.99], "America/Phoenix": ["Phoenix", 33.45, -112.07],
  "America/Los_Angeles": ["Los Angeles", 34.05, -118.24], "America/Toronto": ["Toronto", 43.65, -79.38],
  "America/Vancouver": ["Vancouver", 49.28, -123.12], "America/Mexico_City": ["Mexico City", 19.43, -99.13],
  "America/Sao_Paulo": ["São Paulo", -23.55, -46.63], "America/Argentina/Buenos_Aires": ["Buenos Aires", -34.6, -58.38],
  "America/Bogota": ["Bogotá", 4.71, -74.07], "America/Lima": ["Lima", -12.05, -77.04], "America/Santiago": ["Santiago", -33.45, -70.67],
  "Europe/London": ["London", 51.51, -0.13], "Europe/Dublin": ["Dublin", 53.35, -6.26], "Europe/Paris": ["Paris", 48.86, 2.35],
  "Europe/Berlin": ["Berlin", 52.52, 13.4], "Europe/Madrid": ["Madrid", 40.42, -3.7], "Europe/Rome": ["Rome", 41.9, 12.5],
  "Europe/Amsterdam": ["Amsterdam", 52.37, 4.9], "Europe/Brussels": ["Brussels", 50.85, 4.35], "Europe/Zurich": ["Zurich", 47.38, 8.54],
  "Europe/Vienna": ["Vienna", 48.21, 16.37], "Europe/Stockholm": ["Stockholm", 59.33, 18.07], "Europe/Oslo": ["Oslo", 59.91, 10.75],
  "Europe/Copenhagen": ["Copenhagen", 55.68, 12.57], "Europe/Helsinki": ["Helsinki", 60.17, 24.94], "Europe/Warsaw": ["Warsaw", 52.23, 21.01],
  "Europe/Prague": ["Prague", 50.08, 14.44], "Europe/Lisbon": ["Lisbon", 38.72, -9.14], "Europe/Athens": ["Athens", 37.98, 23.73],
  "Europe/Istanbul": ["Istanbul", 41.01, 28.98], "Europe/Moscow": ["Moscow", 55.76, 37.62], "Europe/Kyiv": ["Kyiv", 50.45, 30.52],
  "Europe/Kiev": ["Kyiv", 50.45, 30.52], "Asia/Dubai": ["Dubai", 25.2, 55.27], "Asia/Riyadh": ["Riyadh", 24.71, 46.68],
  "Asia/Qatar": ["Doha", 25.29, 51.53], "Asia/Kuwait": ["Kuwait City", 29.38, 47.99], "Asia/Bahrain": ["Manama", 26.23, 50.59],
  "Asia/Muscat": ["Muscat", 23.59, 58.41], "Asia/Karachi": ["Karachi", 24.86, 67.01], "Asia/Dhaka": ["Dhaka", 23.81, 90.41],
  "Asia/Kathmandu": ["Kathmandu", 27.72, 85.32], "Asia/Colombo": ["Colombo", 6.93, 79.86], "Asia/Singapore": ["Singapore", 1.35, 103.82],
  "Asia/Kuala_Lumpur": ["Kuala Lumpur", 3.14, 101.69], "Asia/Bangkok": ["Bangkok", 13.76, 100.5], "Asia/Jakarta": ["Jakarta", -6.21, 106.85],
  "Asia/Manila": ["Manila", 14.6, 120.98], "Asia/Ho_Chi_Minh": ["Ho Chi Minh City", 10.82, 106.63], "Asia/Hong_Kong": ["Hong Kong", 22.32, 114.17],
  "Asia/Shanghai": ["Shanghai", 31.23, 121.47], "Asia/Taipei": ["Taipei", 25.03, 121.57], "Asia/Seoul": ["Seoul", 37.57, 126.98],
  "Asia/Tokyo": ["Tokyo", 35.68, 139.69], "Asia/Tehran": ["Tehran", 35.69, 51.39], "Asia/Jerusalem": ["Jerusalem", 31.77, 35.21],
  "Africa/Cairo": ["Cairo", 30.04, 31.24], "Africa/Lagos": ["Lagos", 6.52, 3.38], "Africa/Nairobi": ["Nairobi", -1.29, 36.82],
  "Africa/Johannesburg": ["Johannesburg", -26.2, 28.05], "Africa/Casablanca": ["Casablanca", 33.57, -7.59],
  "Australia/Sydney": ["Sydney", -33.87, 151.21], "Australia/Melbourne": ["Melbourne", -37.81, 144.96],
  "Australia/Brisbane": ["Brisbane", -27.47, 153.03], "Australia/Perth": ["Perth", -31.95, 115.86], "Pacific/Auckland": ["Auckland", -36.85, 174.76],
};
/* a zone not in the list: its region's middle, named after the zone's own city */
const REGIONS: Record<string, [number, number]> = {
  Europe: [50, 10], Asia: [30, 100], Africa: [5, 20], America: [15, -80], Australia: [-25, 134], Pacific: [-15, -170], Atlantic: [30, -30], Indian: [-10, 75],
};

export type Here = { city: string; lat: number; lon: number; india: boolean; exact: boolean } | null;

export function visitorPlace(): Here {
  let tz = "";
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { return null; }
  if (tz === "Asia/Kolkata" || tz === "Asia/Calcutta") return { city: "India", lat: 21, lon: 78, india: true, exact: false };
  const z = ZONES[tz];
  if (z) return { city: z[0], lat: z[1], lon: z[2], india: false, exact: true };
  const [region, ...rest] = tz.split("/");
  const r = REGIONS[region];
  if (!r || !rest.length) return null;
  return { city: rest[rest.length - 1].replace(/_/g, " "), lat: r[0], lon: r[1], india: false, exact: false };
}

/* great-circle distance, km */
export function km(a: [number, number], b: [number, number]) {
  const rad = Math.PI / 180, dLat = (b[0] - a[0]) * rad, dLon = (b[1] - a[1]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
