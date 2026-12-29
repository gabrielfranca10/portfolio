import { useEffect, useRef } from "react";
import { labels } from "../content";
import { useLang, useReducedMotion } from "../hooks";

export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();
  const { t } = useLang();

  useEffect(() => {
    let engine: { dispose(): void; warm(): void } | undefined;
    let gone = false;
    import("../stage/engine")
      .then(({ StageEngine }) => {
        if (gone || !canvas.current) return;
        engine = new StageEngine(canvas.current, still);
        engine.warm();
      })
      .catch(() => {
        // Sem WebGL o site continua completo, só sem o corpo de pontos
        document.documentElement.classList.add("sem-webgl");
      });
    return () => {
      gone = true;
      engine?.dispose();
    };
  }, [still]);

  return (
    <>
      <canvas key={String(still)} ref={canvas} className="stage" aria-hidden="true" />
      <div className="stage-labels" aria-hidden="true">
        {Object.entries(labels).flatMap(([shape, list]) =>
          list.map((l) => (
            <span key={shape + l.key} data-anchor={`${shape}:${l.key}`} className={`stage-label on-${shape}`}>
              {t(l.text)}
            </span>
          )),
        )}
      </div>
    </>
  );
}
