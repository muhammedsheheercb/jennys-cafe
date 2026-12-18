"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MaskLines, Reveal } from "@/components/motion/reveal";
import { happyHourOn } from "@/lib/happy-hour";
import { useNow } from "@/lib/hooks";
import { happyHour } from "@/lib/restaurant";

const CLOUDS = [
  { left: "-12%", top: "2%", w: 720, h: 260, dur: 90, delay: -20, o: 0.1 },
  { left: "55%", top: "8%", w: 820, h: 300, dur: 110, delay: -60, o: 0.085 },
  { left: "20%", top: "38%", w: 640, h: 220, dur: 100, delay: -35, o: 0.065 },
  { left: "-6%", top: "64%", w: 760, h: 260, dur: 120, delay: -80, o: 0.07 },
  { left: "62%", top: "78%", w: 700, h: 240, dur: 95, delay: -10, o: 0.07 },
];

const LEAVES = [0, 1, 2, 3, 4];

function Laurel({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 36"
      className={className}
      fill="currentColor"
      aria-hidden="true"
    >
      {[1, -1].map((side) => (
        <g
          key={side}
          transform={side < 0 ? "translate(120 0) scale(-1 1)" : undefined}
        >
          <path
            d="M56 30 C44 30 30 26 16 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {LEAVES.map((n) => {
            const cx = 50 - 8.2 * n;
            const cy = 29 - 3.4 * n - n * n * 0.35;
            return (
              <g key={n}>
                <ellipse
                  cx={cx}
                  cy={cy - 4}
                  rx="4.6"
                  ry="1.9"
                  transform={`rotate(-38 ${cx} ${cy - 4})`}
                />
                <ellipse
                  cx={cx - 1}
                  cy={cy + 2.6}
                  rx="4.2"
                  ry="1.7"
                  transform={`rotate(24 ${cx - 1} ${cy + 2.6})`}
                />
              </g>
            );
          })}
        </g>
      ))}
      <path d="M60 22l3.5 5-3.5 5-3.5-5z" />
    </svg>
  );
}

/** Painted-sky clouds drifting slowly behind the happy-hour block. */
export function DriftingClouds() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-clip"
    >
      {CLOUDS.map((c) => (
        <span
          key={`${c.left}-${c.top}`}
          className="cloud"
          style={{
            left: c.left,
            top: c.top,
            width: `min(${c.w}px, 150vw)`,
            height: `min(${c.h}px, 55vw)`,
            opacity: c.o,
            animationDuration: `${c.dur}s`,
            animationDelay: `${c.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

export function OfferHeadline({ className = "" }: { className?: string }) {
  return (
    <div className={`text-center ${className}`}>
      <Reveal y={12}>
        <p className="eyebrow justify-center">
          <span className="bulb" aria-hidden />
          Happy hour · Lunch deal
        </p>
      </Reveal>
      <h2 className="display mx-auto mt-4 text-[clamp(2.5rem,10.5vw,3.4rem)] lg:mt-5 lg:text-[clamp(2.6rem,3.5vw,3.5rem)]">
        <span className="sr-only">Half-price drinks with lunch.</span>
        <span aria-hidden className="block">
          <MaskLines
            lines={[
              "Half-price drinks",
              <em key="a" className="accent">
                with lunch.
              </em>,
            ]}
          />
        </span>
      </h2>
    </div>
  );
}

export function OfferNumeral() {
  const reduced = useReducedMotion();
  const on = happyHourOn(useNow());
  return (
    <div className="flex flex-col items-center text-center">
      <Laurel className="h-7 w-auto text-gold md:h-9" />
      <motion.p
        initial={!reduced && { scale: 0.86, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ type: "spring", stiffness: 160, damping: 16 }}
        className="mt-3 bg-[linear-gradient(180deg,var(--gold-200),var(--gold-400)_60%,var(--gold-600))] bg-clip-text pr-[0.04em] font-display text-[clamp(6.5rem,32vw,11rem)] italic leading-[0.82] tracking-[-0.04em] text-transparent lg:text-[clamp(6rem,8vw,9rem)]"
      >
        {happyHour.discount}
      </motion.p>
      <p className="mt-3 text-[13px] font-semibold uppercase tracking-[0.22em] text-cream">
        off the drinks
      </p>
      <p className="mt-2 max-w-[17rem] text-[14.5px] leading-relaxed text-mute">
        {happyHour.drinks}
      </p>
      <span
        className={`mt-6 inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.16em] ${on ? "bg-[linear-gradient(180deg,#f3dc9c,var(--gold-400))] text-[#1a1306]" : "border border-gold/40 text-gold-200"}`}
      >
        <span
          aria-hidden
          className={`h-1.5 w-1.5 rounded-full ${on ? "animate-pulse bg-[#1a1306]" : "bg-gold"}`}
        />
        {on
          ? "On now · until 4pm"
          : `${happyHour.days.short} · ${happyHour.window.label}`}
      </span>
    </div>
  );
}
