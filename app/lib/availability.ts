import { HUNDEURLAUB_IDS, getIcalUrls } from "./calendarSources";
import { isIsoDay } from "./dates";
import { parseIcal } from "./ical";
import type { VillaKey } from "./villas";

/**
 * What is taken on one day. Guests leave in the morning and arrive in the afternoon,
 * so a changeover day can end one stay and start the next.
 */
export type DayStatus = { morning: boolean; night: boolean };
export type Availability = Record<string, DayStatus>;

const REVALIDATE_SECONDS = 3600;
const TIMEOUT_MS = 8000;

/** Turns the hundeurlaub.de reply into day statuses, or null if it isn't a usable calendar. */
export function parseHundeurlaub(data: unknown): Availability | null {
  if (!data || typeof data !== "object") return null;
  // Current replies nest the days under "availability"; older ones had them at the top level.
  const source = "availability" in data ? data.availability : data;
  if (!source || typeof source !== "object") return null;

  const days: Availability = {};
  for (const [date, value] of Object.entries(source)) {
    if (!isIsoDay(date) || !value || typeof value !== "object") continue;
    const { is_occupied, is_start, is_end } = value as Record<string, unknown>;
    if (typeof is_occupied !== "boolean") continue;
    days[date] = {
      morning: is_end === true || (is_occupied && is_start !== true),
      night: is_start === true || (is_occupied && is_end !== true),
    };
  }
  return Object.keys(days).length > 0 ? days : null;
}

/**
 * Adds the bookings from other calendars. Only the first calendar lists free days,
 * so days it doesn't cover stay unknown.
 */
export function mergeAvailability(base: Availability, others: Availability[]): Availability {
  return Object.fromEntries(
    Object.entries(base).map(([date, status]) => [
      date,
      {
        morning: status.morning || others.some((other) => other[date]?.morning),
        night: status.night || others.some((other) => other[date]?.night),
      },
    ]),
  );
}

async function load(url: string): Promise<Response> {
  const response = await fetch(url, {
    next: { revalidate: REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}

async function loadHundeurlaub(villa: VillaKey): Promise<Availability | null> {
  const yearMonth = new Date().toISOString().slice(0, 7);
  const response = await load(
    `https://calendar.hundeurlaub.de/de/api/widgets/accommodation/property/${HUNDEURLAUB_IDS[villa]}/${yearMonth}/yearly-availability/`,
  );
  return parseHundeurlaub(await response.json());
}

/**
 * Availability from every calendar of a villa, or null if any of them can't be read.
 * Showing nothing is safer than showing a booked week as free.
 */
export async function getAvailability(villa: VillaKey): Promise<Availability | null> {
  const sources: { name: string; result: Promise<Availability | null> }[] = [
    { name: "hundeurlaub.de", result: loadHundeurlaub(villa) },
    ...getIcalUrls(villa).map((url, index) => ({
      name: `iCal ${index + 1}`,
      result: load(url).then((response) => response.text()).then(parseIcal),
    })),
  ];

  const results = await Promise.allSettled(sources.map((source) => source.result));
  const calendars: Availability[] = [];
  results.forEach((result, index) => {
    if (result.status === "fulfilled" && result.value) {
      calendars.push(result.value);
      return;
    }
    // The link itself is left out of the log: iCal links are private.
    const reason = result.status === "rejected" ? String(result.reason) : "unexpected format";
    console.error(`Calendar "${sources[index].name}" for ${villa} failed: ${reason}`);
  });

  if (calendars.length !== sources.length) return null;
  const [base, ...others] = calendars;
  return mergeAvailability(base, others);
}
