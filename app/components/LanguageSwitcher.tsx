"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { supportedLocales } from "../i18n/getMessages";

export function LanguageSwitcher() {
  const t = useTranslations("language");
  const active = useLocale();
  const pathname = usePathname();
  const rest = pathname.split("/").slice(2).join("/");

  return (
    <nav aria-label={t("label")} className="flex">
      {supportedLocales.map((locale) => (
        <Link
          key={locale}
          href={`/${locale}${rest ? `/${rest}` : ""}`}
          hrefLang={locale}
          aria-current={locale === active ? "true" : undefined}
          className={`flex h-11 min-w-10 items-center justify-center text-base ${
            locale === active ? "font-semibold underline underline-offset-4" : "text-muted hover:text-shutter"
          }`}
        >
          {locale.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}
