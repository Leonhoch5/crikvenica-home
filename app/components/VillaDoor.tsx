import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { VillaContent } from "../lib/strapi";
import { villaStyle } from "../lib/villas";

type VillaDoorProps = {
  villa: VillaContent;
  /** Tall crop for the home page, wide crop for "the other two houses". */
  shape: "tall" | "wide";
  children?: React.ReactNode;
};

export function VillaDoor({ villa, shape, children }: VillaDoorProps) {
  const t = useTranslations();
  const locale = useLocale();
  const style = villaStyle[villa.key];

  return (
    <Link href={`/${locale}/${villa.key}`} className="block">
      <div className={`relative overflow-hidden ${shape === "tall" ? "aspect-[4/3] sm:aspect-[3/4]" : "aspect-[5/3]"}`}>
        <Image
          src={style.door}
          alt=""
          fill
          sizes="(min-width: 640px) 50vw, 100vw"
          className="object-cover"
          style={{ objectPosition: style.doorPosition }}
        />
      </div>
      <h3 className={`mt-5 font-display text-4xl leading-tight ${style.text}`}>{villa.name}</h3>
      <p className="mt-2">{villa.shortDescription ?? t(`villas.${villa.key}.short`)}</p>
      <p className="mt-2 text-muted">
        {t("facts.sleeps")}: {villa.maxGuests}, {t("facts.bedrooms")}: {villa.bedrooms}, {t("facts.bathrooms")}:{" "}
        {villa.bathrooms}
      </p>
      {children}
    </Link>
  );
}
