import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { Clients } from "./components/Clients";
import { Contact } from "./components/Contact";
import { Hero } from "./components/Hero";
import { Nav } from "./components/Nav";
import { Others } from "./components/Others";
import { Path } from "./components/Path";
import { Scenes } from "./components/Scenes";
import { Stage } from "./components/Stage";
import { Stack } from "./components/Stack";
import { ui } from "./content";
import { useLang, useReducedMotion } from "./hooks";

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const { t, lang } = useLang();
  const still = useReducedMotion();

  useEffect(() => {
    if (still) return;
    const lenis = new Lenis({ lerp: 0.12, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, [still]);

  // Os textos mudam de altura com o idioma
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [lang]);

  return (
    <>
      <a className="skip" href="#clientes">
        {t(ui.skip)}
      </a>
      <Nav />
      <Stage />
      <main>
        <Hero />
        <Clients />
        <Scenes />
        <div data-stage="nada">
          <Others />
          <Stack />
          <Path />
        </div>
        <Contact />
      </main>
    </>
  );
}
