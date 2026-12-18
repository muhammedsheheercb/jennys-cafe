"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { usePageTransition } from "@/components/layout/page-transition";
import { Arrow, Wings } from "@/components/ui/icons";
import { useNow, useReduced } from "@/lib/hooks";
import { formatTime } from "@/lib/hours";
import { EASE_OUT_SOFT } from "@/lib/motion";
import { type Restaurant, routes } from "@/lib/restaurant";
import { dialOf } from "./countries";
import {
  ErrorText,
  Fieldset,
  GOLD_PILL,
  MonthButton,
  PhoneField,
  StepButton,
  TextField,
  TicketValue,
} from "./fields";
import {
  addDays,
  addMonths,
  type BookDay,
  DAY_PARTS,
  type DayPart,
  dayInfo,
  slotsFor,
  todayIn,
} from "./slots";

const GOLD_BG = "bg-[linear-gradient(180deg,#f3dc9c,var(--gold-400))]";

/**
 * Guest details. The reference validates these on its booking server, whose
 * messages are not visible client-side; these rules mirror the client
 * constraints (required flags, maxLength, input types).
 */
const guestSchema = z.object({
  guest_name: z.string().trim().min(1, "Tell us your name.").max(100),
  guest_email: z
    .string()
    .trim()
    .max(254)
    .refine((v) => v === "" || z.email().safeParse(v).success, {
      message: "That email doesn’t look right.",
    }),
  guest_country: z.string().length(2),
  guest_phone: z
    .string()
    .trim()
    .min(1, "Add a mobile number so we can confirm.")
    .max(30)
    .regex(/^[\d\s()+-]{6,}$/, "That number doesn’t look right."),
  notes: z.string().max(500),
});

type GuestValues = z.infer<typeof guestSchema>;

export function BookingForm({ restaurant }: { restaurant: Restaurant }) {
  const reduced = useReduced();
  const { go } = usePageTransition();
  const now = useNow();
  const today = now ? todayIn(restaurant, new Date(now)) : null;
  const lastDay = today ? addMonths(today, 12) : null;

  const firstOpen = useMemo(() => {
    if (!today) return "";
    for (let i = 0; i < 21; i++) {
      const d = dayInfo(restaurant, addDays(today, i), today);
      if (!d.closed && slotsFor(restaurant, d, new Date(now)).length)
        return d.date;
    }
    return "";
  }, [restaurant, today, now]);

  const [monthOffset, setMonthOffset] = useState(0);
  const monthStart = today
    ? addMonths(`${today.slice(0, 7)}-01`, monthOffset)
    : null;

  const monthDays = useMemo(() => {
    if (!monthStart || !today) return [];
    const out: (BookDay & { inRange: boolean })[] = [];
    for (
      let d = monthStart;
      d.slice(0, 7) === monthStart.slice(0, 7);
      d = addDays(d, 1)
    )
      out.push({
        ...dayInfo(restaurant, d, today),
        inRange: d >= today && !!lastDay && d <= lastDay,
      });
    return out;
  }, [restaurant, monthStart, today, lastDay]);

  const stripDays = useMemo(() => {
    const out = monthDays.filter((d) => d.inRange);
    if (!today || !lastDay || !out.length) return out;
    for (
      let d = addDays(out[out.length - 1].date, 1);
      out.length < 14 && d <= lastDay;
      d = addDays(d, 1)
    )
      out.push({ ...dayInfo(restaurant, d, today), inRange: true });
    return out;
  }, [monthDays, restaurant, today, lastDay]);

  const monthLabel = monthStart
    ? new Intl.DateTimeFormat(restaurant.locale, {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(`${monthStart}T12:00:00Z`))
    : "";

  const weekdayHeads = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) =>
        new Intl.DateTimeFormat(restaurant.locale, {
          weekday: "short",
          timeZone: "UTC",
        }).format(new Date(Date.UTC(2024, 0, 1 + i, 12))),
      ),
    [restaurant.locale],
  );

  const [party, setParty] = useState(2);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const chosenDate = date || firstOpen;
  const day =
    today && chosenDate ? dayInfo(restaurant, chosenDate, today) : undefined;
  const slots = useMemo(
    () => (day ? slotsFor(restaurant, day, new Date(now)) : []),
    [restaurant, day, now],
  );
  const parts = DAY_PARTS.filter((p) => slots.some((s) => s.part === p.key));
  const [partChoice, setPartChoice] = useState<DayPart | null>(null);
  const part =
    partChoice && parts.some((p) => p.key === partChoice)
      ? partChoice
      : parts[0]?.key;
  const slot = slots.find((s) => s.value === time);
  const ready = !!day && !!slot;

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<GuestValues>({
    resolver: zodResolver(guestSchema),
    defaultValues: {
      guest_name: "",
      guest_email: "",
      guest_country: "GB",
      guest_phone: "",
      notes: "",
    },
  });
  const country = watch("guest_country");

  const timeLabel = (v: string) =>
    formatTime(v.replace("+1", ""), restaurant.locale) ?? v;
  const monthShort = (iso: string) =>
    new Intl.DateTimeFormat(restaurant.locale, {
      month: "short",
      timeZone: "UTC",
    }).format(new Date(`${iso}T12:00:00Z`));
  const dayText = day
    ? day.today
      ? "today"
      : `${day.label} ${day.day} ${monthShort(day.date)}${today && day.date.slice(0, 4) !== today.slice(0, 4) ? ` ${day.date.slice(0, 4)}` : ""}`
    : null;

  // Out of scope: no reservation is created here. A valid request is handed to
  // the local /table-booking route, which intentionally renders the 404 page.
  const onValid = () => {
    if (!ready) return;
    go(routes.tableBooking);
  };

  const pickDay = (d: string) => {
    setDate(d);
    setTime("");
  };

  return (
    <form
      onSubmit={handleSubmit(onValid)}
      className="card overflow-clip"
      aria-busy={isSubmitting}
      noValidate
    >
      <input type="hidden" name="party_size" value={party} />
      <input type="hidden" name="date" value={chosenDate} />
      <input type="hidden" name="time" value={time} />
      <input type="hidden" name="guest_dial" value={dialOf(country)} />
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden
      />
      <div className="p-2.5 md:p-3">
        <div className="marble rounded-[calc(var(--radius)-8px)] px-5 pb-6 pt-6 md:px-9 md:pb-8 md:pt-8">
          <div className="flex items-center justify-between gap-4">
            <p className="label !text-[11.5px] !text-[var(--ink-2)]">
              Your table
            </p>
            <Wings
              className="w-12 opacity-80 md:w-14"
              style={{ background: "linear-gradient(180deg,#b08a3e,#7d5c1d)" }}
            />
          </div>
          <p
            className="display mt-3 text-[1.75rem] leading-[1.25] text-[var(--ink)] md:text-[2.4rem]"
            aria-live="polite"
          >
            A table for{" "}
            <span className="whitespace-nowrap">
              <TicketValue value={String(party)} />,
            </span>{" "}
            <span className="whitespace-nowrap">
              <TicketValue value={dayText} />,
            </span>{" "}
            <span className="whitespace-nowrap">
              at <TicketValue value={slot ? timeLabel(slot.value) : null} />.
            </span>
          </p>
          <p className="mt-3 text-[15px] text-[var(--ink-2)]">
            {ready
              ? "Now tell us who it’s for."
              : "Pick a day and a time below."}
          </p>
        </div>
      </div>

      <div className="px-5 pb-3 md:px-10 md:pb-10">
        <Fieldset label="How many">
          <div className="flex flex-wrap items-center gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
              const on = party === n;
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => setParty(n)}
                  aria-pressed={on}
                  className={`relative isolate flex h-12 w-12 items-center justify-center rounded-full border text-[16px] tabular-nums transition-colors ${on ? "border-transparent font-semibold text-[#1a1306]" : "border-line-strong hover:border-gold/60"}`}
                >
                  {on && (
                    <motion.span
                      layoutId="book-guests"
                      className={`absolute inset-0 -z-10 rounded-full ${GOLD_BG}`}
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                    />
                  )}
                  {n}
                </button>
              );
            })}
            {party > 8 ? (
              <span
                className={`flex h-12 items-center gap-1 rounded-full ${GOLD_BG} px-1.5 text-[#1a1306]`}
              >
                <StepButton
                  onClick={() => setParty((p) => (p - 1 < 9 ? 8 : p - 1))}
                  label="Fewer guests"
                >
                  −
                </StepButton>
                <span className="w-7 text-center text-[16px] font-semibold tabular-nums">
                  {party}
                </span>
                <StepButton
                  onClick={() => setParty((p) => Math.min(20, p + 1))}
                  label="More guests"
                >
                  +
                </StepButton>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setParty(9)}
                className="h-12 rounded-full border border-line-strong px-5 text-[15px] text-mute hover:border-gold/60 hover:text-cream"
              >
                9+
              </button>
            )}
          </div>
          {party > 8 && (
            <p className="mt-2 text-[13px] text-mute">
              A big table: we’ll ring to confirm.
            </p>
          )}
        </Fieldset>

        <Fieldset label="Which day">
          <div className="mb-3 flex items-center justify-between gap-3">
            <MonthButton
              dir={-1}
              disabled={monthOffset === 0}
              onClick={() => setMonthOffset((m) => Math.max(0, m - 1))}
            />
            <p
              className="display text-[1.3rem] md:text-[1.5rem]"
              aria-live="polite"
            >
              {monthLabel}
            </p>
            <MonthButton
              dir={1}
              disabled={monthOffset === 12}
              onClick={() => setMonthOffset((m) => Math.min(12, m + 1))}
            />
          </div>
          <div key={monthStart} className="swipe -mx-5 !gap-2 md:!hidden">
            {stripDays.map((d) => {
              const on = d.date === chosenDate;
              return (
                <button
                  key={d.date}
                  type="button"
                  disabled={d.closed}
                  onClick={() => pickDay(d.date)}
                  aria-pressed={on}
                  aria-label={`${d.label} ${d.day} ${monthShort(d.date)}${d.closed ? ", closed" : ""}`}
                  className={`relative isolate flex w-[62px] flex-col items-center rounded-2xl border py-2.5 transition-colors ${d.closed ? "cursor-not-allowed border-transparent opacity-35" : on ? "border-transparent text-[#1a1306]" : "border-line-strong hover:border-gold/60"}`}
                >
                  {on && !d.closed && (
                    <motion.span
                      layoutId="book-day"
                      className={`absolute inset-0 -z-10 rounded-2xl ${GOLD_BG}`}
                      transition={GOLD_PILL}
                    />
                  )}
                  <span className="text-[11.5px] font-semibold uppercase tracking-[0.08em]">
                    {d.today ? "Today" : d.label}
                  </span>
                  <span className="display mt-0.5 text-[1.45rem] tabular-nums leading-none">
                    {d.day}
                  </span>
                  <span
                    className={`mt-1 text-[11.5px] ${on ? "text-[#1a1306]/70" : "text-mute-2"}`}
                  >
                    {monthShort(d.date)}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="hidden grid-cols-7 gap-1.5 md:grid">
            {weekdayHeads.map((w) => (
              <span
                key={w}
                className="pb-1 text-center text-[11.5px] font-semibold uppercase tracking-[0.08em] text-mute-2"
              >
                {w}
              </span>
            ))}
            {monthDays.length > 0 &&
              Array.from(
                {
                  length:
                    (new Date(`${monthDays[0].date}T12:00:00Z`).getUTCDay() +
                      6) %
                    7,
                },
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed leading blanks
                (_, i) => <span key={`blank-${i}`} aria-hidden />,
              )}
            {monthDays.map((d) => {
              const on = d.date === chosenDate;
              const off = d.closed || !d.inRange;
              return (
                <button
                  key={d.date}
                  type="button"
                  disabled={off}
                  onClick={() => pickDay(d.date)}
                  aria-pressed={on}
                  aria-label={`${d.label} ${d.day} ${monthShort(d.date)}${d.closed && d.inRange ? ", closed" : ""}`}
                  className={`relative isolate flex h-12 flex-col items-center justify-center rounded-xl border text-[16px] tabular-nums transition-colors ${off ? "cursor-not-allowed border-transparent text-mute-2 opacity-40" : on ? "border-transparent font-semibold text-[#1a1306]" : "border-line hover:border-gold/60"}`}
                >
                  {on && !off && (
                    <motion.span
                      layoutId="book-cal"
                      className={`absolute inset-0 -z-10 rounded-xl ${GOLD_BG}`}
                      transition={GOLD_PILL}
                    />
                  )}
                  {d.day}
                  {d.today && (
                    <span
                      aria-hidden
                      className={`absolute bottom-1.5 h-1 w-1 rounded-full ${on ? "bg-[#1a1306]" : "bg-gold"}`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </Fieldset>

        <Fieldset label="What time">
          {parts.length > 1 && (
            <div className="mb-4 inline-flex gap-1 rounded-full border border-line p-1">
              {parts.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setPartChoice(p.key)}
                  className={`relative isolate min-h-11 rounded-full px-5 text-[14px] font-semibold ${part === p.key ? "text-night-900" : "text-mute hover:text-cream"}`}
                >
                  {part === p.key && (
                    <motion.span
                      layoutId="book-part"
                      className="absolute inset-0 -z-10 rounded-full bg-cream"
                      transition={GOLD_PILL}
                    />
                  )}
                  {p.label}
                </button>
              ))}
            </div>
          )}
          {slots.length ? (
            <div
              key={`${day?.date}-${part}`}
              className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6"
            >
              {slots
                .filter((s) => s.part === part)
                .map((s, i) => {
                  const on = s.value === time;
                  return (
                    <motion.button
                      key={s.value}
                      initial={reduced ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.4,
                        ease: EASE_OUT_SOFT,
                        delay: 0.03 * i,
                      }}
                      type="button"
                      onClick={() => setTime(s.value)}
                      aria-pressed={on}
                      className={`relative isolate min-h-11 rounded-full border text-[15px] tabular-nums transition-colors ${on ? "border-transparent font-semibold text-[#1a1306]" : "border-line-strong hover:border-gold/60"}`}
                    >
                      {on && (
                        <motion.span
                          layoutId="book-time"
                          className={`absolute inset-0 -z-10 rounded-full ${GOLD_BG}`}
                          transition={GOLD_PILL}
                        />
                      )}
                      {timeLabel(s.value)}
                    </motion.button>
                  );
                })}
            </div>
          ) : (
            <p className="text-[15px] text-mute">
              {day
                ? "No more times today. Pick another day."
                : "Finding times…"}
            </p>
          )}
        </Fieldset>

        <AnimatePresence initial={false}>
          {ready && (
            <motion.div
              key="who"
              initial={reduced ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.5, ease: EASE_OUT_SOFT }}
              className="overflow-hidden"
            >
              <Fieldset label="Who for">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <TextField
                    label="Name"
                    name="guest_name"
                    registration={register("guest_name")}
                    error={errors.guest_name?.message}
                    autoComplete="name"
                    maxLength={100}
                  />
                  <TextField
                    label="Email"
                    name="guest_email"
                    registration={register("guest_email")}
                    error={errors.guest_email?.message}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    maxLength={254}
                    hint="We'll email you when your table is confirmed."
                    optional
                  />
                  <div className="sm:col-span-2">
                    <PhoneField
                      country={country}
                      countryRegistration={register("guest_country")}
                      phoneRegistration={register("guest_phone")}
                      error={errors.guest_phone?.message}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <TextField
                      label="Anything we should know?"
                      name="notes"
                      registration={register("notes")}
                      error={errors.notes?.message}
                      optional
                    />
                  </div>
                </div>
              </Fieldset>
              {errors.root?.message && (
                <ErrorText>{errors.root.message}</ErrorText>
              )}
              <div className="mt-2 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-xs text-[14px] text-mute">
                  The team confirms every request, usually quickly.
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn btn-gold w-full disabled:opacity-60 sm:w-auto"
                >
                  {isSubmitting ? "Sending…" : "Request this table"} <Arrow />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}
