import type { Metadata } from "next";
import ContactPage from "@/components/contact/ContactPage";
import SmoothScroll from "@/components/layout/SmoothScroll";
import "./contact.css";

export const metadata: Metadata = {
  title: "Contact | Soconn Media",
  description: "Book a 30-minute call with Soconn Media and share your brief, or email soconnmain@gmail.com. The studio is in Ghatkopar, Mumbai.",
};

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <ContactPage />
    </>
  );
}
