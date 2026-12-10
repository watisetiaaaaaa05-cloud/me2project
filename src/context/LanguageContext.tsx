import React, { createContext, useContext, useEffect, useState } from 'react';
import { SiteLanguage } from '../types/invitation';

const SITE_LANG_STORAGE_KEY = 'me2project_site_language';

interface LanguageContextValue {
  lang: SiteLanguage;
  setLang: (lang: SiteLanguage) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'id',
  setLang: () => undefined,
  toggleLang: () => undefined,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lang, setLangState] = useState<SiteLanguage>(() => {
    try {
      const saved = window.localStorage.getItem(SITE_LANG_STORAGE_KEY);
      return saved === 'en' ? 'en' : 'id';
    } catch {
      return 'id';
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(SITE_LANG_STORAGE_KEY, lang);
    } catch {
      // Safe fallback
    }
  }, [lang]);

  const setLang = (next: SiteLanguage) => setLangState(next);
  const toggleLang = () =>
    setLangState((prev) => (prev === 'id' ? 'en' : 'id'));

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useSiteLanguage = () => useContext(LanguageContext);
