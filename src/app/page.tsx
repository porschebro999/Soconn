import Header from "@/components/layout/Header";
import Hero from "@/components/hero/Hero";
import Studio from "@/components/home/Studio";
import Film from "@/components/home/Film";
import Pillars from "@/components/home/Pillars";
import Process from "@/components/home/Process";
import Start from "@/components/home/Start";
import Ready from "@/components/home/Ready";
import "./home.css";
import Footer from "@/components/layout/Footer";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Cursor from "@/components/ui/Cursor";

/* Home: the hero, then on the same paper who we are (01, text only), the film (the launch film, after vrmstudio.ro's showreel), what we do (02), how we work on the sky (03)
   the enquiry on the sky (04), then the question that opens the footer ("So, are you ready to stand out?",
   after dzinrstudio.com). The clients section is out for now; it comes back later in a new form. */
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
        <Film />
        <Pillars />
        <Process />
        <Start />
        <Ready />
      </main>
      <Footer />
      <Cursor />
    </>
  );
}
