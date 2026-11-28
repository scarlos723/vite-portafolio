import { createContext, useContext } from "react";
import { getMeData, type Me } from "../data/localized";
import { strings, type Strings } from "./strings";

export type Lang = "es" | "en";
export const LANGS: readonly Lang[] = ["es", "en"];
export const DEFAULT_LANG: Lang = "es";
export const STORAGE_KEY = "lang";

export interface I18n {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Textos de interfaz */
  t: Strings;
  /** Contenido del currículum en el idioma activo */
  me: Me;
}

export const isLang = (v: unknown): v is Lang => v === "es" || v === "en";

/** Idioma guardado → idioma del navegador → español. */
export const detectLanguage = (): Lang => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isLang(saved)) return saved;
  } catch {
    /* localStorage puede no estar disponible (modo privado, etc.) */
  }
  return window.navigator.language?.toLowerCase().startsWith("en")
    ? "en"
    : DEFAULT_LANG;
};

export const buildI18n = (lang: Lang, setLang: (l: Lang) => void): I18n => ({
  lang,
  setLang,
  t: strings[lang],
  me: getMeData(lang),
});

// Sin proveedor (p. ej. en pruebas de un solo componente) se usa español.
export const I18nContext = createContext<I18n>(
  buildI18n(DEFAULT_LANG, () => {}),
);

export const useI18n = () => useContext(I18nContext);
