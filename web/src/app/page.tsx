import Header from "@/components/Header";
import Hero from "@/components/hero/Hero";
import CaseStudies from "@/components/cases/CaseStudies";
import "./cases.css";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";

export default function Home() {
  return (
    <>
      <a className="skip" href="#work">
        Skip to content
      </a>
      <SmoothScroll />
      <Header />
      <main>
        <Hero />
        <CaseStudies />
      </main>
      <Footer />
      <Cursor />
    </>
  );
}
