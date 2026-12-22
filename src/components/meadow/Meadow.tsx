"use client";

/* The meadow behind the opening cards of /services, /work, /about and /contact. The engine (MeadowEngine.tsx, with three.js)
   is a chunk of its own; it and the scene's pictures start downloading with the page, not one after another. */
import dynamic from "next/dynamic";
import { preload } from "react-dom";

const load = () => import("./MeadowEngine");
if (typeof window !== "undefined") void load().catch(() => {});   // dynamic() asks again, and reports it, if this fails

const Engine = dynamic(load, { ssr: false });

/* the pictures each scene in MeadowEngine.tsx (PLATES) shows; same relative paths, so the browser fetches each only once */
const PICTURES = {
  work: ["work.webp", "work-map.webp", "work-sky.webp"],
  about: ["about.webp", "about-sway.webp"],
  contact: ["contact.webp", "contact-map.webp", "contact-sky.webp", "contact-wet.webp"],
};

export default function Meadow({ backdrop }: { backdrop?: keyof typeof PICTURES }) {
  if (backdrop) for (const f of PICTURES[backdrop]) preload(`meadow/${f}`, { as: "image", crossOrigin: "anonymous", fetchPriority: "high" });
  return <Engine backdrop={backdrop} />;
}
