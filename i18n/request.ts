import { getRequestConfig } from "next-intl/server";
import { defaultLocale, getMessages, supportedLocales, type SupportedLocale } from "../app/i18n/getMessages";

// The language comes from the address (/de, /hr, ...), so every link opens in the right one.
export default getRequestConfig(async ({ locale, requestLocale }) => {
  const requested = locale ?? (await requestLocale);
  const resolved = (supportedLocales as readonly string[]).includes(requested ?? "")
    ? (requested as SupportedLocale)
    : defaultLocale;

  return { locale: resolved, messages: await getMessages(resolved) };
});
