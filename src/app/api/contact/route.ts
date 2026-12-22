/* Contact endpoint. Two kinds of message:
   - a call request from the /contact page ({ kind: "call" }): a day and time, the brief and the details,
     checked with the same rules as the page (src/lib/booking.ts);
   - an enquiry from the contact panel and the home page's form: name, phone, email, interests, message.
     These don't ask for a time, so the call goes in the first open slot (booking.ts nextSlot).
   With Google set up (src/lib/google.ts): the call is put in the studio's Google Calendar with a Meet link and the
   visitor as a guest (Google sends them the invite), then Gmail sends the studio the details and the visitor a
   confirmation, both with the Meet link. Otherwise it sends the studio a plain email through Resend when
   RESEND_API_KEY is set. With neither it answers { fallback: true } and the page offers the visitor their own email. */
import { NextResponse } from "next/server";
import { CONTACT } from "@/lib/content";
import { budgetLabel, callLabel, endOf, methodLabel, nextSlot, serviceOf, slotMs, subjectOf, textOf, validate } from "@/lib/booking";
import { bookMeet, googleReady, mailHtml, mailText, sendGmail, type Section } from "@/lib/google";

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const STUDIO = () => process.env.CONTACT_TO || CONTACT.email;

async function resend(subject: string, text: string, replyTo: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ fallback: true }, { status: 503 });
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || "Soconn Website <onboarding@resend.dev>",
      to: [STUDIO()],
      reply_to: replyTo,
      subject,
      text,
    }),
  });
  if (!r.ok) return NextResponse.json({ error: "Could not send" }, { status: 502 });
  return NextResponse.json({ ok: true });
}

type Visit = { name: string; organisation?: string; email: string; subject: string; text: string; day: string; time: string; sections: Section[] };

/* calendar first (so the emails can carry the Meet link), then the two emails; Resend if Google fails */
async function viaGoogle(v: Visit) {
  const when = callLabel(v.day, v.time);
  const org = v.organisation?.trim();
  const summary = org ? `Soconn × ${org} (${v.name})` : `Soconn × ${v.name}`;
  let meet = "";
  try {
    ({ meet } = await bookMeet({
      summary,
      description: `${v.text}\n\nBooked from the Soconn Media website.`,
      start: slotMs(v.day, v.time),
      end: slotMs(v.day, endOf(v.time)),
      guests: [v.email, ...(STUDIO() !== CONTACT.email ? [STUDIO()] : [])],
    }));
  } catch (e) { console.error(e); }
  const call: Section = { title: "The call", rows: [["When", when], ["Google Meet", meet || "Not created: send the visitor a link"]] };
  try {
    await sendGmail({
      to: STUDIO(), replyTo: v.email, subject: v.subject,
      html: mailHtml(v.subject, `From the Soconn Media website. ${meet ? "It is in the calendar with a Meet link, and the visitor has the invite." : ""}`, [call, ...v.sections]),
      text: mailText(v.subject, [call, ...v.sections]),
    });
  } catch (e) {
    console.error(e);
    return resend(v.subject, `${v.text}\n\nCall: ${when}${meet ? `\nGoogle Meet: ${meet}` : ""}`, v.email);
  }
  const mine: Section[] = [{ title: "Your call", rows: [["When", when], ...(meet ? [["Google Meet", meet] as [string, string]] : [])] }];
  const hi = `Thanks, ${v.name.split(" ")[0]}. We have your message and we have read it.`;
  await sendGmail({
    to: v.email, replyTo: STUDIO(), subject: `Your call with Soconn: ${when}`,
    html: mailHtml("Your call with Soconn", `${hi} ${meet ? "The calendar invite is in your inbox too." : "We will send the link before the call."} Need another time? Reply to this email.`, mine),
    text: mailText(`${hi} Need another time? Reply to this email.`, mine),
  }).catch((e) => console.error(e)); // the studio already has it; a lost confirmation must not fail the form
  return NextResponse.json({ ok: true, when, meet });
}

export async function POST(req: Request) {
  let data: Record<string, unknown>;
  try { data = await req.json(); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); }
  if (!data || typeof data !== "object") return NextResponse.json({ error: "Bad request" }, { status: 400 }); // "null" is valid JSON

  if (data.kind === "call") {
    if (data.website) return NextResponse.json({ ok: true }); // a hidden field only bots fill in
    const { data: d, errors } = validate(data, Date.now());
    if (!d) return NextResponse.json({ errors }, { status: 400 });
    const subject = subjectOf(d);
    if (googleReady()) {
      return viaGoogle({
        name: d.name, organisation: d.organisation, email: d.email, subject, text: textOf(d), day: d.day, time: d.time,
        sections: [
          { title: "How", rows: [["Method", methodLabel(d.method)], ...(d.method === "phone" ? [["Call them on", `${d.code} ${d.phone}`] as [string, string]] : [])] },
          { title: "The project", rows: [["Interested in", d.services.join(", ")], ...d.services.map((sv) => [`Budget: ${sv}`, `${budgetLabel(sv, d.budget[sv])} (${serviceOf(sv)?.per})`] as [string, string]), ["The idea", d.message]] },
          { title: "Who", rows: [["Name", d.name], ["Business", d.organisation], ["Email", d.email], ["Phone", `${d.code} ${d.phone}`]] },
        ],
      });
    }
    return resend(subject, `${textOf(d)}\n\nSent from the contact page of the Soconn Media website. Confirm the time by replying.`, d.email);
  }

  const name = clean(data.name, 120), phone = clean(data.phone, 40), email = clean(data.email, 200);
  const interest = Array.isArray(data.interest) ? data.interest.filter((x): x is string => typeof x === "string").map((x) => x.slice(0, 60)).slice(0, 6) : [];
  const message = clean(data.message, 2000);
  if (name.length < 2 || phone.replace(/\D/g, "").length < 10 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please check the form fields." }, { status: 422 });
  }
  const subject = `New project enquiry from ${name}`;
  const text = `Name: ${name}\nPhone: ${phone}\nEmail: ${email}\nInterested in: ${interest.join(", ") || "-"}\n\n${message || "(no message)"}`;
  const slot = nextSlot(Date.now());
  if (googleReady() && slot) {
    return viaGoogle({
      name, email, subject, text, ...slot,
      sections: [
        { title: "The project", rows: [["Interested in", interest.join(", ")], ["Message", message]] },
        { title: "Who", rows: [["Name", name], ["Email", email], ["Phone", phone]] },
      ],
    });
  }
  return resend(subject, `${text}\n\nSent from the contact form on the Soconn Media website.`, email);
}
