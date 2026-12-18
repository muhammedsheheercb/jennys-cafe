import { nowInZone } from "./hours";
import { happyHour, WEEKDAYS } from "./restaurant";

/** Whether the lunch happy hour is running at the given timestamp (ms). */
export function happyHourOn(timestamp: number): boolean {
  if (!timestamp || !happyHour.running) return false;
  const { weekday, minutes } = nowInZone("Europe/London", new Date(timestamp));
  const day = WEEKDAYS.indexOf(weekday);
  return (
    day >= WEEKDAYS.indexOf(happyHour.days.from) &&
    day <= WEEKDAYS.indexOf(happyHour.days.to) &&
    minutes >= happyHour.window.start &&
    minutes < happyHour.window.end
  );
}
