import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/gabarito";
import "@fontsource-variable/instrument-sans";
import "./styles/base.css";
import "./styles/sections.css";
import { App } from "./App";
import { LangProvider } from "./hooks";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LangProvider>
      <App />
    </LangProvider>
  </StrictMode>,
);
