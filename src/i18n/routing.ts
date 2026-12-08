import { defineRouting } from "next-intl/routing";
import { defaultLocale, locales } from "@/config/locales";

export const routing = defineRouting({
  locales: [...locales],
  defaultLocale,
  localePrefix: "always",
  // Remembers the manual choice in a cookie so we never fight the user's preference.
  localeCookie: { maxAge: 60 * 60 * 24 * 365 },
});
