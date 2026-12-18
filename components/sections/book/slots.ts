import { nowInZone, toMinutes } from "@/lib/hours";
import { type Restaurant, WEEKDAYS, type Weekday } from "@/lib/restaurant";

export type DayPart = "morning" | "afternoon" | "evening";

export interface Slot {
  value: string;
  label: string;
  part: DayPart;
}

export interface BookDay {
  date: string;
  weekday: Weekday;
  label: string;
  day: number;
  closed: boolean;
  today: boolean;
}

export const DAY_PARTS: { key: DayPart; label: string }[] = [
  { key: "morning", label: "Morning" },
  { key: "afternoon", label: "Afternoon" },
  { key: "evening", label: "Evening" },
];

/** Half-hourly slots from opening until an hour before close (30 min lead time today). */
export function slotsFor(
  r: Restaurant,
  day: BookDay,
  now: Date = new Date(),
): Slot[] {
  const row = r.opening_hours?.[day.weekday];
  if (!row || row.closed) return [];
  const open = toMinutes(row.open);
  const close = toMinutes(row.close);
  if (open === null || close === null) return [];
  const last = (close < open ? close + 1440 : close) - 60;
  const earliest = day.today ? nowInZone(r.timezone, now).minutes + 30 : -1;
  const slots: Slot[] = [];
  for (let t = 30 * Math.ceil(open / 30); t <= last; t += 30) {
    if (t <= earliest) continue;
    const nextDay = t >= 1440;
    const h = Math.floor((t % 1440) / 60);
    const m = t % 60;
    const hhmm = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    const label = new Intl.DateTimeFormat(r.locale, {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(2000, 0, 1, h, m)));
    slots.push({
      value: nextDay ? `${hhmm}+1` : hhmm,
      label,
      part: t < 720 ? "morning" : t < 1020 ? "afternoon" : "evening",
    });
  }
  return slots;
}

export function addDays(iso: string, n: number): string {
  const [y, mo, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, mo - 1, d + n)).toISOString().slice(0, 10);
}

export function addMonths(iso: string, n: number): string {
  const [y, mo, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, mo - 1 + n, d)).toISOString().slice(0, 10);
}

export function dayInfo(r: Restaurant, date: string, today: string): BookDay {
  const d = new Date(`${date}T12:00:00Z`);
  const weekday = WEEKDAYS[(d.getUTCDay() + 6) % 7];
  const row = r.opening_hours?.[weekday];
  return {
    date,
    weekday,
    label: new Intl.DateTimeFormat(r.locale, {
      weekday: "short",
      timeZone: "UTC",
    }).format(d),
    day: d.getUTCDate(),
    closed:
      !row ||
      row.closed ||
      toMinutes(row.open) === null ||
      toMinutes(row.close) === null,
    today: date === today,
  };
}

export function todayIn(r: Restaurant, now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: r.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
