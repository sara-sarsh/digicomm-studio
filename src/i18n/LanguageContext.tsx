// src/i18n/LanguageContext.tsx
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type Locale = 'fa' | 'en';

export interface BilingualText {
  fa: string;
  en: string;
}

export interface LanguageContextValue {
  locale: Locale;
  isRtl: boolean;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (text: BilingualText) => string;
}

const LANG_STORAGE_KEY = 'digicomm-locale';

function getInitialLocale(): Locale {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'fa') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'fa';
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  const toggleLocale = () => {
    setLocale(locale === 'fa' ? 'en' : 'fa');
  };

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'fa' ? 'rtl' : 'ltr';
  }, [locale]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      isRtl: locale === 'fa',
      setLocale,
      toggleLocale,
      t: (text: BilingualText) => text[locale],
    }),
    [locale]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    // Safe fallback for isolated component rendering / tests
    return {
      locale: 'fa',
      isRtl: true,
      setLocale: () => {},
      toggleLocale: () => {},
      t: (text: BilingualText) => text.fa,
    };
  }
  return ctx;
}
