"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Header from "@/components/Header";
import PageOpen from "@/components/PageOpen";
import { reveal } from "@/components/home/motion";

const Scenery = dynamic(() => import("./Scenery"), { ssr: false });

export default function SceneryPage() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    document.body.classList.remove("loading");
    window.__lenis?.start();
    window.scrollTo(0, 0);
    return reveal(el);
  }, []);

  return (
    <div className="sc-page" ref={root} style={{ paddingBottom: "var(--sc-frame)" }}>
      <Header />
      <main>
        <PageOpen
          at="/services"
          title="Services"
          label="Preview"
          lede="Four connected pillars on one strategy, planned together and made in-house."
          scene={<><Scenery /><span className="sc-open-shade" /></>}
        />
      </main>
    </div>
  );
}
