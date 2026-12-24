import type { Metadata } from "next";
import WorkPage from "@/components/work/WorkPage";
import SmoothScroll from "@/components/layout/SmoothScroll";
import "./work.css";

export const metadata: Metadata = {
  title: "Our Work | Soconn.",
  description:
    "Selected work by Soconn. across brand, social media, websites and search.",
};

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <WorkPage />
    </>
  );
}
