"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { VillaContent } from "../lib/strapi";
import { guestCapacity } from "../lib/villas";
import { VillaDoor } from "./VillaDoor";

export function VillaPicker({ villas, title, subtitle }: { villas: VillaContent[]; title: string; subtitle: string }) {
  const t = useTranslations("doors");
  const [guests, setGuests] = React.useState(2);
  const largest = Math.max(...villas.map((villa) => guestCapacity(villa.maxGuests) ?? 0), 2);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div className="max-w-2xl">
          <h2 className="title">{title}</h2>
          <p className="mt-4">{subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <span>{t("we")}</span>
          <button type="button" className="square-button" aria-label={t("fewer")} onClick={() => setGuests((n) => Math.max(1, n - 1))}>
            −
          </button>
          <span aria-live="polite" className="min-w-8 text-center text-2xl">
            {guests}
          </span>
          <button type="button" className="square-button" aria-label={t("more")} onClick={() => setGuests((n) => Math.min(largest, n + 1))}>
            +
          </button>
          <span>{t("guests", { count: guests })}</span>
        </div>
      </div>

      <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-3">
        {villas.map((villa) => {
          const capacity = guestCapacity(villa.maxGuests);
          return (
            <VillaDoor key={villa.key} villa={villa} shape="tall">
              {capacity !== null && (
                <p className={`mt-3 font-semibold ${guests <= capacity ? "" : "text-muted"}`}>
                  {t(guests <= capacity ? "fits" : "tooSmall", { count: guests })}
                </p>
              )}
            </VillaDoor>
          );
        })}
      </div>
    </>
  );
}
