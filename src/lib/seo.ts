import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { defaultLocale, indexableLocales, isIndexable, type Locale } from "@/config/locales";

const url = (locale: string, path: string) => `${brand.siteUrl}/${locale}${path === "/" ? "" : path}`;

export function pageMetadata(o: { locale: Locale; path: string; title: string; description: string }): Metadata {
  const languages: Record<string, string> = {};
  for (const l of indexableLocales) languages[l] = url(l, o.path);
  languages["x-default"] = url(defaultLocale, o.path);
  const canonical = url(o.locale, o.path);
  return {
    title: o.title,
    description: o.description,
    alternates: { canonical, languages },
    // Locales without a complete, reviewed translation stay out of the index.
    robots: isIndexable(o.locale) ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: { title: o.title, description: o.description, url: canonical, siteName: brand.name, type: "website", locale: o.locale },
    twitter: { card: "summary", title: o.title, description: o.description },
  };
}

/** Serialises JSON-LD safely for inline <script> use. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
