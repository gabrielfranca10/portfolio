import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ui, type Lang } from "../content";
import { useLang } from "../hooks";

function LangSwitch() {
  const { lang, setLang, t } = useLang();
  return (
    <div className="lang" role="group" aria-label={t(ui.langLabel)}>
      {(["pt", "en"] as Lang[]).map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} aria-label={l === "pt" ? "Português" : "English"}>
          {lang === l && <motion.span layoutId="lang" className="lang-on" transition={{ type: "spring", bounce: 0.2, duration: 0.45 }} />}
          <span>{l === "pt" ? "PT" : "EN"}</span>
        </button>
      ))}
    </div>
  );
}

export function Nav() {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [past, setPast] = useState(false);

  useEffect(() => {
    const f = () => setPast(scrollY > 40);
    f();
    addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);

  return (
    <header className="nav" data-top={!past}>
      <a className="nav-name" href="#inicio" aria-label={t(ui.home)}>
        Gabriel França
      </a>
      <nav className="nav-bar">
        <ul className="nav-links">
          {ui.nav.map((n) => (
            <li key={n.id}>
              <a href={`#${n.id}`}>{t(n.label)}</a>
            </li>
          ))}
        </ul>
        <button className="nav-toggle" type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {t(open ? ui.close : ui.menu)}
        </button>
        <LangSwitch />
      </nav>
      <AnimatePresence>
        {open && (
          <motion.ul
            id="menu"
            className="nav-sheet"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
          >
            {ui.nav.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} onClick={() => setOpen(false)}>
                  {t(n.label)}
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}
