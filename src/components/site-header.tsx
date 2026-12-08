import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { brand } from "@/config/brand";
import { toolPages } from "@/config/tools";
import { LanguageSwitcher } from "./language-switcher";

export function SiteHeader() {
  const t = useTranslations();
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="text-lg font-bold tracking-tight text-brand">{brand.name}</Link>
        <nav aria-label={t("common.tools")} className="flex flex-1 flex-wrap gap-x-5 gap-y-1 text-sm font-medium">
          {toolPages.map((p) => (
            <Link key={p.slug} href={`/${p.slug}`} className="py-1 text-muted hover:text-ink">{t(`tools.${p.key}.nav`)}</Link>
          ))}
        </nav>
        <LanguageSwitcher />
      </div>
    </header>
  );
}
