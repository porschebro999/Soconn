import type { Metadata } from "next";
import WorkPage from "@/components/workPage/WorkPage";
import "./work.css";

export const metadata: Metadata = {
  title: "Work | Soconn Media",
  description:
    "Selected websites designed and built by Soconn Media, a creative and digital growth studio in Mumbai.",
};

export default function Page() {
  return <WorkPage />;
}
