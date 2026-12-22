import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PILLARS } from "@/lib/content";
import PillarPage from "@/components/services/PillarPage";
import SmoothScroll from "@/components/layout/SmoothScroll";
import "../services.css";
import "../pillar.css";

export function generateStaticParams() {
  return PILLARS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = PILLARS.find((x) => x.slug === slug);
  if (!p) return {};
  return { title: `${p.title} | Soconn Media`, description: `${p.headline} ${p.copy}` };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pillar = PILLARS.find((p) => p.slug === slug);
  if (!pillar) notFound();
  return (
    <>
      <SmoothScroll />
      <PillarPage pillar={pillar} />
    </>
  );
}
