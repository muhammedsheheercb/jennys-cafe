"use client";

import { useNow } from "@/lib/hooks";
import { formatTime, nowInZone, weekdayLabel } from "@/lib/hours";
import { type Restaurant, WEEKDAYS } from "@/lib/restaurant";

export function Hours({
  restaurant,
  compact = false,
  marble = false,
}: {
  restaurant: Restaurant | null;
  compact?: boolean;
  marble?: boolean;
}) {
  const now = useNow();
  const hours = restaurant?.opening_hours;
  if (!restaurant || !hours)
    return (
      <p className={marble ? "text-[var(--ink-2)]" : "text-mute"}>
        Opening hours aren’t available right now.
      </p>
    );
  const today = now
    ? nowInZone(restaurant.timezone, new Date(now)).weekday
    : null;
  const fmt = (t: string) => formatTime(t, restaurant.locale);
  return (
    <ul
      className={
        compact
          ? "space-y-1.5"
          : marble
            ? "divide-y divide-[rgb(20_26_51/0.12)]"
            : "divide-y divide-line border-y border-line"
      }
    >
      {WEEKDAYS.map((day) => {
        const row = hours[day];
        const isToday = day === today;
        const text =
          row && !row.closed && fmt(row.open) && fmt(row.close)
            ? `${fmt(row.open)} – ${fmt(row.close)}`
            : row?.closed
              ? "Closed"
              : "—";
        return (
          <li
            key={day}
            className={`flex items-center justify-between gap-4 ${compact ? "text-[14.5px]" : "py-3.5 text-[16px]"} ${marble ? (isToday ? "text-[var(--ink)]" : "text-[var(--ink-2)]") : isToday ? "text-cream" : "text-mute"}`}
          >
            <span className="flex items-center gap-3 whitespace-nowrap">
              <span
                className={`bulb !h-[7px] !w-[7px] ${isToday ? "" : marble ? "!bg-[rgb(20_26_51/0.18)] !shadow-none" : "bulb-off opacity-50"}`}
                aria-hidden
              />
              <span className={isToday ? "font-semibold" : ""}>
                {weekdayLabel(day, restaurant.locale)}
              </span>
              {isToday && !compact && (
                <span
                  className={`label !text-[11.5px] ${marble ? "!text-[var(--gold-deep)]" : "!text-gold-300"}`}
                >
                  Today
                </span>
              )}
            </span>
            <span
              className={`whitespace-nowrap tabular-nums ${isToday && marble ? "font-semibold text-[var(--gold-deep)]" : ""}`}
            >
              {text}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
