import type { Metadata } from "next";
import { Lusitana } from "next/font/google";
import ServicesPage from "@/components/servicesPage/ServicesPage";
import SmoothScroll from "@/components/SmoothScroll";
import "./services.css";

const lusitana = Lusitana({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-lusitana", display: "swap" });

export const metadata: Metadata = {
  title: "What We Do | Soconn Media",
  description:
    "Brand and creative, marketing and growth, digital and search, and AI and automation, on a foundation of strategy. What Soconn Media does, and how it connects.",
};

export default function Page() {
  return (
    <div className={lusitana.variable}>
      <SmoothScroll />
      <ServicesPage />
    </div>
  );
}
