import { LANGS, useI18n } from "../i18n/context";

/** Selector de idioma fijo, con estética de terminal: `[ ES | EN ]`. */
export const LanguageSwitcher = () => {
  const { lang, setLang, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t.switcher.label}
      className="fixed right-3 top-3 z-50 flex items-center overflow-hidden rounded border border-cyan-500/30 bg-black/60 font-mono text-xs backdrop-blur-md"
    >
      {LANGS.map((code, i) => {
        const active = code === lang;
        return (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={active}
            aria-label={t.switcher.names[code]}
            onClick={() => setLang(code)}
            className={`cursor-pointer px-2.5 py-1.5 transition ${
              i > 0 ? "border-l border-cyan-500/30" : ""
            } ${
              active
                ? "bg-cyan-400/15 text-cyan-200"
                : "text-slate-400 hover:text-cyan-200"
            }`}
          >
            {code.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
};
