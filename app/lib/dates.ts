/** Calendar days are passed around as "YYYY-MM-DD" strings so time zones can't shift them. */
export function toIso(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function fromIso(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(iso: string, amount: number): string {
  const date = fromIso(iso);
  date.setDate(date.getDate() + amount);
  return toIso(date);
}

/** Every night of a stay, named after the evening it starts on. The departure day is not a night. */
export function nightsBetween(arrival: string, departure: string): string[] {
  const nights: string[] = [];
  for (let day = arrival; day < departure; day = addDays(day, 1)) nights.push(day);
  return nights;
}

export function isIsoDay(value: unknown): value is string {
  return typeof value === "string"
    && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && toIso(fromIso(value)) === value;
}
