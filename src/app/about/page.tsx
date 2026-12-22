import type { Metadata } from "next";
import AboutPage from "@/components/about/AboutPage";
import SmoothScroll from "@/components/layout/SmoothScroll";
import "./about.css";

export const metadata: Metadata = {
  title: "About | Soconn Media",
  description:
    "Soconn Media is a technology studio in Ghatkopar, Mumbai: software, AI, automation and digital experience, planned together and built under one roof.",
};

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <AboutPage />
    </>
  );
}
