import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Footer } from "../../components/Footer";
import { Header } from "../../components/Header";
import { VillaBooking } from "../../components/VillaBooking";
import { VillaDoor } from "../../components/VillaDoor";
import { VillaGallery } from "../../components/VillaGallery";
import { isSupportedLocale } from "../../i18n/getMessages";
import { getAvailability } from "../../lib/availability";
import { getVillaPrices } from "../../lib/prices";
import { languageAlternates } from "../../lib/site";
import { getPageContent, getVillaContent } from "../../lib/strapi";
import { isVillaKey, villas, villaStyle } from "../../lib/villas";

type VillaParams = { params: Promise<{ locale: string; villa: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return villas.map((villa) => ({ villa: villa.key }));
}

export async function generateMetadata({ params }: VillaParams): Promise<Metadata> {
  const { locale, villa: key } = await params;
  if (!isSupportedLocale(locale) || !isVillaKey(key)) return {};

  const villa = (await getVillaContent(locale)).find((entry) => entry.key === key);
  const t = await getTranslations({ locale });
  return {
    title: `${villa?.name} | Crikvenica Villas`,
    description: villa?.shortDescription ?? t(`villas.${key}.short`),
    alternates: languageAlternates(locale, `/${key}`),
  };
}

export default async function VillaPage({ params }: VillaParams) {
  const { locale, villa: key } = await params;
  if (!isSupportedLocale(locale) || !isVillaKey(key)) notFound();
  setRequestLocale(locale);

  const [t, allVillas, cms, availability, prices] = await Promise.all([
    getTranslations({ locale }),
    getVillaContent(locale),
    getPageContent(locale),
    getAvailability(key),
    getVillaPrices(key),
  ]);
  const villa = allVillas.find((entry) => entry.key === key);
  if (!villa) notFound();

  const facts = [
    [t("facts.sleeps"), villa.maxGuests],
    [t("facts.bedrooms"), villa.bedrooms],
    [t("facts.bathrooms"), villa.bathrooms],
  ];
  const amenities = [t("amenities.pool"), t("amenities.parking"), t("amenities.wifi"), t("amenities.ac")];

  return (
    <>
      <Header locale={locale} />
      <main>
        <div className="wrap pt-6 pb-20 sm:pb-24">
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-3">
            <h1 className={`font-display text-[clamp(2.9rem,6vw,4.75rem)] leading-none ${villaStyle[key].text}`}>
              {villa.name}
            </h1>
            <p className="max-w-md text-[1.19rem]">{villa.shortDescription ?? t(`villas.${key}.short`)}</p>
          </div>
          <div className="mt-8">
            <VillaGallery images={villa.images} name={villa.name} villa={key} />
          </div>
          <div className="mt-14 grid gap-x-16 gap-y-10 lg:grid-cols-[5fr_3fr]">
            <p className="max-w-[68ch] whitespace-pre-line">{villa.longDescription ?? t(`villas.${key}.long`)}</p>
            <div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5">
                {facts.map(([label, value]) => (
                  <div key={label} className="contents">
                    <dt className="text-muted">{label}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
              <ul className="mt-5 grid gap-1.5 border-t border-line pt-5">
                {amenities.map((amenity) => (
                  <li key={amenity}>{amenity}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <VillaBooking
          villaName={villa.name}
          villaNames={allVillas.map((entry) => entry.name)}
          availability={availability}
          prices={prices}
          contactTitle={cms?.contactTitle ?? t("sections.contact.title")}
          contactText={cms?.contactText ?? t("sections.contact.text")}
        />

        <section className="wrap py-20 sm:py-24">
          <h2 className="title">{t("sections.others.title")}</h2>
          <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2">
            {allVillas
              .filter((entry) => entry.key !== key)
              .map((entry) => (
                <VillaDoor key={entry.key} villa={entry} shape="wide" />
              ))}
          </div>
        </section>
      </main>
      <Footer copyright={t("footer.copyright")} disclaimer={t("footer.disclaimer")} />
    </>
  );
}
