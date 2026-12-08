import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type Locale } from "@/config/locales";
import { brand } from "@/config/brand";
import { toolBySlug, toolPages } from "@/config/tools";
import { Link } from "@/i18n/navigation";
import { QrGenerator } from "@/components/qr-generator";
import { jsonLd, pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => toolPages.map((p) => ({ locale, tool: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; tool: string }> }) {
  const { locale, tool } = await params;
  const page = toolBySlug(tool);
  if (!page) return {};
  const t = await getTranslations({ locale, namespace: `tools.${page.key}` });
  return pageMetadata({ locale: locale as Locale, path: `/${page.slug}`, title: t("metaTitle"), description: t("metaDescription") });
}

export default async function ToolPage({ params }: { params: Promise<{ locale: string; tool: string }> }) {
  const { locale, tool } = await params;
  setRequestLocale(locale);
  const page = toolBySlug(tool);
  if (!page) notFound();
  const t = await getTranslations(`tools.${page.key}`);
  const common = await getTranslations("common");
  const all = await getTranslations();
  const steps = t.raw("steps") as string[];
  const uses = t.raw("uses") as string[];
  const faq = t.raw("faq") as { q: string; a: string }[];
  const base = `${brand.siteUrl}/${locale}`;

  const ld = [
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: common("home"), item: base },
        { "@type": "ListItem", position: 2, name: t("h1"), item: `${base}/${page.slug}` },
      ],
    },
    {
      "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
        <Link href="/" className="hover:text-ink">{common("home")}</Link> <span aria-hidden>/</span> <span aria-current="page">{t("h1")}</span>
      </nav>
      <section className="mb-8 max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("h1")}</h1>
        <p className="mt-3 text-lg text-muted">{t("intro")}</p>
      </section>
      <QrGenerator initialType={page.type} />
      <div className="mt-16 grid gap-12 md:grid-cols-2">
        <section>
          <h2 className="text-xl font-bold">{t("stepsTitle")}</h2>
          <ol className="mt-3 list-decimal space-y-2 ps-5">{steps.map((s) => <li key={s}>{s}</li>)}</ol>
        </section>
        <section>
          <h2 className="text-xl font-bold">{t("useTitle")}</h2>
          <ul className="mt-3 list-disc space-y-2 ps-5">{uses.map((u) => <li key={u}>{u}</li>)}</ul>
        </section>
      </div>
      <section className="mt-12 max-w-3xl">
        <h2 className="text-xl font-bold">{t("faqTitle")}</h2>
        <div className="mt-3 divide-y divide-line">
          {faq.map((f) => (
            <details key={f.q} className="py-3"><summary className="cursor-pointer font-semibold">{f.q}</summary><p className="mt-2 text-muted">{f.a}</p></details>
          ))}
        </div>
      </section>
      <section className="mt-12">
        <ul className="flex flex-wrap gap-3">
          {toolPages.filter((p) => p.slug !== page.slug).map((p) => (
            <li key={p.slug}><Link className="btn" href={`/${p.slug}`}>{all(`tools.${p.key}.nav`)}</Link></li>
          ))}
        </ul>
      </section>
    </>
  );
}
