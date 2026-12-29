import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import { cases, clientsTitle, type Case } from "../content";
import { useLang, useMedia, useReducedMotion } from "../hooks";

const slides = cases.flatMap((c, ci) => c.screens.map((s) => ({ ...s, ci })));

function CaseText({ c }: { c: Case }) {
  const { t } = useLang();
  return (
    <>
      <h3>{c.name}</h3>
      <p className="case-role">
        {t(c.role)}
        <br />
        {t(c.period)}
      </p>
      <p className="case-lead">{t(c.summary)}</p>
      <ul className="facts">
        {c.points.map((p) => (
          <li key={p.pt}>{t(p)}</li>
        ))}
      </ul>
      <a className="btn btn-ink" href={c.url} target="_blank" rel="noreferrer">
        {c.host}
      </a>
    </>
  );
}

function Laptop({ active, only }: { active: number; only?: number }) {
  const { t } = useLang();
  return (
    <div className="laptop">
      <div className="laptop-lid">
        <div className="laptop-back" />
        <div className="laptop-screen">
          {slides.map((s, i) =>
            only === undefined || s.ci === only ? (
              <img key={s.src} src={s.src} alt={t(s.alt)} width={1365} height={853} data-on={i <= active} style={{ zIndex: i }} aria-hidden={i !== active} />
            ) : null,
          )}
        </div>
      </div>
      <div className="laptop-base" />
    </div>
  );
}

export function Clients() {
  const { t } = useLang();
  const wide = useMedia("(min-width: 900px)");
  const still = useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const [slide, setSlide] = useState(0);
  const pinned = wide && !still;

  useLayoutEffect(() => {
    if (still) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".laptop").forEach((el) => {
        gsap.fromTo(
          el.querySelector(".laptop-lid"),
          { rotateX: -96 },
          { rotateX: pinned ? -6 : 0, ease: "power1.out", scrollTrigger: { trigger: el, start: pinned ? "top 95%" : "top 85%", end: pinned ? "top 22%" : "top 35%", scrub: 0.6 } },
        );
      });
      // a seção entra como um cartão claro sobre o preto e abre até a largura toda
      gsap.fromTo(
        root.current,
        { "--inset": "3%" },
        { "--inset": "0%", ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 25%", scrub: true } },
      );
      if (pinned) {
        ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => setSlide(self.progress < 0.3 ? 0 : self.progress < 0.62 ? 1 : 2),
        });
      }
    }, root);
    return () => ctx.revert();
  }, [pinned, still]);

  const active = slides[slide].ci;

  return (
    <section ref={root} id="clientes" className="clients" data-stage="mar" data-pinned={pinned}>
      {pinned ? (
        <div className="clients-pin over">
          <h2>{t(clientsTitle)}</h2>
          <div className="clients-text">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.28 }}
              >
                <CaseText c={cases[active]} />
              </motion.div>
            </AnimatePresence>
          </div>
          <Laptop active={slide} />
        </div>
      ) : (
        <div className="clients-flow over">
          <h2>{t(clientsTitle)}</h2>
          {cases.map((c, i) => (
            <article key={c.id}>
              <Laptop active={slides.findIndex((s) => s.ci === i)} only={i} />
              <CaseText c={c} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
