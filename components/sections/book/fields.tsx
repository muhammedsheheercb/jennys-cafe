"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { InputHTMLAttributes, ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { Arrow } from "@/components/ui/icons";
import { EASE_OUT_SOFT } from "@/lib/motion";
import { COUNTRIES, dialOf, flagOf } from "./countries";

export const GOLD_PILL = {
  type: "spring",
  stiffness: 420,
  damping: 36,
} as const;

export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <p className="mt-2 text-[14px] text-gold-300" role="alert">
      {children}
    </p>
  );
}

export function Fieldset({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="grid min-w-0 gap-3 border-b border-line py-5 last:border-b-0 md:grid-cols-[8rem_1fr] md:items-start md:gap-6 md:py-6">
      <legend className="contents">
        <span className="label md:pt-3.5">{label}</span>
      </legend>
      <div className="min-w-0">{children}</div>
    </fieldset>
  );
}

/** A word in the ticket sentence that rolls up when its value changes. */
export function TicketValue({ value }: { value: string | null }) {
  return (
    <span className="relative inline-flex overflow-hidden pb-1 align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value ?? "…"}
          initial={{ y: "70%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-70%", opacity: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT_SOFT }}
          className={`block px-0.5 ${value ? "accent" : "text-cream/35 [.marble_&]:text-[rgb(20_26_51/0.35)]"}`}
        >
          {value ?? "…"}
        </motion.span>
      </AnimatePresence>
      <span
        aria-hidden
        className={`absolute inset-x-0 bottom-0 h-px ${value ? "bg-gold/70 [.marble_&]:bg-[var(--gold-deep)]" : "bg-cream/25 [.marble_&]:bg-[rgb(20_26_51/0.25)]"}`}
      />
    </span>
  );
}

export function StepButton({
  children,
  onClick,
  label,
}: {
  children: ReactNode;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-full text-lg transition-colors hover:bg-black/10"
    >
      {children}
    </button>
  );
}

export function MonthButton({
  dir,
  disabled,
  onClick,
}: {
  dir: -1 | 1;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir < 0 ? "Previous month" : "Next month"}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong text-gold transition-colors hover:border-gold/60 disabled:cursor-not-allowed disabled:opacity-30"
    >
      <Arrow className={dir < 0 ? "rotate-180" : ""} />
    </button>
  );
}

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "name"> & {
  label: string;
  name: string;
  registration: UseFormRegisterReturn;
  error?: string;
  optional?: boolean;
  hint?: string;
};

export function TextField({
  label,
  name,
  registration,
  error,
  type = "text",
  optional,
  hint,
  ...rest
}: TextFieldProps) {
  const id = `book-${name}`;
  const hintId = hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label
        htmlFor={id}
        className="label mb-2 flex items-center justify-between"
      >
        <span>{label}</span>
        {optional && (
          <span className="normal-case tracking-normal text-mute-2">
            optional
          </span>
        )}
      </label>
      <input
        id={id}
        type={type}
        required={!optional}
        aria-invalid={!!error}
        aria-describedby={hintId}
        {...rest}
        {...registration}
        className={`w-full rounded-2xl border bg-white/[0.04] px-4 py-3.5 text-[16px] text-cream outline-none transition-[border-color,box-shadow] placeholder:text-mute-2 focus:border-gold focus:shadow-[0_0_0_4px_rgb(var(--gold-rgb)/0.16)] ${error ? "border-gold" : "border-line-strong"}`}
      />
      {error ? (
        <ErrorText>{error}</ErrorText>
      ) : (
        hint && (
          <p id={hintId} className="mt-2 text-[13px] text-mute-2">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export function PhoneField({
  country,
  countryRegistration,
  phoneRegistration,
  error,
}: {
  country: string;
  countryRegistration: UseFormRegisterReturn;
  phoneRegistration: UseFormRegisterReturn;
  error?: string;
}) {
  const base = `rounded-2xl border bg-white/[0.04] text-[16px] text-cream transition-[border-color,box-shadow] ${error ? "border-gold" : "border-line-strong"}`;
  return (
    <div>
      <label htmlFor="book-guest_phone" className="label mb-2 block">
        Mobile
      </label>
      <div className="flex gap-2">
        <span
          className={`relative flex shrink-0 items-center gap-1.5 px-3.5 focus-within:border-gold focus-within:shadow-[0_0_0_4px_rgb(var(--gold-rgb)/0.16)] ${base}`}
        >
          <span aria-hidden className="text-[1.15rem] leading-none">
            {flagOf(country)}
          </span>
          <span aria-hidden className="tabular-nums">
            +{dialOf(country)}
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-4 w-4 text-mute-2"
          >
            <path
              d="m6 9 6 6 6-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <select
            aria-label="Country code"
            {...countryRegistration}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          >
            {COUNTRIES.map((c) => (
              <option key={c.iso} value={c.iso}>
                {flagOf(c.iso)} {c.name} (+{c.dial})
              </option>
            ))}
          </select>
        </span>
        <input
          id="book-guest_phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          required
          maxLength={30}
          aria-invalid={!!error}
          aria-describedby="book-guest_phone-hint"
          {...phoneRegistration}
          className={`min-w-0 flex-1 px-4 py-3.5 outline-none placeholder:text-mute-2 focus:border-gold focus:shadow-[0_0_0_4px_rgb(var(--gold-rgb)/0.16)] ${base}`}
        />
      </div>
      {error ? (
        <ErrorText>{error}</ErrorText>
      ) : (
        <p id="book-guest_phone-hint" className="mt-2 text-[13px] text-mute-2">
          We’ll text you a code to confirm your booking, then keep you posted.
        </p>
      )}
    </div>
  );
}
