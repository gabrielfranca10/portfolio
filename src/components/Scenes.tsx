import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { mazeNote, scenes, ui } from "../content";
import { useLang, useMedia, useReducedMotion } from "../hooks";
import { Demo } from "./Demo";

export function Scenes() {
  const { t } = useLang();
  const root = useRef<HTMLDivElement>(null);
  const wide = useMedia("(min-width: 900px)");
  const still = useReducedMotion();

  // no desktop, a forma de pontos aparece primeiro e o vídeo sobe por cima dela
  useLayoutEffect(() => {
    if (!wide || still) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".scene").forEach((scene) => {
        gsap.fromTo(
          scene.querySelector(".scene-demo"),
          { y: () => innerHeight },
          { y: 0, ease: "power2.out", scrollTrigger: { trigger: scene, start: "top -25%", end: "top -85%", scrub: 0.5, invalidateOnRefresh: true } },
        );
      });
    }, root);
    return () => ctx.revert();
  }, [wide, still]);

  return (
    <div id="projetos" ref={root}>
      {scenes.map((s) => (
        <section key={s.id} id={s.id} className={`scene field-${s.field}`} data-stage={s.shape} data-side={s.side} aria-labelledby={`${s.id}-t`}>
          <div className="scene-pin">
            <div className="scene-text over">
              {s.badge && <p className="scene-badge">{t(s.badge)}</p>}
              <h2 id={`${s.id}-t`}>{t(s.name)}</h2>
              <p className="scene-kind">{t(s.kind)}</p>
              <p className="scene-lead">{t(s.lead)}</p>
              <ul className="facts">
                {s.points.map((p) => (
                  <li key={p.pt}>{t(p)}</li>
                ))}
              </ul>
              {s.part && (
                <p className="scene-part">
                  <strong>{t(ui.myPart)}:</strong> {t(s.part)}
                </p>
              )}
              {s.url && (
                <a className="btn btn-field" href={s.url} target="_blank" rel="noreferrer">
                  {t(ui.code)}
                </a>
              )}
            </div>
            <div className="scene-demo over">
              <Demo media={s.media} />
            </div>
            {s.shape === "labirinto" && <p className="scene-note over">{t(mazeNote)}</p>}
          </div>
        </section>
      ))}
    </div>
  );
}
