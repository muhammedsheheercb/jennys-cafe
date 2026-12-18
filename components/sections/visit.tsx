"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { Drift } from "@/components/motion/drift";
import { Reveal, Unveil } from "@/components/motion/reveal";
import { Heading } from "@/components/ui/heading";
import { Hours } from "@/components/ui/hours";
import { PhoneIcon, PinIcon } from "@/components/ui/icons";
import { Lights } from "@/components/ui/lights";
import { useOpen } from "@/lib/hooks";
import {
  addressOf,
  directionsHref,
  type Restaurant,
  venue,
} from "@/lib/restaurant";

const sky = {
  "--l1": "rgb(42 85 216 / 0.18)",
  "--p1": "0% 0%",
  "--l2": "rgb(217 180 98 / 0.14)",
  "--p2": "100% 100%",
  "--g1": "var(--night-950)",
  "--g2": "var(--night-850)",
} as CSSProperties;

export function Visit({ restaurant }: { restaurant: Restaurant }) {
  const open = useOpen(restaurant);
  const live = open.state === "open" || open.state === "closing-soon";
  const phone = restaurant?.phone?.trim();
  return (
    <section
      id="visit"
      className="sky scroll-mt-16 overflow-clip px-5 py-20 md:px-8 md:py-40"
      style={sky}
    >
      <Lights
        far={[
          { x: "50%", y: "2%", s: 160 },
          { x: "4%", y: "92%", s: 120, ring: true, o: 0.6 },
        ]}
        near={[{ x: "98%", y: "48%", s: 240, ring: true, o: 0.55 }]}
      />
      <div className="mx-auto grid max-w-[1320px] gap-12 md:grid-cols-12 md:gap-12">
        <div className="md:col-span-6">
          <Heading
            index="05"
            eyebrow="Visit"
            lines={["Find us on"]}
            accent="Stanley Square."
            className="md:hidden"
          />
          <Unveil className="frame frame-gold mt-10 aspect-[4/5] md:mt-0">
            <Drift amount={8}>
              <Image
                src="/photos/shopfront.jpg"
                alt="Jenny's on Stanley Square, the sign lit, chairs out on the square"
                fill
                sizes="(min-width: 768px) 46vw, 92vw"
                className="object-cover object-[50%_40%]"
              />
            </Drift>
            <div
              aria-hidden
              className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgb(4_6_15/0.5)_68%,rgb(4_6_15/0.94))]"
            />
            {open.word && (
              <div className="absolute inset-x-0 bottom-0 z-[4] p-6 md:p-9">
                <p className="flex items-center gap-3">
                  <span
                    className={`bulb !h-3 !w-3 ${live ? "bulb-live" : "bulb-off"}`}
                    aria-hidden
                  />
                  <span className="display text-[2.1rem] md:text-[3rem]">
                    {open.word}
                  </span>
                </p>
                {open.detail && (
                  <p className="mt-1 text-[15px] text-cream/85 md:text-[17px]">
                    {open.detail}
                  </p>
                )}
              </div>
            )}
          </Unveil>
        </div>
        <div className="md:col-span-6 md:pt-4">
          <Heading
            index="05"
            eyebrow="Visit"
            lines={["Find us on"]}
            accent="Stanley Square."
            className="hidden md:block"
          />
          <Reveal delay={0.1}>
            <p className="flex items-start gap-3 text-[17px] leading-relaxed md:mt-8">
              <PinIcon className="mt-1 flex-none text-gold" />
              {addressOf(restaurant)}
            </p>
            <div
              className={`mt-6 grid gap-3 ${phone ? "grid-cols-2" : "grid-cols-1"} sm:flex`}
            >
              <a
                href={directionsHref(restaurant)}
                target="_blank"
                rel="noreferrer"
                className="btn btn-gold"
              >
                Directions
              </a>
              {phone && (
                <a
                  href={`tel:${phone.replace(/\s+/g, "")}`}
                  className="btn btn-line"
                >
                  <PhoneIcon /> Call
                </a>
              )}
            </div>
          </Reveal>
          <Reveal delay={0.2} y={40} className="mt-10">
            <div className="marble rounded-[var(--radius)] px-6 pb-5 pt-7 md:px-9 md:pb-7 md:pt-9">
              <div className="flex items-baseline justify-between gap-4">
                <p className="display text-[1.9rem] italic text-[var(--ink)] md:text-[2.2rem]">
                  Opening hours
                </p>
                <p className="label !text-[11.5px] !text-[var(--ink-2)]">
                  Live
                </p>
              </div>
              <div className="mt-3">
                <Hours restaurant={restaurant} marble />
              </div>
            </div>
            <a
              href={venue.tripadvisorHref}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex min-h-11 items-center text-[15px] text-mute underline decoration-line-strong underline-offset-4 hover:text-gold-300"
            >
              Read what people say on Tripadvisor ↗
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
