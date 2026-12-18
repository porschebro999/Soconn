/* The contact page's call booking (after theflohstudio's contact page): options and rules shared by the page
   (browser) and /api/contact (server), so both always agree on what is valid. Call times are India time
   (Asia/Kolkata, UTC+5:30, no daylight saving), whatever the visitor's own time zone.
   CALL holds the studio's calling hours: Monday to Friday, 11:00 am to the last call at 3:30 pm, 30 minutes,
   two hours' notice. Change them here and the calendar, the checks and the email all follow. */
import { CONTACT } from "./content";

/* What a visitor can ask for: Soconn's services, grouped under the four pillars (each chip in its pillar's colour),
   and each with its own budget ranges, in rupees. The ranges are placeholders set against Indian agency prices in
   2026 (the website ranges are theflohstudio's own); change them here and the form, the checks and the email follow.
   `per` says what a range covers: one project, or one month. */
type Range = { id: string; label: string };
const r = (...labels: string[]): Range[] => labels.map((label, i) => ({ id: String(i + 1), label }));
export type Service = { id: string; label: string; world?: string; per: string; budgets: Range[] };
export const SERVICES: Service[] = [
  { id: "Brand identity", label: "Brand identity", world: "brand", per: "one project",
    budgets: r("₹25,000 – ₹50,000", "₹50,000 – ₹1,00,000", "₹1,00,000 – ₹2,00,000", "₹2,00,000 and more") },
  { id: "Campaign & content creative", label: "Campaign & content creative", world: "brand", per: "one campaign",
    budgets: r("₹20,000 – ₹40,000", "₹40,000 – ₹80,000", "₹80,000 – ₹1,50,000", "₹1,50,000 and more") },
  { id: "Social media", label: "Social media", world: "marketing", per: "a month",
    budgets: r("₹15,000 – ₹30,000", "₹30,000 – ₹60,000", "₹60,000 – ₹1,00,000", "₹1,00,000 and more") },
  { id: "Performance ads", label: "Performance ads", world: "marketing", per: "a month, ad spend apart",
    budgets: r("₹15,000 – ₹30,000", "₹30,000 – ₹60,000", "₹60,000 – ₹1,00,000", "₹1,00,000 and more") },
  { id: "Website", label: "Website", world: "digital", per: "one project",
    budgets: r("₹20,000 – ₹40,000", "₹40,000 – ₹70,000", "₹70,000 – ₹1,00,000", "₹1,00,000 and more") },
  { id: "E-commerce store", label: "E-commerce store", world: "digital", per: "one project",
    budgets: r("₹40,000 – ₹80,000", "₹80,000 – ₹1,50,000", "₹1,50,000 – ₹3,00,000", "₹3,00,000 and more") },
  { id: "SEO", label: "SEO", world: "digital", per: "a month",
    budgets: r("₹10,000 – ₹25,000", "₹25,000 – ₹50,000", "₹50,000 – ₹1,00,000", "₹1,00,000 and more") },
  { id: "AI assistant", label: "AI assistant", world: "ai", per: "one build",
    budgets: r("₹35,000 – ₹75,000", "₹75,000 – ₹1,50,000", "₹1,50,000 – ₹3,00,000", "₹3,00,000 and more") },
  { id: "Automation & dashboards", label: "Automation & dashboards", world: "ai", per: "one build",
    budgets: r("₹30,000 – ₹60,000", "₹60,000 – ₹1,20,000", "₹1,20,000 – ₹2,50,000", "₹2,50,000 and more") },
  { id: "Not sure yet", label: "Not sure yet", per: "in all",
    budgets: r("₹25,000 – ₹50,000", "₹50,000 – ₹1,00,000", "₹1,00,000 – ₹2,50,000", "₹2,50,000 and more") },
];
export const serviceOf = (id: string) => SERVICES.find((x) => x.id === id);
export const budgetLabel = (service: string, id: string) => serviceOf(service)?.budgets.find((b) => b.id === id)?.label || "";

export const METHODS = [
  { id: "meet", label: "Google Meet" },
  { id: "phone", label: "Phone call" },
];

export const CALL = {
  minutes: 30,
  zone: "Asia/Kolkata",
  slots: ["11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30"],
  leadMinutes: 120,
};

export const PHONE_CODES = ["+91", "+1", "+44", "+61", "+971", "+65", "+49", "+33", "+81", "+966", "+974", "+64"];

const IST = 330 * 60000;
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const pad = (n: number) => String(n).padStart(2, "0");
const keyOf = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;

/* the UTC instant of a slot: day "2026-11-12", time "11:30", both in India time */
export function slotMs(day: string, time: string) {
  const [y, m, d] = day.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  return Date.UTC(y, m - 1, d, hh, mm) - IST;
}
export function todayKey(now: number) {
  const t = new Date(now + IST);
  return keyOf(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
}
const weekday = (key: string) => { const [y, m, d] = key.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
export const isWeekday = (key: string) => { const w = weekday(key); return w >= 1 && w <= 5; };
export const isOpen = (day: string, time: string, now: number) => slotMs(day, time) - now >= CALL.leadMinutes * 60000;

export type SlotState = "open" | "past";
export const slotsOf = (day: string, now: number) => CALL.slots.map((t) => ({ t, state: (isOpen(day, t, now) ? "open" : "past") as SlotState }));

/* a weekday, from today on, with a time still free of the notice period */
export function dayOf(day: string, now: number): "open" | "closed" | "out" | "full" {
  if (!isWeekday(day)) return "closed";
  if (day < todayKey(now)) return "out";
  return slotsOf(day, now).some((s) => s.state === "open") ? "open" : "full";
}

/* the first open slot from now on (for the forms that don't ask for a time): { day, time } */
export function nextSlot(now: number) {
  for (let i = 0, t = now; i < 21; i++, t += 86400000) {
    const day = todayKey(t), time = slotsOf(day, now).find((s) => s.state === "open")?.t;
    if (isWeekday(day) && time) return { day, time };
  }
  return null;
}

/* the weeks of a month for the calendar grid, Monday first; null for the blanks */
export function monthGrid(y: number, m: number) {
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const len = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (string | null)[] = Array((first + 6) % 7).fill(null);
  for (let d = 1; d <= len; d++) cells.push(keyOf(y, m, d));
  while (cells.length % 7) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}
export const monthKey = (key: string) => key.slice(0, 7);
export const monthLabel = (mk: string) => { const [y, m] = mk.split("-").map(Number); return `${MONTHS[m - 1]} ${y}`; };
export function shiftMonth(mk: string, by: number) {
  const [y, m] = mk.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + by, 1));
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;
}

/* "14:30" -> "2:30 pm" */
export function timeLabel(time: string) {
  const [h, m] = time.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${pad(m)} ${h < 12 ? "am" : "pm"}`;
}
export function endOf(time: string) {
  const [h, m] = time.split(":").map(Number);
  const t = h * 60 + m + CALL.minutes;
  return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
}
/* "2026-11-12" -> "Thursday 12 November 2026" / short: "Thu 12 Nov" */
export function dayLabel(day: string, short = false) {
  const [y, m, d] = day.split("-").map(Number);
  const w = WEEKDAYS[weekday(day)];
  return short ? `${w.slice(0, 3)} ${d} ${MONTHS[m - 1].slice(0, 3)}` : `${w} ${d} ${MONTHS[m - 1]} ${y}`;
}
export const callLabel = (day: string, time: string) => `${dayLabel(day)}, ${timeLabel(time)} – ${timeLabel(endOf(time))} IST`;

/* the form's three steps and the fields each one asks for */
export const STEPS = [
  { id: "time", label: "Pick a time", fields: ["day", "time"] },
  { id: "brief", label: "Your brief", fields: ["services", "budget", "message"] },
  { id: "details", label: "Your details", fields: ["method", "name", "organisation", "email", "phone"] },
];
export const stepOf = (field: string) => STEPS.findIndex((st) => st.fields.includes(field)) + 1;

export type Booking = {
  day: string; time: string; services: string[]; budget: Record<string, string>; message: string; method: string;
  name: string; organisation: string; email: string; code: string; phone: string;
};
export type Errors = Partial<Record<keyof Booking, string>>;

const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i;
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const cleanLong = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\r\n?/g, "\n").trim().slice(0, max) : "");

/* checks a booking: { data } tidied, or { errors } keyed by field with messages ready to show */
export function validate(input: Record<string, unknown> | null | undefined, now: number): { data?: Booking; errors?: Errors } {
  const i = input ?? {};
  const data: Booking = {
    day: clean(i.day, 10),
    time: clean(i.time, 5),
    services: Array.isArray(i.services) ? i.services.filter((s): s is string => SERVICES.some((x) => x.id === s)) : [],
    budget: {},
    message: cleanLong(i.message, 4000),
    method: METHODS.some((m) => m.id === i.method) ? (i.method as string) : "",
    name: clean(i.name, 80),
    organisation: clean(i.organisation, 120),
    email: clean(i.email, 160).toLowerCase(),
    code: PHONE_CODES.includes(i.code as string) ? (i.code as string) : "+91",
    phone: clean(i.phone, 24).replace(/[^\d\s-]/g, ""),
  };
  // one range for each service asked for
  const b = (i.budget && typeof i.budget === "object" ? i.budget : {}) as Record<string, unknown>;
  data.services.forEach((sv) => { const v = b[sv]; if (typeof v === "string" && budgetLabel(sv, v)) data.budget[sv] = v; });
  const errors: Errors = {};
  const okDay = /^\d{4}-\d{2}-\d{2}$/.test(data.day) && !["closed", "out"].includes(dayOf(data.day, now));
  if (!okDay) errors.day = "Please pick a day.";
  else if (!CALL.slots.includes(data.time) || !isOpen(data.day, data.time, now)) errors.time = "Please pick a time.";
  if (!data.services.length) errors.services = "Pick at least one.";
  else if (data.services.some((sv) => !data.budget[sv])) errors.budget = data.services.length > 1 ? "Pick the closest range for each." : "Pick the closest range.";
  if (data.message.length < 10) errors.message = "A sentence or two is enough to start.";
  if (!data.method) errors.method = "Google Meet or a phone call?";
  const digits = data.phone.replace(/\D/g, "");
  if (data.name.length < 2) errors.name = "Please tell us your name.";
  if (data.organisation.length < 2) errors.organisation = "Please add your business’s name.";
  if (!EMAIL_RE.test(data.email)) errors.email = "Please enter an email address we can reply to.";
  if (!digits) errors.phone = "Please add a phone number.";
  else if (digits.length < 6 || digits.length > 15) errors.phone = "That number looks too short or too long.";
  return Object.keys(errors).length ? { errors } : { data };
}

export const methodLabel = (id: string) => METHODS.find((m) => m.id === id)?.label || "";

/* the message, in the order the studio reads it: the call, the project, the person */
export const subjectOf = (d: Booking) => `Call request: ${dayLabel(d.day, true)}, ${timeLabel(d.time)} IST · ${d.name} (${d.organisation})`;
export const textOf = (d: Booking) =>
  [
    `THE CALL\nWhen: ${callLabel(d.day, d.time)}\nHow: ${methodLabel(d.method)}${d.method === "phone" ? `\nCall them on: ${d.code} ${d.phone}` : ""}`,
    `THE PROJECT\nInterested in: ${d.services.join(", ")}\nBudget:\n${d.services.map((sv) => `  ${sv}: ${budgetLabel(sv, d.budget[sv])} (${serviceOf(sv)?.per})`).join("\n")}\nThe idea:\n${d.message}`,
    `WHO\nName: ${d.name}\nBusiness: ${d.organisation}\nEmail: ${d.email}\nPhone: ${d.code} ${d.phone}`,
  ].join("\n\n");

/* when the page cannot send it: the same message, ready to send from Gmail */
export const gmailDraft = (d: Booking) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT.email)}&su=${encodeURIComponent(subjectOf(d))}&body=${encodeURIComponent(textOf(d) + "\n")}`;
