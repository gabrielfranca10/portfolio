import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { groups, techHint, techTitle, techUsed, type Tech } from "../content";
import { useLang, useMedia } from "../hooks";

export function Stack() {
  const { t } = useLang();
  const wide = useMedia("(min-width: 900px)");
  const [pick, setPick] = useState<Tech>(groups[1].items[0]);
  const used = (
    <div className="stack-used" aria-live="polite">
      <p className="stack-hint">{t(techHint)}</p>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={t(pick.name)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          <p className="stack-pick">{t(pick.name)}</p>
          <p className="stack-in">{t(techUsed)}</p>
          <ul>
            {pick.used.map((u) => (
              <li key={t(u)}>{t(u)}</li>
            ))}
          </ul>
        </motion.div>
      </AnimatePresence>
    </div>
  );

  return (
    <section id="tecnologias" className="stack field-branco" aria-labelledby="stack-t">
      <div className="wrap over stack-grid">
        <h2 id="stack-t">{t(techTitle)}</h2>
        <dl className="stack-groups">
          {groups.map((g) => (
            <div key={g.name.pt} className="stack-group">
              <dt>
                {t(g.name)}
                {g.level && <span>{t(g.level)}</span>}
              </dt>
              <dd>
                {g.items.map((x) => {
                  const label = t(x.name);
                  return x.used.length ? (
                    <button key={label} type="button" className="chip" aria-pressed={pick === x} onClick={() => setPick(x)}>
                      {label}
                    </button>
                  ) : (
                    <span key={label} className="chip chip-plain">
                      {label}
                    </span>
                  );
                })}
              </dd>
              {!wide && g.items.includes(pick) && used}
            </div>
          ))}
        </dl>
        {wide && used}
      </div>
    </section>
  );
}
