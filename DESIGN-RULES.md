# Soconn site: design rules

Taken from five reference sites the team recorded on 10 December 2026:

- Verum (vrmstudio.ro)
- Aviv Ashishta (avivashishta.com)
- Evolve (madeinevolve.com)
- DZINR (dzinrstudio.com)
- ASAP (asapiece.com)

All five change content, imagery and even colour from page to page, yet still feel like one place. These rules are how this site does the same. Colour, type and spacing come from the `--sc-*` tokens in `web/src/app/system.css`; nothing here adds new values.

## Why the references feel continuous

1. **Every page opens the same way.**
   - DZINR puts the page name huge at the left ("Services", "Our Work", "About us") with a small descriptor, coordinates and an arrow at the right.
   - Aviv opens Build, Brand and Learn with the same painted-sky card.
   - Once a visitor has learned the opening, every page is instantly readable. This is the *serial position effect*: the first thing on a page anchors the memory of it.
2. **Every page closes the same way.** DZINR ends every page with the same line, a "Let's talk" bar and a giant wordmark. Verum ends every page on the same gradient footer. The end of the page is where people decide to make contact. If the close never changes, nobody has to search for it. This is the *peak–end rule* (Kahneman): the end colours the memory of the whole visit.
3. **Few type voices, strictly kept.**
   - Every reference uses at most two families: a display voice and a small technical voice for labels.
   - Ours is Instrument Serif for everything that reads, and Geist Mono only for tiny uppercase labels, numbers in brackets and coordinates.
   - Sizes come only from the scale (`--sc-t-*`).
4. **One grid, one gutter, one rhythm.**
   - Content sits on the same 12-column grid, inset by `--sc-gutter`. Framed surfaces are inset by `--sc-frame` and use `--sc-radius`.
   - Sections are separated by `--sc-section`.
   - Gestalt *proximity* and *common region*: the same distances mean the same relationships on every page.
5. **Numbered, indexed content.**
   - Services, work and steps are numbered (01, 02…), with a small mono index that tracks where you are (DZINR's mini index; Evolve's tab row).
   - Numbers turn a long page into a map. This is *chunking* (Miller): four to six chunks per section.
6. **Colour is a signal, not decoration.**
   - Each page keeps the paper/ink base. One accent per pillar ("world" colours in `lib/worlds.ts`) marks the part of the business a page or row belongs to.
   - Evolve keeps deep red and grey on every page. Verum keeps black, with one gradient per page.
   - *Von Restorff*: an accent only stands out if it is rare.
7. **One motion grammar.**
   - Pinned, scrubbed scenes for the one big idea on a page.
   - Everything else uses the same reveal: lines rise from a mask with `--sc-out` easing.
   - The page transition is the city card.
   - Motion that repeats becomes part of the brand (*Jakob's law* inside our own site: people expect our pages to behave like our other pages).
8. **Big statements set the tone; small type does the work.**
   - Evolve and Verum put one caps statement over full-bleed media; the detail sits in small columns beside it.
   - Contrast of scale is the hierarchy, so there are never three competing sizes in one view (*Hick's law*: fewer equal choices, faster decisions).
9. **Real work, shown large.** ASAP and Verum show work full-bleed or in a strict grid, with hover video. No stock where we have our own; no claims we can't show.
10. **One call to action, the same everywhere.** "Let's talk" in the header and in the closing band. Same words, same place, same pill (*consistency and standards*, Nielsen's fourth heuristic).

## The page skeleton (every page)

| # | Block | Rule |
|---|-------|------|
| 0 | Header | Wordmark left, links and the "Let's talk" pill right. The same on every page. |
| 1 | Opening | The painted sky card (`SkyFrame`), inset by `--sc-frame`. Inside it: the page name in `--sc-t-display`, bottom-left; a one-sentence descriptor and the city's coordinates in mono, bottom-right; an arrow down. Its height is always 100svh minus the frame. |
| 2 | Statement | One `--sc-t-statement` paragraph on paper that says what the page is for. Key words carry a superscript number linking to the rows below. |
| 3 | Index | The page's numbered content (services, projects, steps, people). Mono index on the left, serif titles, media on the right. |
| 4 | Depth | The page's one pinned scene, if it has one. |
| 5 | Proof | Work or clients that belong to the page, from `lib/content.ts` only. |
| 6 | Close | "Let's build together" band and the footer with the giant wordmark. Identical on every page. |

## Type, in use

- **Page name:** `--sc-t-display`, line height .92, tracking -.035em. One per page.
- **Statement:** `--sc-t-statement`. One or two per page.
- **Row titles:** `--sc-t-h3`, prefixed by a mono number `01`.
- **Body:** `--sc-t-body`, at most about 60 characters a line.
- **Labels:** `--sc-t-label` mono uppercase, tracking .1em, `--sc-dim`, in brackets when they name a section: `[What we do]`.

## Colour, in use

- Base: `--sc-paper` / `--sc-ink`.
- Accent: one pillar world colour per row or page, used for a fill on hover, a dot or a rule. Never for body text.
- The sky (`--sc-sky-top` → `--sc-sky-low`) only on the opening card and the footer.

## Books behind the rules

- Steve Krug, *Don't Make Me Think*: conventions and one obvious next step.
- Don Norman, *The Design of Everyday Things*: signifiers (arrows, numbers, the pill) and consistent mapping.
- Josef Müller-Brockmann, *Grid Systems in Graphic Design*: one grid, repeated.
- Robert Bringhurst, *The Elements of Typographic Style*: a measured scale, a comfortable measure, few faces.
- Jon Yablonski, *Laws of UX*: Jakob, Hick, Miller, Von Restorff, serial position, peak–end.
- Daniel Kahneman, *Thinking, Fast and Slow*: the peak–end rule and first impressions.
