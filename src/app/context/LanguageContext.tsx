import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { TRANSLATIONS, type Language, type TranslationKey } from "../../lib/i18n/translations";

const STORAGE_KEY = "rateit_lang";

interface LanguageContextValue {
  lang: Language;
  locale: string;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function detectInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "uk" || saved === "en") return saved;
  } catch {
    // ignore storage errors
  }

  if (typeof navigator !== "undefined") {
    const browserLang = navigator.language.toLowerCase();
    if (browserLang.startsWith("uk")) return "uk";
  }

  return "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(detectInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === "uk" ? "en" : "uk"));
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>): string => {
      let template = TRANSLATIONS[lang][key] ?? TRANSLATIONS.en[key] ?? key;
      if (params) {
        for (const [paramKey, value] of Object.entries(params)) {
          template = template.split(`{${paramKey}}`).join(String(value));
        }
      }
      return template;
    },
    [lang]
  );

  const locale = lang === "uk" ? "uk-UA" : "en-US";

  return (
    <LanguageContext.Provider value={{ lang, locale, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
