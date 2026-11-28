import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  buildI18n,
  detectLanguage,
  I18nContext,
  STORAGE_KEY,
  type Lang,
} from "./context";

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Lang>(detectLanguage);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* si no se puede guardar, el idioma solo dura la sesión */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo(() => buildI18n(lang, setLang), [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};
