import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { getMessages, isSupportedLocale, supportedLocales } from "../i18n/getMessages";
import { languageAlternates } from "../lib/site";

// Calendars and prices are refreshed in the background, at most this many seconds apart.
export const revalidate = 900;

type LocaleParams = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return supportedLocales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  return isSupportedLocale(locale) ? { alternates: languageAlternates(locale) } : {};
}

export default async function LocaleLayout({ children, params }: LocaleParams & { children: React.ReactNode }) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) notFound();
  setRequestLocale(locale);

  return (
    <div lang={locale}>
      <NextIntlClientProvider locale={locale} messages={await getMessages(locale)} timeZone="Europe/Zagreb">
        {children}
      </NextIntlClientProvider>
    </div>
  );
}
