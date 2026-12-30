import { addDays, isIsoDay } from "./dates";
import type { Availability } from "./availability";

function toDay(value: string): string | null {
  const match = value.trim().match(/^(\d{4})(\d{2})(\d{2})/);
  if (!match) return null;
  const iso = `${match[1]}-${match[2]}-${match[3]}`;
  return isIsoDay(iso) ? iso : null;
}

/** Reads the booked periods from an iCal export (Airbnb, Booking.com, Vrbo and similar). */
export function parseIcal(text: string): Availability | null {
  if (!text.includes("BEGIN:VCALENDAR")) return null;

  const days: Availability = {};
  // Long lines are folded: a line break followed by a space or tab continues the line.
  const unfolded = text.replace(/\r?\n[ \t]/g, "");

  for (const event of unfolded.split("BEGIN:VEVENT").slice(1)) {
    if (/^STATUS:CANCELLED/m.test(event)) continue;
    const start = toDay(event.match(/^DTSTART[^:\r\n]*:(.+)$/m)?.[1] ?? "");
    if (!start) continue;
    const end = toDay(event.match(/^DTEND[^:\r\n]*:(.+)$/m)?.[1] ?? "") ?? addDays(start, 1);

    for (let day = start; day < end; day = addDays(day, 1)) {
      days[day] = { morning: day === start ? (days[day]?.morning ?? false) : true, night: true };
    }
    days[end] = { morning: true, night: days[end]?.night ?? false };
  }
  return days;
}
