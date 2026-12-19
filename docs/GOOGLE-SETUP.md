# Google Calendar, Meet and Gmail for the website forms

When a visitor sends the **contact page booking**, the **home page form** or the **contact panel** form:

1. The call is put in the studio's Google Calendar with a Google Meet link. On the contact page this is the time the visitor picked. The other two forms don't ask for a time, so they get the first open slot (Mon–Fri, 11:00 am–3:30 pm IST, two hours' notice; set in `src/lib/booking.ts`).
2. Google emails the visitor the calendar invite with the Meet link.
3. Gmail sends the studio a structured email with every field, the time and the Meet link. Replying answers the visitor.
4. Gmail sends the visitor a confirmation with the time and the Meet link.

Without these settings the site falls back to Resend (`RESEND_API_KEY`), then to the visitor's own email app.

## Setup (about 10 minutes, once)

Sign in as the studio's Google account (soconnmain@gmail.com) for all of this. The calendar and the sender are whichever account approves step 4.

1. Go to https://console.cloud.google.com and create a project, for example "Soconn website".
2. **APIs & Services → Library**: enable **Google Calendar API** and **Gmail API**.
3. **APIs & Services → OAuth consent screen**: choose External, fill in the app name and emails, and add the studio account under **Test users**. Then **Publish app** (to "In production"). In "Testing" mode Google expires the refresh token after 7 days. Google shows an "unverified app" warning during step 4; continue past it, because you are the only one who signs in.
4. **APIs & Services → Credentials → Create credentials → OAuth client ID**: type **Web application**, authorised redirect URI `http://localhost:53682`. Copy the client ID and secret. Then, from the repo root:

   ```
   node scripts/google-auth.mjs YOUR_CLIENT_ID YOUR_CLIENT_SECRET
   ```

   Open http://localhost:53682, sign in as the studio account and allow calendar and Gmail send access. The terminal prints `GOOGLE_REFRESH_TOKEN=...`.
5. Put the values in `.env.local` (git ignores it) and in your host's environment variables (e.g. Vercel → Settings → Environment Variables):

   ```
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   GOOGLE_REFRESH_TOKEN=...
   # optional
   GOOGLE_CALENDAR_ID=primary
   CONTACT_TO=soconnmain@gmail.com
   ```

6. Restart the server and send one test booking with your own email.

Keep the secret and the token private. To revoke access: https://myaccount.google.com/permissions.
