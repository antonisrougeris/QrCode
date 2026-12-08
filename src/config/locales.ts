export const locales = [
  "en", "el", "de", "fr", "es", "it", "pt", "nl", "pl", "tr", "ar", "hi", "ja", "ko", "zh-Hans",
] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const rtlLocales: readonly Locale[] = ["ar"];

/**
 * Locales whose message files are complete and reviewed enough to index.
 * Others are routable (English fallback) but get noindex and are left out of hreflang/sitemaps.
 */
export const indexableLocales: readonly Locale[] = ["en", "el"];

export const localeNames: Record<Locale, string> = {
  en: "English", el: "Ελληνικά", de: "Deutsch", fr: "Français", es: "Español",
  it: "Italiano", pt: "Português", nl: "Nederlands", pl: "Polski", tr: "Türkçe",
  ar: "العربية", hi: "हिन्दी", ja: "日本語", ko: "한국어", "zh-Hans": "简体中文",
};

export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);
export const isIndexable = (l: Locale) => indexableLocales.includes(l);
export const dirFor = (l: Locale) => (rtlLocales.includes(l) ? "rtl" : "ltr");
