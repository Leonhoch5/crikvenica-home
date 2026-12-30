import type { MetadataRoute } from "next";
import { supportedLocales } from "./i18n/getMessages";
import { languageAlternates } from "./lib/site";
import { villas } from "./lib/villas";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", ...villas.map((villa) => `/${villa.key}`)];

  return paths.flatMap((path) =>
    supportedLocales.map((locale) => {
      const { canonical, languages } = languageAlternates(locale, path);
      return {
        url: canonical,
        changeFrequency: "monthly" as const,
        priority: locale === "en" && path === "" ? 1 : 0.8,
        alternates: { languages },
      };
    }),
  );
}
