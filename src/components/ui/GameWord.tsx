/* The game's name set like an arcade title (user ask 2026-12-22, after an "Alienkind" sample): a chunky block face
   bulged like a lens, each letter stretched taller the nearer it stands to the middle of the word. */
import type { CSSProperties } from "react";

export const GAME_NAME = "Super Soconn";

export default function GameWord({ text = GAME_NAME }: { text?: string }) {
  const n = text.length;
  return (
    <span className="gw" aria-label={text}>
      {[...text].map((ch, i) => (
        <span key={i} aria-hidden="true" style={{ "--b": Math.sin((Math.PI * (i + 0.5)) / n).toFixed(3), "--i": i } as CSSProperties}>
          {ch === " " ? "\u00a0" : ch}
        </span>
      ))}
    </span>
  );
}
