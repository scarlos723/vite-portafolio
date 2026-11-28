import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AppTwo } from "./AppTwo";
import { LanguageProvider } from "./i18n/LanguageProvider";
import "@fontsource-variable/jetbrains-mono";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LanguageProvider>
      <AppTwo />
    </LanguageProvider>
  </StrictMode>,
);
