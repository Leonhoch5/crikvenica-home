"use client";

import * as React from "react";
import { DayPicker } from "react-day-picker";
import { de, enGB, hr, it } from "date-fns/locale";
import { useLocale, useTranslations } from "next-intl";
import type { Availability, DayStatus } from "../lib/availability";
import { addDays, fromIso, toIso } from "../lib/dates";
import { canArrive, canStay } from "../lib/stay";

const DATE_FNS_LOCALES = { de, en: enGB, hr, it };

type BookingCalendarProps = {
  availability: Availability;
  arrival: string;
  departure: string;
  onChange: (arrival: string, departure: string) => void;
};

export function BookingCalendar({ availability, arrival, departure, onChange }: BookingCalendarProps) {
  const t = useTranslations("booking");
  const locale = useLocale() as keyof typeof DATE_FNS_LOCALES;
  const today = toIso(new Date());
  const lastKnown = Object.keys(availability).reduce((last, day) => (day > last ? day : last), today);

  // Open on the first month with a free week, not on months that are fully booked.
  const firstFreeWeek = Object.keys(availability)
    .sort()
    .find((day) => canArrive(availability, day, today) && canStay(availability, day, addDays(day, 7)));

  // With an arrival chosen, the next click sets the departure if every night in between is free.
  const choosingDeparture = arrival !== "" && departure === "";
  const isDeparture = (day: string) => choosingDeparture && canStay(availability, arrival, day);
  const isSelectable = (day: string) => isDeparture(day) || canArrive(availability, day, today);

  function choose(day: string) {
    if (isDeparture(day)) onChange(arrival, day);
    else if (canArrive(availability, day, today)) onChange(day, "");
  }

  const isDay = (test: (status: DayStatus) => boolean) => (date: Date) => {
    const day = toIso(date);
    const status = availability[day];
    return day >= today && status !== undefined && test(status);
  };

  return (
    <div>
      <DayPicker
        mode="range"
        locale={DATE_FNS_LOCALES[locale]}
        numberOfMonths={2}
        startMonth={fromIso(today)}
        defaultMonth={fromIso(firstFreeWeek ?? today)}
        endMonth={fromIso(lastKnown)}
        selected={arrival ? { from: fromIso(arrival), to: departure ? fromIso(departure) : undefined } : undefined}
        onSelect={(_, date) => choose(toIso(date))}
        disabled={(date) => !isSelectable(toIso(date))}
        modifiers={{
          free: isDay((status) => !status.morning && !status.night),
          booked: isDay((status) => status.morning && status.night),
          morningBooked: isDay((status) => status.morning && !status.night),
          nightBooked: isDay((status) => !status.morning && status.night),
          unknown: (date) => toIso(date) < today || availability[toIso(date)] === undefined,
        }}
        modifiersClassNames={{
          free: "day-free",
          booked: "day-booked",
          morningBooked: "day-morning-booked",
          nightBooked: "day-night-booked",
          unknown: "day-unknown",
        }}
      />
      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-base text-muted">
        <li className="flex items-center gap-2">
          <span aria-hidden className="day-free size-5" /> {t("free")}
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="day-booked flex h-5 items-center text-sm">12</span> {t("taken")}
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="day-morning-booked size-5 border border-line" /> {t("changeover")}
        </li>
      </ul>
    </div>
  );
}
