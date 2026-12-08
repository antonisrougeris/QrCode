"use client";
import { useLocale, useTranslations } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";
import { locales, localeNames, type Locale } from "@/config/locales";

export function LanguageSwitcher() {
  const t = useTranslations("common");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="sr-only">{t("language")}</span>
      <select className="field !min-h-9 !py-1" value={locale} onChange={(e) => router.replace(pathname, { locale: e.target.value as Locale })}>
        {locales.map((l) => <option key={l} value={l} lang={l}>{localeNames[l]}</option>)}
      </select>
    </label>
  );
}
