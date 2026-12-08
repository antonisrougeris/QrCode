import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "./routing";
import { deepMerge } from "@/lib/deep-merge";
import en from "../../messages/en.json";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  let messages: Record<string, unknown> = en;
  if (locale !== "en") {
    try {
      const local = (await import(`../../messages/${locale}.json`)).default;
      messages = deepMerge(en, local); // English fallback for missing keys
    } catch {
      messages = en;
    }
  }
  return { locale, messages };
});
