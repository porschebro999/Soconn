import type { Metadata } from "next";
import { Lusitana } from "next/font/google";
import ServicesPage from "@/components/servicesPage/ServicesPage";
import SmoothScroll from "@/components/SmoothScroll";
import "./services.css";

const lusitana = Lusitana({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-lusitana", display: "swap" });

export const metadata: Metadata = {
  title: "Services | Soconn Media",
  description:
    "Social media, branding, website design and development, SEO and digital strategy from Soconn Media, a creative and digital growth studio in Mumbai.",
};

export default function Page() {
  return (
    <div className={lusitana.variable}>
      <SmoothScroll />
      <ServicesPage />
    </div>
  );
}
