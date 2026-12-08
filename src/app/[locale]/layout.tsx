import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import "../globals.css";
import { brand } from "@/config/brand";
import { dirFor, locales, type Locale } from "@/config/locales";
import { routing } from "@/i18n/routing";
import { SiteHeader } from "@/components/site-header";

export const viewport: Viewport = { themeColor: brand.colors.primary, width: "device-width", initialScale: 1 };

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return { metadataBase: new URL(brand.siteUrl), title: { default: t("title"), template: `%s | ${brand.name}` }, description: t("description") };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("common");
  const l = locale as Locale;
  return (
    <html lang={l} dir={dirFor(l)}>
      <body>
        <NextIntlClientProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">{t("skipToContent")}</a>
          <SiteHeader />
          <main id="main" className="mx-auto max-w-6xl px-4 py-8">{children}</main>
          <FooterNote />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

async function FooterNote() {
  const t = await getTranslations("footer");
  return (
    <footer className="mt-12 border-t border-line">
      <div className="mx-auto max-w-6xl space-y-1 px-4 py-6 text-sm text-muted">
        <p>{t("note")}</p>
        <p>{brand.name}: {t("rights")}</p>
      </div>
    </footer>
  );
}
