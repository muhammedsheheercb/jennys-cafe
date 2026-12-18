"use client";

import { motion, type Variants } from "framer-motion";
import type { CSSProperties } from "react";
import { TLink } from "@/components/layout/page-transition";
import { Hours } from "@/components/ui/hours";
import { Lights } from "@/components/ui/lights";
import { OpenChip } from "@/components/ui/open-chip";
import { useClientValue, useReduced } from "@/lib/hooks";
import {
  addressOf,
  directionsHref,
  type Restaurant,
  routes,
  venue,
} from "@/lib/restaurant";
import { scrollToY } from "@/lib/scroll";

/** The wordmark flickers on like a bulb warming up. */
const flicker = (peak: number, from = 0): Variants => ({
  off: { opacity: from },
  on: {
    opacity: [from, 0.8 * peak, 0.15 * peak, peak, 0.45 * peak, peak],
    transition: {
      duration: 1.3,
      times: [0, 0.1, 0.2, 0.36, 0.48, 0.7],
      ease: "linear",
    },
  },
});
const steady = (value: number): Variants => ({
  off: { opacity: value },
  on: { opacity: value },
});

const explore: [string, string][] = [
  [routes.home, "Home"],
  [routes.menu, "Menu"],
  ["/#room", "The room"],
  ["/#visit", "Visit"],
  [routes.book, "Book a table"],
];

export function Footer({ restaurant }: { restaurant: Restaurant | null }) {
  const phone = restaurant?.phone?.trim();
  // The server render uses the year the snapshot was taken; the client shows the live year.
  const year = useClientValue(() => new Date().getFullYear(), 2026);
  const reduced = useReduced();

  return (
    <footer
      data-dock-hide
      className="sky rim-top relative overflow-clip px-5 pb-[calc(env(safe-area-inset-bottom)+24px)] pt-20 md:px-8 md:pt-32"
      style={
        {
          "--l1": "rgb(217 180 98 / 0.12)",
          "--p1": "50% 100%",
          "--s1": "80% 45%",
          "--l2": "rgb(42 85 216 / 0.16)",
          "--p2": "0% 0%",
          "--g1": "var(--night-900)",
          "--g2": "#03040b",
        } as CSSProperties
      }
    >
      <Lights
        far={[
          { x: "12%", y: "10%", s: 150 },
          { x: "88%", y: "30%", s: 120, ring: true, o: 0.6 },
        ]}
        near={[{ x: "70%", y: "4%", s: 220, ring: true, o: 0.5 }]}
      />
      <div className="mx-auto max-w-[1320px]">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <h2 className="display text-[clamp(2.6rem,10.4vw,3.4rem)] md:text-[clamp(3.6rem,6vw,5.6rem)]">
            See you on <em className="accent">the square.</em>
          </h2>
          <div className="grid grid-cols-2 gap-3 md:flex">
            <TLink href={routes.book} className="btn btn-gold">
              Book a table
            </TLink>
            <a
              href={directionsHref(restaurant)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-line"
            >
              Directions ↗
            </a>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-9 border-t border-line pt-9 md:mt-20 md:grid-cols-12 md:gap-8 md:pt-10">
          <div className="col-span-2 md:col-span-4">
            <p className="label">Find us</p>
            <p className="mt-4 text-[16px] leading-relaxed">
              {addressOf(restaurant)}
            </p>
            {phone && (
              <p className="mt-2">
                <a
                  href={`tel:${phone.replace(/\s+/g, "")}`}
                  className="inline-flex min-h-11 items-center text-[16px] underline decoration-line-strong underline-offset-4 hover:text-gold-300"
                >
                  {phone}
                </a>
              </p>
            )}
            <div className="mt-4">
              <OpenChip restaurant={restaurant} />
            </div>
          </div>
          <div className="hidden md:col-span-3 md:block">
            <p className="label">Hours</p>
            <div className="mt-4">
              <Hours restaurant={restaurant} compact />
            </div>
          </div>
          <div className="md:col-span-2 md:col-start-9">
            <p className="label">Explore</p>
            <ul className="mt-3 text-[16px]">
              {explore.map(([href, label]) => (
                <li key={href}>
                  <TLink
                    href={href}
                    className="flex min-h-11 items-center text-cream/85 transition-colors hover:text-gold-300"
                  >
                    {label}
                  </TLink>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-2">
            <p className="label">Say hello</p>
            <ul className="mt-3 text-[16px]">
              <li>
                <a
                  href={`https://www.instagram.com/${venue.instagram}/`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-11 items-center text-cream/85 hover:text-gold-300"
                >
                  Instagram ↗
                </a>
              </li>
              <li>
                <a
                  href={venue.tripadvisorHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-11 items-center text-cream/85 hover:text-gold-300"
                >
                  Tripadvisor ↗
                </a>
              </li>
            </ul>
          </div>
        </div>

        <motion.div
          className="relative mt-14 md:mt-24"
          aria-hidden
          initial="off"
          whileInView="on"
          viewport={{ once: true, amount: 0.6 }}
        >
          <motion.div
            className="footer-halo"
            variants={reduced ? steady(0.4) : flicker(0.4)}
          >
            <div className="footer-mark" />
          </motion.div>
          <motion.div
            data-reveal
            className="footer-mark relative"
            variants={reduced ? steady(1) : flicker(1, 0.1)}
          />
          <motion.div
            className="footer-mark-light"
            variants={{
              off: { backgroundPosition: "-60% 0" },
              on: {
                backgroundPosition: "160% 0",
                transition: {
                  duration: 2.4,
                  ease: "easeInOut",
                  delay: reduced ? 0 : 1.2,
                },
              },
            }}
          />
        </motion.div>

        <div className="mt-10 flex flex-col gap-4 border-t border-line pt-6 text-[13px] text-mute-2 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {venue.fullName} · Menu, hours and bookings live from{" "}
            <a
              href="https://swiftt.ai"
              target="_blank"
              rel="noreferrer"
              className="link"
            >
              Swiftt
            </a>
          </p>
          <button
            type="button"
            onClick={() => scrollToY(0, 2)}
            className="inline-flex min-h-11 items-center gap-2 self-start text-cream/80 hover:text-gold-300 md:self-auto"
          >
            Back to the top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
