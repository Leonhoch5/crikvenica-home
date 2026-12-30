import type { Availability } from "./availability";
import { nightsBetween } from "./dates";
import type { SeasonPrice } from "./prices";

export type Stay = { arrival: string; departure: string };

export function canArrive(availability: Availability, day: string, today: string): boolean {
  const status = availability[day];
  return day >= today && status !== undefined && !status.night;
}

/** All nights must be free. The departure day itself may already be the next guests' arrival day. */
export function canStay(availability: Availability, arrival: string, departure: string): boolean {
  if (departure <= arrival) return false;
  return nightsBetween(arrival, departure).every((night) => availability[night]?.night === false);
}

function parseEuro(value: string): number {
  return Number(value.replace(/[^\d,]/g, "").replace(",", "."));
}

function parseRange(range: string): [string, string] | null {
  const dates = [...range.matchAll(/(\d{2})\.(\d{2})\.(\d{4})/g)].map((m) => `${m[3]}-${m[2]}-${m[1]}`);
  return dates.length === 2 ? [dates[0], dates[1]] : null;
}

function seasonFor(prices: SeasonPrice[], night: string): SeasonPrice | undefined {
  return prices.find((price) => {
    const range = parseRange(price.dateRange);
    return range !== null && night >= range[0] && night <= range[1];
  });
}

/** Adds up the nightly prices. Null if a night has no published price, so no total is made up. */
export function estimatePrice(prices: SeasonPrice[], stay: Stay): number | null {
  let total = 0;
  for (const night of nightsBetween(stay.arrival, stay.departure)) {
    const price = parseEuro(seasonFor(prices, night)?.perNight ?? "");
    if (!(price > 0)) return null;
    total += price;
  }
  return total;
}

export function minimumNights(prices: SeasonPrice[], arrival: string): number {
  return seasonFor(prices, arrival)?.minNights ?? 1;
}
