import type { Metadata } from "next";
import SceneryPage from "@/components/scenery/SceneryPage";
import SmoothScroll from "@/components/SmoothScroll";

export const metadata: Metadata = {
  title: "Scenery Preview | Soconn Media",
  description: "Interactive scenery hero preview.",
};

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <SceneryPage />
    </>
  );
}
