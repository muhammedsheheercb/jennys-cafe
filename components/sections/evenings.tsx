"use client";

import { motion, useInView, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { type CSSProperties, useRef } from "react";
import { TLink } from "@/components/layout/page-transition";
import { Drift } from "@/components/motion/drift";
import { Reveal, Unveil } from "@/components/motion/reveal";
import { Heading } from "@/components/ui/heading";
import { Arrow } from "@/components/ui/icons";
import { Lights } from "@/components/ui/lights";
import { useMedia } from "@/lib/hooks";
import { routes } from "@/lib/restaurant";

const plates = [
  {
    src: "/photos/plate-seabass.jpg",
    alt: "Fish on a turquoise plate with greens and lime, a red candle and mulled wine behind it",
  },
  {
    src: "/photos/plate-beef.jpg",
    alt: "Sliced beef with cherry tomatoes in a Yorkshire pudding",
  },
  {
    src: "/photos/plate-table.jpg",
    alt: "A candlelit table under the painted sky, scallops in their shells and mulled wine",
  },
  {
    src: "/photos/plate-lamb.jpg",
    alt: "A lamb shank in a rich sauce over mash and green beans",
  },
  {
    src: "/photos/plate-steak.jpg",
    alt: "A grill platter with tomatoes, chips and vegetables on a turquoise board at the pass",
  },
  {
    src: "/photos/plate-chicken.jpg",
    alt: "Roast chicken with rosemary in a Yorkshire pudding",
  },
];

const skyStyle = {
  "--l1": "rgb(240 166 64 / 0.12)",
  "--p1": "20% 30%",
  "--s1": "70% 40%",
  "--l2": "rgb(31 110 108 / 0.2)",
  "--p2": "100% 75%",
  "--g1": "var(--night-900)",
  "--g2": "var(--night-900)",
} as CSSProperties;

export function Evenings() {
  const liveRef = useRef<HTMLDivElement>(null);
  const live = useInView(liveRef);
  const gridRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: gridRef,
    offset: ["start end", "end start"],
  });
  const ySlow = useTransform(scrollYProgress, [0, 1], [24, -24]);
  const yFast = useTransform(scrollYProgress, [0, 1], [72, -72]);
  const cols = useMedia("(min-width: 768px)") ? 3 : 2;

  return (
    <section
      id="evenings"
      className="sky overflow-clip pb-16 md:pb-40 md:pt-40"
      style={skyStyle}
    >
      <Lights
        far={[
          { x: "8%", y: "46%", s: 150 },
          { x: "92%", y: "62%", s: 110, ring: true, o: 0.6 },
        ]}
        near={[
          { x: "100%", y: "40%", s: 240, ring: true, o: 0.55 },
          { x: "-4%", y: "80%", s: 220, o: 0.5 },
        ]}
      />
      <div className="md:mx-auto md:grid md:max-w-[1320px] md:grid-cols-12 md:items-center md:gap-12 md:px-8">
        <div className="px-5 pt-20 md:order-2 md:col-span-5 md:col-start-8 md:px-0 md:pt-0">
          <Heading
            index="03"
            eyebrow="Saturday nights"
            lines={["Dinner under"]}
            accent="the painted sky."
            lede="On Saturday evenings the lights go low, the candles come out on the tables and the kitchen cooks for the restaurant, plate by plate from the pass."
          />
        </div>
        <div
          ref={liveRef}
          data-live={live ? "on" : "off"}
          className="relative mt-12 md:order-1 md:col-span-6 md:mt-0"
        >
          <Unveil className="relative aspect-[3/4] w-full overflow-clip md:frame md:frame-gold">
            <Drift amount={8}>
              <Image
                src="/photos/evening-lobster.jpg"
                alt="Lobster on a turquoise plate by candlelight, mulled wine beside it, under Jenny's painted sky"
                fill
                sizes="(min-width: 768px) 46vw, 100vw"
                className="object-cover"
              />
              <span
                aria-hidden
                className="candle"
                style={{ left: "47.4%", top: "45.8%" }}
              />
            </Drift>
          </Unveil>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,var(--night-900)_0%,transparent_9%,transparent_88%,var(--night-900)_100%)] md:hidden"
          />
        </div>
      </div>

      <div
        ref={gridRef}
        className="mx-auto mt-12 grid max-w-[1320px] grid-cols-2 gap-3 px-5 pb-16 md:mt-28 md:grid-cols-3 md:gap-6 md:px-8 md:pb-24"
      >
        {plates.map((plate, i) => {
          const offset = i % cols === 1;
          return (
            <motion.figure
              key={plate.src}
              style={{ y: offset ? yFast : ySlow }}
              className={`will-change-transform ${offset ? "translate-y-14 md:translate-y-20" : ""}`}
            >
              <Unveil
                delay={(i % cols) * 0.08}
                className="frame frame-gold aspect-[4/5] [--radius:20px] md:[--radius:28px]"
              >
                <Drift amount={10} zoom={0.1}>
                  <Image
                    src={plate.src}
                    alt={plate.alt}
                    fill
                    sizes="(min-width: 768px) 30vw, 46vw"
                    className="object-cover"
                  />
                </Drift>
              </Unveil>
            </motion.figure>
          );
        })}
      </div>

      <div className="mx-auto mt-10 max-w-[1320px] px-5 md:mt-16 md:px-8">
        <Unveil className="frame frame-gold aspect-[4/5] md:aspect-[16/9]">
          <Drift amount={7}>
            <Image
              src="/photos/evening-pass.jpg"
              alt="The chef at the pass with plates lined up under the lamps"
              fill
              sizes="92vw"
              className="object-cover md:hidden"
            />
            <Image
              src="/photos/evening-pass-wide.jpg"
              alt=""
              fill
              sizes="(min-width: 1320px) 1256px, 92vw"
              className="hidden object-cover md:block"
            />
          </Drift>
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(180deg,transparent_50%,rgb(4_6_15/0.55)_72%,rgb(4_6_15/0.92))]"
          />
          <div className="absolute inset-x-0 bottom-0 z-[4] p-6 md:p-12">
            <p className="eyebrow">
              <span className="bulb" aria-hidden />
              From the pass
            </p>
            <p className="display mt-3 max-w-[14ch] text-[2.1rem] leading-[1.05] md:max-w-none md:text-[3.6rem]">
              Plated one by one, <em className="accent">all evening.</em>
            </p>
          </div>
        </Unveil>
        <Reveal className="mt-8 flex justify-start md:justify-end">
          <TLink href={routes.book} className="btn btn-gold w-full sm:w-auto">
            Book a table <Arrow />
          </TLink>
        </Reveal>
      </div>
    </section>
  );
}
