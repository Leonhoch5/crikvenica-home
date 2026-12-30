import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { SupportedLocale } from "../i18n/getMessages";
import { LanguageSwitcher } from "./LanguageSwitcher";

export async function Header({ locale, home = false }: { locale: SupportedLocale; home?: boolean }) {
  const t = await getTranslations({ locale, namespace: "nav" });
  const links = home
    ? [["#villas", t("villas")], ["#grounds", t("grounds")], ["#contact", t("contact")]]
    : [[`/${locale}#villas`, t("allVillas")], ["#contact", t("contact")]];

  return (
    <header className="wrap flex flex-wrap items-center gap-x-8 py-4">
      <Link href={`/${locale}`} className="mr-auto font-display text-[1.65rem] leading-11">
        Crikvenica Villas
      </Link>
      <div className="flex flex-wrap gap-x-6">
        {links.map(([href, label]) => (
          <Link key={href} href={href} className="leading-11 hover:text-shutter">
            {label}
          </Link>
        ))}
      </div>
      <LanguageSwitcher />
    </header>
  );
}
