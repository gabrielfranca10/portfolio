import { useState } from "react";
import { contact, hero, links } from "../content";
import { useLang } from "../hooks";
import { Face } from "./Face";

export function Contact() {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      location.href = `mailto:${links.email}`;
    }
  };

  return (
    <section id="contato" className="contact" data-stage="bola:contato" aria-labelledby="contato-t">
      <Face className="contact-face" decorative />
      <div className="wrap over">
        <h2 id="contato-t">{t(contact.title)}</h2>
        <a className="contact-mail" href={`mailto:${links.email}`}>
          {links.email}
        </a>
        <div className="contact-actions">
          <button type="button" className="btn btn-frevo" onClick={copy} aria-live="polite">
            {t(copied ? contact.copied : contact.copy)}
          </button>
          <a className="btn btn-line" href={links.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a className="btn btn-line" href={links.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a className="btn btn-line" href={links.curriculo} download>
            {t(hero.cv)}
          </a>
        </div>
        <footer>{t(contact.foot)}</footer>
      </div>
    </section>
  );
}
