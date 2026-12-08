import Header from "@/components/Header";
import Hero from "@/components/hero/Hero";
import Studio from "@/components/home/Studio";
import Pillars from "@/components/home/Pillars";
import Process from "@/components/home/Process";
import Why from "@/components/home/Why";
import Clients from "@/components/home/Clients";
import Start from "@/components/home/Start";
import "./home.css";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";

/* Home: the hero, then who we are (01), what we do (02), how we work on the sky (03), why us (04),
   who we have worked with (05) and the enquiry on the sky (06). */
export default function Home() {
  return (
    <>
      <a className="skip" href="#studio">
        Skip to content
      </a>
      <SmoothScroll />
      <Header />
      <main>
        <Hero />
        <Studio />
        <Pillars />
        <Process />
        <Why />
        <Clients />
        <Start />
      </main>
      <Footer className="ft-sc" band />
      <Cursor />
    </>
  );
}
