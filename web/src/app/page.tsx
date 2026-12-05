import Header from "@/components/Header";
import Hero from "@/components/hero/Hero";
import CaseStudies from "@/components/cases/CaseStudies";
import "./cases.css";
import "./home.css";
import { HomeIntro, HomeOutro } from "@/components/home/HomeSections";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";

export default function Home() {
  return (
    <>
      <a className="skip" href="#intro">
        Skip to content
      </a>
      <SmoothScroll />
      <Header />
      <main>
        <Hero />
        <HomeIntro />
        <CaseStudies />
        <HomeOutro />
      </main>
      <Footer />
      <Cursor />
    </>
  );
}
