import type { VillaKey } from "./villas";

/** Listing numbers on hundeurlaub.de. */
export const HUNDEURLAUB_IDS: Record<VillaKey, string> = {
  ivanka: "6743",
  milka: "6647",
  vesna: "6646",
};

/**
 * Extra calendars, as iCal links set in the environment (ICAL_IVANKA, ICAL_MILKA, ICAL_VESNA).
 * Separate several links with a space. Private links stay out of the repository this way.
 */
export function getIcalUrls(villa: VillaKey): string[] {
  const value = process.env[`ICAL_${villa.toUpperCase()}`] ?? "";
  return value.split(/\s+/).filter(Boolean);
}
