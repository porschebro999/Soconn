import type { Metadata } from "next";
import ContactPage from "@/components/contact/ContactPage";
import SmoothScroll from "@/components/SmoothScroll";
import "../services/services.css";
import "../services/pillar.css";
import "./contact.css";

export const metadata: Metadata = {
  title: "Contact | Soconn Media",
  description: "Book a 30-minute call with Soconn Media and share your brief, or email soconnmain@gmail.com, call +91 73046 71995 or visit the studio in Ghatkopar, Mumbai.",
};

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <ContactPage />
    </>
  );
}
