"use client";

import { useOpen } from "@/lib/hooks";
import type { Restaurant } from "@/lib/restaurant";

export function OpenChip({
  restaurant,
  className = "",
}: {
  restaurant: Restaurant | null;
  className?: string;
}) {
  const open = useOpen(restaurant);
  const live = open.state === "open" || open.state === "closing-soon";
  return (
    <p
      className={`inline-flex min-h-9 items-center gap-2.5 text-[14px] text-cream ${className}`}
      aria-live="polite"
    >
      <span className={`bulb ${live ? "bulb-live" : "bulb-off"}`} aria-hidden />
      {open.word ? (
        <span>
          <span className="font-semibold">{open.word}</span>
          {open.detail && <span className="text-mute"> · {open.detail}</span>}
        </span>
      ) : (
        <span className="text-mute">Stanley Square, Sale</span>
      )}
    </p>
  );
}
