# Soconn Media website

The studio site for Soconn Media: Next.js 15 (App Router), React 19, TypeScript, three.js for the meadow and hero
scenes, GSAP + Lenis for motion.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start    # serve the build
npm run lint
```

The contact forms book a Google Calendar call with a Meet link and send Gmail confirmations. They need Google
credentials in `.env.local` (git ignores it): see [docs/GOOGLE-SETUP.md](docs/GOOGLE-SETUP.md).

## Layout

```
src/
  app/              routes (App Router): /, /services, /services/[slug], /work, /about, /contact, /play, /api/contact
                    plus the global styles: system.css holds the --sc-* colour, type and spacing tokens
  components/       one folder per page (home, services, work, about, contact, play, hero) and ui/ for shared pieces;
                    Header, Footer, PageOpen and the other site-wide components sit at the top level
  lib/              data and helpers: content.ts (the site's copy), Google booking, gsap setup, theme
public/             images, video and fonts served as-is
scripts/            one-off tools (google-auth.mjs gets the Google refresh token)
docs/               DESIGN-RULES.md, GOOGLE-SETUP.md, and brand/ (the brand kit PDF, its HTML source and fonts)
```

## Rules for changes

- Colours, type sizes and spacing come only from the `--sc-*` tokens in `src/app/system.css` and the brand kit's
  type roles (`docs/brand/Soconn-Brand-Kit.pdf`). See `docs/DESIGN-RULES.md`.
- `src/lib/content.ts` holds real information only.
- Header and footer are the same on every page; phones and tablets behave like desktop.
