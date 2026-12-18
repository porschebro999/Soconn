import type { Metadata } from "next";
import Game from "@/components/play/Game";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./play.css";

export const metadata: Metadata = {
  title: "Super Soconn | Soconn Media",
  description: "A game from Soconn Media: run to the flag through World 1-1 and on, stomp the bugs, grab the coins and the power-ups.",
};

export default function Page() {
  return (
    <div className="sc-page pgp">
      <Header />
      <main>
        <Game />
      </main>
      <Footer />
    </div>
  );
}
