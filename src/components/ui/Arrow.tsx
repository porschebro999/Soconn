/* The site's "↗", drawn: iOS shows the ↗ character as a blue emoji wherever the font has no arrow of its own
   (user ask 2026-12-18), so every arrow is this SVG in the text's own colour and size. */
export default function Arrow() {
  return (
    <svg className="sc-arrow" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path d="M2.6 9.4 9.2 2.8M3.8 2.6h5.6v5.6" />
    </svg>
  );
}
