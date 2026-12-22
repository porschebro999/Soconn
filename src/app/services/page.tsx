import type { Metadata } from "next";
import ServicesPage from "@/components/services/ServicesPage";
import SmoothScroll from "@/components/layout/SmoothScroll";
import "./services.css";

export const metadata: Metadata = {
  title: "What We Do | Soconn Media",
  description:
    "Brand and creative, marketing and growth, digital and search, and AI and automation, on a foundation of strategy. What Soconn Media does, and how it connects.",
};

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <ServicesPage />
    </>
  );
}
