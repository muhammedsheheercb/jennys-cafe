import { type Restaurant, WEEKDAYS, type Weekday } from "./restaurant";

export function toMinutes(value: string | null | undefined): number | null {
  const m = value ? /^(\d{1,2}):(\d{2})/.exec(value.trim()) : null;
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h > 23 || min > 59 ? null : 60 * h + min;
}

export function formatTime(value: string, locale: string): string | null {
  const total = toMinutes(value);
  if (total === null) return null;
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  if (!locale.startsWith("en")) {
    const d = new Date(Date.UTC(2000, 0, 1, h, m));
    try {
      return new Intl.DateTimeFormat(locale, {
        hour: "numeric",
        minute: "2-digit",
        timeZone: "UTC",
      }).format(d);
    } catch {
      return value ?? null;
    }
  }
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return m === 0
    ? `${hour}${suffix}`
    : `${hour}.${String(m).padStart(2, "0")}${suffix}`;
}

export function nowInZone(
  timezone: string,
  date: Date = new Date(),
): { weekday: Weekday; minutes: number } {
  const opts: Intl.DateTimeFormatOptions = {
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  };
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat("en-GB", {
      ...opts,
      timeZone: timezone,
    }).formatToParts(date);
  } catch {
    parts = new Intl.DateTimeFormat("en-GB", opts).formatToParts(date);
  }
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const wd = get("weekday").toLowerCase();
  return {
    weekday: (WEEKDAYS as readonly string[]).includes(wd)
      ? (wd as Weekday)
      : "monday",
    minutes: (Number(get("hour")) % 24) * 60 + Number(get("minute")),
  };
}

export type OpenState =
  | { state: "unknown" }
  | { state: "open" | "closing-soon"; until: string | null }
  | { state: "closed"; next: { weekday: Weekday; time: string | null } | null };

export function openState(r: Restaurant, date: Date = new Date()): OpenState {
  const hours = r.opening_hours;
  if (!hours) return { state: "unknown" };
  const { weekday, minutes } = nowInZone(r.timezone, date);
  const idx = WEEKDAYS.indexOf(weekday);
  const at = (offset: number) => {
    const d = WEEKDAYS[(idx + offset + 7) % 7];
    return { d, row: hours[d] };
  };
  const prev = at(-1).row;
  if (prev && !prev.closed) {
    const o = toMinutes(prev.open);
    const c = toMinutes(prev.close);
    if (o !== null && c !== null && c < o && minutes < c)
      return {
        state: c - minutes <= 45 ? "closing-soon" : "open",
        until: formatTime(prev.close, r.locale),
      };
  }
  const today = hours[weekday];
  if (today && !today.closed) {
    const o = toMinutes(today.open);
    const c = toMinutes(today.close);
    if (o !== null && c !== null) {
      const overnight = c < o;
      if (overnight ? minutes >= o : minutes >= o && minutes < c)
        return {
          state:
            (overnight ? c + 1440 - minutes : c - minutes) <= 45
              ? "closing-soon"
              : "open",
          until: formatTime(today.close, r.locale),
        };
      if (minutes < o)
        return {
          state: "closed",
          next: { weekday, time: formatTime(today.open, r.locale) },
        };
    }
  }
  for (let i = 1; i <= 7; i += 1) {
    const { d, row } = at(i);
    if (row && !row.closed && toMinutes(row.open) !== null)
      return {
        state: "closed",
        next: { weekday: d, time: formatTime(row.open, r.locale) },
      };
  }
  return { state: "closed", next: null };
}

export function weekdayLabel(
  day: Weekday,
  locale: string,
  style: "long" | "short" = "long",
): string {
  const d = new Date(Date.UTC(2024, 0, 1 + WEEKDAYS.indexOf(day)));
  try {
    return new Intl.DateTimeFormat(locale, {
      weekday: style,
      timeZone: "UTC",
    }).format(d);
  } catch {
    return day;
  }
}
