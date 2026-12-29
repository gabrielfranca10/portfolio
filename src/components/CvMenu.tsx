import { useEffect, useId, useRef, useState } from "react";
import { cvs, hero } from "../content";
import { useLang } from "../hooks";

/** Botão que abre a escolha entre as versões do currículo */
export function CvMenu({ up }: { up?: boolean }) {
  const { t } = useLang();
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={root} className="cv" data-up={up}>
      <button ref={button} type="button" className="btn btn-line" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {t(hero.cv)}
      </button>
      <ul id={id} className="cv-list" hidden={!open}>
        {cvs.map((cv) => (
          <li key={cv.href}>
            <a href={cv.href} download onClick={() => setOpen(false)}>
              {t(cv.label)}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
