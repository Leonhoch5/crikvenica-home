"use client";

import * as React from "react";
import { useFormatter, useTranslations } from "next-intl";
import type { Availability } from "../lib/availability";
import { fromIso, nightsBetween } from "../lib/dates";
import type { SeasonPrice } from "../lib/prices";
import { estimatePrice, minimumNights } from "../lib/stay";
import { BookingCalendar } from "./BookingCalendar";
import { ContactForm } from "./ContactForm";

type VillaBookingProps = {
  villaName: string;
  villaNames: string[];
  availability: Availability | null;
  prices: SeasonPrice[];
  contactTitle: string;
  contactText: string;
};

export function VillaBooking({ villaName, villaNames, availability, prices, contactTitle, contactText }: VillaBookingProps) {
  const t = useTranslations("booking");
  const [arrival, setArrival] = React.useState("");
  const [departure, setDeparture] = React.useState("");

  function change(nextArrival: string, nextDeparture: string) {
    setArrival(nextArrival);
    setDeparture(nextDeparture);
  }

  return (
    <>
      <section className="wrap pb-20 sm:pb-24">
        <h2 className="title">{t("title")}</h2>
        {availability === null ? (
          <p className="mt-6 max-w-2xl">{t("unavailable")}</p>
        ) : (
          <div className="mt-8 grid gap-10 lg:grid-cols-[5fr_3fr] lg:gap-16">
            <BookingCalendar availability={availability} arrival={arrival} departure={departure} onChange={change} />
            <StaySummary prices={prices} arrival={arrival} departure={departure} onClear={() => change("", "")} />
          </div>
        )}
        <PriceTable prices={prices} />
      </section>

      <section id="contact" className="bg-stone">
        <div className="wrap grid gap-x-20 gap-y-8 py-16 sm:py-20 lg:grid-cols-2">
          <div>
            <h2 className="title">{contactTitle}</h2>
            <p className="mt-4 max-w-md">{contactText}</p>
          </div>
          <ContactForm
            villas={villaNames}
            initialVilla={villaName}
            arrival={arrival}
            departure={departure}
            onDatesChange={change}
          />
        </div>
      </section>
    </>
  );
}

type StaySummaryProps = { prices: SeasonPrice[]; arrival: string; departure: string; onClear: () => void };

function StaySummary({ prices, arrival, departure, onClear }: StaySummaryProps) {
  const t = useTranslations("booking");
  const format = useFormatter();
  const date = (iso: string) => format.dateTime(fromIso(iso), { day: "numeric", month: "long", year: "numeric" });

  if (!arrival || !departure) {
    return (
      <p aria-live="polite" className="border-t border-line pt-5 text-lg lg:mt-12">
        {arrival ? t("pickDeparture", { date: date(arrival) }) : t("pickArrival")}
      </p>
    );
  }

  const nights = nightsBetween(arrival, departure).length;
  const minimum = minimumNights(prices, arrival);
  const estimate = estimatePrice(prices, { arrival, departure });

  return (
    <div aria-live="polite" className="border-t border-line pt-5 lg:mt-12">
      <p className="text-lg font-semibold">
        {date(arrival)} – {date(departure)}
      </p>
      <p>{t("nights", { count: nights })}</p>
      {nights < minimum ? (
        <p className="mt-4 font-semibold text-vesna">{t("minStay", { count: minimum })}</p>
      ) : estimate === null ? (
        <p className="mt-4">{t("noEstimate")}</p>
      ) : (
        <>
          <p className="mt-5">{t("estimate")}</p>
          <p className="font-display text-5xl leading-tight">
            {format.number(estimate, { style: "currency", currency: "EUR", maximumFractionDigits: 0 })}
          </p>
          <p className="mt-2 text-base text-muted">{t("estimateNote")}</p>
        </>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <a href="#contact" className="button">
          {t("ask")}
        </a>
        <button type="button" onClick={onClear} className="min-h-11 cursor-pointer underline underline-offset-4 hover:text-shutter">
          {t("clear")}
        </button>
      </div>
    </div>
  );
}

function PriceTable({ prices }: { prices: SeasonPrice[] }) {
  const t = useTranslations("prices");
  if (prices.length === 0) return null;

  return (
    <div className="mt-14 overflow-x-auto">
      <table className="w-full max-w-3xl border-collapse text-left text-[0.82rem] sm:text-[1.0625rem]">
        <caption className="mb-3 text-left font-display text-3xl">{t("caption")}</caption>
        <thead className="text-muted">
          <tr>
            <th scope="col" className="py-2 pr-2 font-normal sm:pr-4">{t("season")}</th>
            <th scope="col" className="py-2 pr-2 font-normal sm:pr-4">{t("period")}</th>
            <th scope="col" className="py-2 pr-2 text-right sm:pr-4 font-normal">{t("perNight")}</th>
            <th scope="col" className="py-2 text-right font-normal">{t("perWeek")}</th>
          </tr>
        </thead>
        <tbody>
          {prices.map((price) => {
            const key = `season${price.season.replace("Saison ", "").toUpperCase()}`;
            return (
              <tr key={price.season} className="border-t border-line">
                <th scope="row" className="py-3 pr-2 font-semibold sm:pr-4">{t.has(key) ? t(key) : price.season}</th>
                <td className="py-3 pr-2 sm:pr-4">{price.dateRange}</td>
                <td className="py-3 pr-2 text-right sm:pr-4 whitespace-nowrap">{price.perNight}</td>
                <td className="py-3 text-right whitespace-nowrap">{price.perWeek}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
