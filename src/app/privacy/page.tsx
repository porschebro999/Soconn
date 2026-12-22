import type { Metadata } from "next";
import PrivacyPage from "@/components/privacy/PrivacyPage";
import SmoothScroll from "@/components/layout/SmoothScroll";
import "./privacy.css";

export const metadata: Metadata = {
  title: "Privacy Policy | Soconn Media",
  description:
    "How Soconn Media handles enquiries, call bookings, Google Calendar and Gmail integration, and personal information on soconn.in.",
};

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <PrivacyPage />
    </>
  );
}
