import { useEffect, useRef, useState } from "react";
import { ui, type Scene } from "../content";
import { useLang, useReducedMotion } from "../hooks";

/** Vídeo curto do projeto rodando. Só carrega e toca quando aparece na tela. */
export function Demo({ media }: { media: Scene["media"] }) {
  const { t } = useLang();
  const still = useReducedMotion();
  const video = useRef<HTMLVideoElement>(null);
  const stopped = useRef(still); // pausado por escolha da pessoa
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    stopped.current = still;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !stopped.current) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [still]);

  const toggle = () => {
    const el = video.current;
    if (!el) return;
    stopped.current = !el.paused;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };

  return (
    <figure className="demo">
      <video
        ref={video}
        src={media.src}
        poster={media.poster}
        width={media.width}
        height={media.height}
        aria-label={t(media.alt)}
        muted
        loop
        playsInline
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button type="button" className="demo-toggle" data-playing={playing} onClick={toggle} aria-label={t(playing ? ui.pause : ui.play)} />
      {media.note && <figcaption>{t(media.note)}</figcaption>}
    </figure>
  );
}
