import type { Metadata } from "next";
import AboutPage from "@/components/about/AboutPage";
import SmoothScroll from "@/components/SmoothScroll";
import "../services/services.css";
import "../services/pillar.css";
import "./about.css";

export const metadata: Metadata = {
  title: "About | Soconn Media",
  description:
    "Soconn Media is a creative and digital growth studio in Ghatkopar, Mumbai: brand, marketing, digital and intelligent systems on one strategy.",
};

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <AboutPage />
    </>
  );
}
