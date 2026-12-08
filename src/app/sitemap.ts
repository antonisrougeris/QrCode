import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
import { defaultLocale, indexableLocales } from "@/config/locales";
import { toolPages } from "@/config/tools";

/** Only complete, reviewed locales are listed. Others stay out until translation review. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", ...toolPages.map((p) => `/${p.slug}`)];
  const u = (l: string, p: string) => `${brand.siteUrl}/${l}${p === "/" ? "" : p}`;
  return paths.flatMap((p) =>
    indexableLocales.map((l) => ({
      url: u(l, p),
      changeFrequency: "monthly" as const,
      alternates: { languages: { ...Object.fromEntries(indexableLocales.map((x) => [x, u(x, p)])), "x-default": u(defaultLocale, p) } },
    })),
  );
}
