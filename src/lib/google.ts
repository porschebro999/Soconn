/* Google Calendar + Gmail for /api/contact, straight over Google's REST APIs (no SDK).
   Set in .env.local (see docs/GOOGLE-SETUP.md; get the refresh token with `node scripts/google-auth.mjs`):
   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN for the studio's Google account,
   GOOGLE_CALENDAR_ID optional (default "primary").
   Server only: never import this into a client component. */

const env = (k: string) => (process.env[k] || "").trim();

export const googleReady = () => !!(env("GOOGLE_CLIENT_ID") && env("GOOGLE_CLIENT_SECRET") && env("GOOGLE_REFRESH_TOKEN"));

async function accessToken() {
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: env("GOOGLE_CLIENT_ID"),
      client_secret: env("GOOGLE_CLIENT_SECRET"),
      refresh_token: env("GOOGLE_REFRESH_TOKEN"),
      grant_type: "refresh_token",
    }),
  });
  if (!r.ok) throw new Error(`Google token ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return ((await r.json()) as { access_token: string }).access_token;
}

/* an event in the studio calendar with a Google Meet link; Google emails the invite (with the link) to every guest */
export async function bookMeet(o: { summary: string; description: string; start: number; end: number; guests: string[] }) {
  const token = await accessToken();
  const cal = encodeURIComponent(process.env.GOOGLE_CALENDAR_ID || "primary");
  const r = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${cal}/events?conferenceDataVersion=1&sendUpdates=all`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      summary: o.summary,
      description: o.description,
      start: { dateTime: new Date(o.start).toISOString(), timeZone: "Asia/Kolkata" },
      end: { dateTime: new Date(o.end).toISOString(), timeZone: "Asia/Kolkata" },
      attendees: o.guests.map((email) => ({ email })),
      conferenceData: { createRequest: { requestId: crypto.randomUUID(), conferenceSolutionKey: { type: "hangoutsMeet" } } },
      reminders: { useDefault: true },
    }),
  });
  if (!r.ok) throw new Error(`Google Calendar ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const ev = (await r.json()) as { hangoutLink?: string; htmlLink?: string };
  return { meet: ev.hangoutLink || "", link: ev.htmlLink || "" };
}

const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64");
const header = (s: string) => `=?UTF-8?B?${b64(s)}?=`; // subjects carry ·, –, ₹

/* one HTML email (with a plain-text part) from the studio's Gmail */
export async function sendGmail(o: { to: string; subject: string; html: string; text: string; replyTo?: string }) {
  const token = await accessToken();
  const cut = `sc${Date.now().toString(36)}`;
  const mime = [
    `To: ${o.to}`,
    `Subject: ${header(o.subject)}`,
    ...(o.replyTo ? [`Reply-To: ${o.replyTo}`] : []),
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${cut}"`,
    "",
    `--${cut}`, "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", b64(o.text),
    `--${cut}`, "Content-Type: text/html; charset=UTF-8", "Content-Transfer-Encoding: base64", "", b64(o.html),
    `--${cut}--`,
  ].join("\r\n");
  const r = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ raw: Buffer.from(mime, "utf8").toString("base64url") }),
  });
  if (!r.ok) throw new Error(`Gmail ${r.status}: ${(await r.text()).slice(0, 300)}`);
}

/* the structured email: a title, then sections of label / value rows, in the brand's paper and ink */
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
export type Section = { title: string; rows: [string, string][] };
export function mailHtml(title: string, intro: string, sections: Section[]) {
  const value = (v: string) => (/^https?:\/\//.test(v) ? `<a href="${esc(v)}" style="color:#2F55FF">${esc(v)}</a>` : esc(v).replace(/\n/g, "<br>"));
  const block = (s: Section) =>
    `<tr><td colspan="2" style="padding:22px 0 6px;font:11px/1.5 Menlo,monospace;letter-spacing:.1em;text-transform:uppercase;color:#6E6E73">${esc(s.title)}</td></tr>` +
    s.rows.map(([k, v]) => `<tr><td style="padding:8px 16px 8px 0;border-top:1px solid #E7E7E3;color:#6E6E73;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:8px 0;border-top:1px solid #E7E7E3;color:#111">${value(v || "-")}</td></tr>`).join("");
  return `<!doctype html><html><body style="margin:0;background:#F3F3F1;padding:24px 12px;font:15px/1.6 -apple-system,Segoe UI,Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" style="max-width:620px;margin:0 auto;background:#fff;border-radius:20px;padding:28px 32px"><tr><td>
<div style="font:400 30px/1 Georgia,serif;letter-spacing:-.03em;color:#111">Soconn.</div>
<h1 style="font:400 24px/1.2 Georgia,serif;color:#111;margin:22px 0 6px">${esc(title)}</h1>
<p style="margin:0;color:#6E6E73">${esc(intro)}</p>
<table role="presentation" width="100%" style="border-collapse:collapse;font-size:14px">${sections.map(block).join("")}</table>
</td></tr></table></body></html>`;
}
export const mailText = (title: string, sections: Section[]) =>
  [title, ...sections.map((s) => `${s.title.toUpperCase()}\n${s.rows.map(([k, v]) => `${k}: ${v || "-"}`).join("\n")}`)].join("\n\n");
