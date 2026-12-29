import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { hero, links } from "../content";
import { useLang, useReducedMotion } from "../hooks";
import { Face } from "./Face";

export function Hero() {
  const { t } = useLang();
  const still = useReducedMotion();
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (still) return;
    const ctx = gsap.context(() => {
      gsap.from(".hero-letter", { yPercent: 112, duration: 1.1, ease: "expo.out", stagger: 0.035, delay: 0.1 });
      gsap.from(".hero-face", { opacity: 0, y: 60, duration: 1, ease: "expo.out", delay: 0.5 });
      gsap.from(".hero-foot", { opacity: 0, duration: 0.8, delay: 0.9 });
      // as duas partes da saudação se afastam enquanto a página rola
      const scrollTrigger = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
      gsap.to(".hero-line:first-child", { xPercent: -9, ease: "none", scrollTrigger });
      gsap.to(".hero-line:last-child", { xPercent: 12, ease: "none", scrollTrigger: { ...scrollTrigger } });
    }, root);
    return () => ctx.revert();
  }, [still]);

  return (
    <section ref={root} id="inicio" className="hero" data-stage="nada">
      <h1 className="hero-name" aria-label={`${t(hero.hello[0])} Gabriel França`}>
        {hero.hello.map((part, n) => (
          <span key={n} className="hero-line" aria-hidden="true">
            {[...t(part)].map((l, i) => (
              <span key={i} className="hero-clip">
                <span className="hero-letter">{l === " " ? "\u00a0" : l}</span>
              </span>
            ))}
          </span>
        ))}
      </h1>
      <Face className="hero-face" />
      <div className="hero-foot over">
        <p className="hero-intro">
          {t(hero.intro)} <strong>{t(hero.looking)}</strong>
        </p>
        <div className="hero-actions">
          <a className="btn btn-frevo" href="#projetos">
            {t(hero.projects)}
          </a>
          <a className="btn btn-line" href={links.curriculo} download>
            {t(hero.cv)}
          </a>
        </div>
      </div>
    </section>
  );
}
