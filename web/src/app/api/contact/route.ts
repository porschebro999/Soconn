/* Contact form endpoint. Sends the enquiry to the studio inbox through Resend when RESEND_API_KEY
   is set (CONTACT_FROM optional, e.g. "Soconn Website <hello@yourdomain.com>").
   Without a key it answers { fallback: true } and the form opens the visitor's email app instead. */
import { NextResponse } from "next/server";
import { CONTACT } from "@/lib/content";

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let data: Record<string, unknown>;
  try { data = await req.json(); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); }
  const name = clean(data.name, 120), phone = clean(data.phone, 40), email = clean(data.email, 200);
  const interest = Array.isArray(data.interest) ? data.interest.filter((x): x is string => typeof x === "string").map((x) => x.slice(0, 60)).slice(0, 6) : [];
  const message = clean(data.message, 2000);
  if (name.length < 2 || phone.replace(/\D/g, "").length < 10 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please check the form fields." }, { status: 422 });
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ fallback: true }, { status: 503 });

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || "Soconn Website <onboarding@resend.dev>",
      to: [process.env.CONTACT_TO || CONTACT.email],
      reply_to: email,
      subject: `New project enquiry from ${name}`,
      text: `Name: ${name}\nPhone: ${phone}\nEmail: ${email}\nInterested in: ${interest.join(", ") || "-"}\n\n${message || "(no message)"}\n\nSent from the contact form on the Soconn Media website.`,
    }),
  });
  if (!r.ok) return NextResponse.json({ error: "Could not send" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
