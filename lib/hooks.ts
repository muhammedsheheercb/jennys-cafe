"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { openState, weekdayLabel } from "./hours";
import type { Restaurant } from "./restaurant";

let now = 0;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;

function subscribeNow(cb: () => void) {
  listeners.add(cb);
  if (!now) now = Date.now();
  if (!timer)
    timer = setInterval(() => {
      now = Date.now();
      for (const l of listeners) l();
    }, 60_000);
  return () => {
    listeners.delete(cb);
    if (!listeners.size && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

/** Minute-resolution clock. Returns 0 during SSR and hydration. */
export function useNow(): number {
  return useSyncExternalStore(
    subscribeNow,
    () => {
      if (!now) now = Date.now();
      return now;
    },
    () => 0,
  );
}

export function useMedia(query: string, fallback = false): boolean {
  const subscribe = useCallback(
    (cb: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => fallback,
  );
}

export function useReduced(): boolean {
  return useMedia("(prefers-reduced-motion: reduce)");
}

const noopSubscribe = () => () => {};

/** Reads a client-only value without a hydration mismatch. */
export function useClientValue<T>(getValue: () => T, serverValue: T): T {
  return useSyncExternalStore(noopSubscribe, getValue, () => serverValue);
}

export type OpenInfo = {
  state: "loading" | "open" | "closing-soon" | "closed" | "unknown";
  word: string;
  detail: string | null;
};

export function useOpen(r: Restaurant | null | undefined): OpenInfo {
  const t = useNow();
  return useMemo<OpenInfo>(() => {
    if (!r || !t) return { state: "loading", word: "", detail: null };
    const s = openState(r, new Date(t));
    if (s.state === "open")
      return {
        state: s.state,
        word: "Open now",
        detail: s.until ? `until ${s.until}` : null,
      };
    if (s.state === "closing-soon")
      return {
        state: s.state,
        word: "Closing soon",
        detail: s.until ? `last orders before ${s.until}` : null,
      };
    if (s.state === "closed") {
      if (!s.next) return { state: s.state, word: "Closed", detail: null };
      const todayName = new Intl.DateTimeFormat("en-GB", {
        weekday: "long",
        timeZone: r.timezone,
      })
        .format(new Date(t))
        .toLowerCase();
      const when =
        s.next.weekday === todayName
          ? "today"
          : weekdayLabel(s.next.weekday, r.locale);
      return {
        state: s.state,
        word: "Closed",
        detail: s.next.time ? `opens ${s.next.time} ${when}` : null,
      };
    }
    return { state: "unknown", word: "", detail: null };
  }, [r, t]);
}
