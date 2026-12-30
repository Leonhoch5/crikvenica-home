import { supportedLocales, type SupportedLocale } from "../i18n/getMessages";

export const siteUrl = "https://crikvenica-villas.com";

/** Canonical address and translations of a page. `path` is empty for the home page, or e.g. "/ivanka". */
export function languageAlternates(locale: SupportedLocale, path = "") {
  return {
    canonical: `${siteUrl}/${locale}${path}`,
    languages: Object.fromEntries(supportedLocales.map((other) => [other, `${siteUrl}/${other}${path}`])),
  };
}
