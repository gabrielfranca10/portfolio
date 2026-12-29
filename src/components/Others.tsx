import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { others, othersTitle } from "../content";
import { useLang } from "../hooks";

export function Others() {
  const { t } = useLang();
  const [open, setOpen] = useState<string | null>(others[0].id);
  return (
    <section className="others field-gelo" aria-labelledby="outros-t">
      <div className="wrap over">
        <h2 id="outros-t">{t(othersTitle)}</h2>
        <ul className="rows">
          {others.map((o) => {
            const on = open === o.id;
            return (
              <li key={o.id} className="row" data-on={on}>
                <h3>
                  <button type="button" aria-expanded={on} aria-controls={`o-${o.id}`} onClick={() => setOpen(on ? null : o.id)}>
                    <span className="row-name">{t(o.name)}</span>
                    <span className="row-what">{t(o.what)}</span>
                    <span className="row-when">{t(o.when)}</span>
                    <span className="row-mark" aria-hidden="true" />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div
                      id={`o-${o.id}`}
                      className="row-body"
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div className="row-in">
                        <ul className="facts">
                          {o.points.map((p) => (
                            <li key={p.pt}>{t(p)}</li>
                          ))}
                        </ul>
                        {o.links && (
                          <div className="row-links">
                            {o.links.map((l) => (
                              <a key={l.href} className="btn btn-ink" href={l.href} target="_blank" rel="noreferrer">
                                {t(l.label)}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
