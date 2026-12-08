import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/config/locales";
import { toolPages } from "@/config/tools";
import { Link } from "@/i18n/navigation";
import { QrGenerator } from "@/components/qr-generator";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMetadata({ locale: locale as Locale, path: "/", title: t("title"), description: t("description") });
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const tt = await getTranslations();
  const why = t.raw("why") as { t: string; d: string }[];
  return (
    <>
      <section className="mb-8 max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{t("h1")}</h1>
        <p className="mt-3 text-lg text-muted">{t("sub")}</p>
      </section>
      <QrGenerator />
      <section className="mt-16">
        <h2 className="text-2xl font-bold">{t("whyTitle")}</h2>
        <dl className="mt-5 grid gap-6 md:grid-cols-3">
          {why.map((w) => (
            <div key={w.t}><dt className="font-semibold">{w.t}</dt><dd className="mt-1 text-muted">{w.d}</dd></div>
          ))}
        </dl>
      </section>
      <section className="mt-12 rounded-xl border border-line bg-surface p-5">
        <h2 className="text-lg font-semibold">{t("soonTitle")}</h2>
        <p className="mt-1 max-w-3xl text-muted">{t("soonBody")}</p>
      </section>
      <section className="mt-12">
        <h2 className="text-2xl font-bold">{t("toolsTitle")}</h2>
        <ul className="mt-4 flex flex-wrap gap-3">
          {toolPages.map((p) => (
            <li key={p.slug}><Link className="btn" href={`/${p.slug}`}>{tt(`tools.${p.key}.nav`)}</Link></li>
          ))}
        </ul>
      </section>
    </>
  );
}
