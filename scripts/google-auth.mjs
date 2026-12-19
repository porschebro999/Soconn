// One-time: get the GOOGLE_REFRESH_TOKEN for the studio's Google account (docs/GOOGLE-SETUP.md, step 4).
// Run from the repo root: node scripts/google-auth.mjs CLIENT_ID CLIENT_SECRET
// It opens a page on http://localhost:53682, you sign in to Google there and allow access, and it prints the token.
import http from "node:http";

const [id, secret] = process.argv.slice(2);
if (!id || !secret) { console.log("Usage: node scripts/google-auth.mjs CLIENT_ID CLIENT_SECRET"); process.exit(1); }
const redirect = "http://localhost:53682";
const scope = "https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/gmail.send";
const url = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({ client_id: id, redirect_uri: redirect, response_type: "code", scope, access_type: "offline", prompt: "consent" })}`;

http.createServer(async (req, res) => {
  const code = new URL(req.url, redirect).searchParams.get("code");
  if (!code) { res.writeHead(302, { Location: url }).end(); return; }
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, client_id: id, client_secret: secret, redirect_uri: redirect, grant_type: "authorization_code" }),
  });
  const j = await r.json();
  res.end(j.refresh_token ? "Done. Go back to the terminal." : "No refresh token came back. See the terminal.");
  console.log(j.refresh_token ? `\nGOOGLE_REFRESH_TOKEN=${j.refresh_token}\n\nPut that line in .env.local. Keep it secret.` : j);
  process.exit(0);
}).listen(53682, () => console.log(`Open ${redirect} in your browser and sign in with the studio's Google account.`));
