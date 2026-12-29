import { path } from "../content";
import { useLang } from "../hooks";

export function Path() {
  const { t } = useLang();
  return (
    <section id="trajetoria" className="path field-gelo" aria-labelledby="path-t">
      <div className="wrap over path-grid">
        <h2 id="path-t">{t(path.title)}</h2>
        <p className="path-text">{t(path.text)}</p>
        <ol className="path-steps">
          {path.steps.map((s) => (
            <li key={s.what.pt}>
              <p className="path-when">{t(s.when)}</p>
              <h3>{t(s.what)}</h3>
              <p>{t(s.where)}</p>
            </li>
          ))}
        </ol>
        <div className="path-side">
          {[path.langs, path.course].map((b) => (
            <div key={b.title.pt}>
              <h3>{t(b.title)}</h3>
              <ul>
                {b.items.map((i) => (
                  <li key={i.pt}>{t(i)}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
