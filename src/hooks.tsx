import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Lang, Text } from "./content";

type LangValue = { lang: Lang; setLang: (l: Lang) => void; t: (x: Text | string) => string };
const LangContext = createContext<LangValue | null>(null);

function firstLang(): Lang {
  try {
    const saved = localStorage.getItem("lang");
    if (saved === "pt" || saved === "en") return saved;
  } catch {
    /* navegador sem armazenamento */
  }
  return navigator.language.toLowerCase().startsWith("pt") ? "pt" : "en";
}

const meta: Record<Lang, { title: string; description: string }> = {
  pt: {
    title: "Gabriel França, desenvolvedor full stack",
    description: "Portfólio de Gabriel França, estudante de Ciência da Computação no Recife. Sites no ar, sistemas distribuídos, grafos e jogos em C.",
  },
  en: {
    title: "Gabriel França, full stack developer",
    description: "Portfolio of Gabriel França, Computer Science student in Recife, Brazil. Live client sites, distributed systems, graphs and games in C.",
  },
};

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>(firstLang);
  const setLang = useCallback((l: Lang) => {
    set(l);
    try {
      localStorage.setItem("lang", l);
    } catch {
      /* segue sem lembrar */
    }
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    document.title = meta[lang].title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", meta[lang].description);
  }, [lang]);
  const value = useMemo(() => ({ lang, setLang, t: (x: Text | string) => (typeof x === "string" ? x : x[lang]) }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const v = useContext(LangContext);
  if (!v) throw new Error("useLang precisa do LangProvider");
  return v;
}

export function useMedia(query: string) {
  const [on, set] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const m = matchMedia(query);
    const f = () => set(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, [query]);
  return on;
}
export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)");
