"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import en from "@/locales/en.json";
import th from "@/locales/th.json";

type LocaleKey = "en" | "th";

const locales: Record<LocaleKey, Record<string, string>> = {
  en,
  th,
};

const defaultLocale: LocaleKey = "th";

const I18nContext = createContext({
  locale: defaultLocale,
  setLocale: (l: LocaleKey) => {},
  t: (key: string) => key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<LocaleKey>(defaultLocale);

  useEffect(() => {
    const stored = localStorage.getItem("locale");
    if (stored === "en" || stored === "th") setLocale(stored);
  }, []);

  useEffect(() => {
    localStorage.setItem("locale", locale);
  }, [locale]);

  const t = (key: string) => {
    return locales[locale]?.[key] ?? locales[defaultLocale]?.[key] ?? key;
  };

  return <I18nContext.Provider value={{ locale, setLocale, t }}>{children}</I18nContext.Provider>;
}

export function useTranslation() {
  return useContext(I18nContext);
}
