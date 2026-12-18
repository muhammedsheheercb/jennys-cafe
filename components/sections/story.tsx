"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { type CSSProperties, useRef } from "react";
import { TLink } from "@/components/layout/page-transition";
import { Drift } from "@/components/motion/drift";
import { Reveal, Unveil } from "@/components/motion/reveal";
import { Heading } from "@/components/ui/heading";
import { Arrow, Wings } from "@/components/ui/icons";
import { Lights } from "@/components/ui/lights";
import { routes } from "@/lib/restaurant";

const POINTS = [
  "Breakfast to last orders",
  "Take out from the counter",
  "Saturday nights: restaurant & bar",
];

export function Story() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [70, -70]);

  return (
    <section
      id="story"
      className="sky overflow-clip px-5 pb-20 pt-20 md:px-8 md:pb-44 md:pt-40"
      style={
        {
          "--l1": "rgb(31 110 108 / 0.24)",
          "--p1": "0% 30%",
          "--s1": "70% 50%",
          "--l2": "rgb(217 180 98 / 0.12)",
          "--p2": "100% 80%",
        } as CSSProperties
      }
    >
      <Lights
        far={[
          { x: "94%", y: "6%", s: 140 },
          { x: "4%", y: "70%", s: 90, o: 0.7 },
          { x: "60%", y: "96%", s: 120, ring: true, o: 0.6 },
        ]}
        near={[
          { x: "90%", y: "34%", s: 260, ring: true, o: 0.7 },
          { x: "-2%", y: "22%", s: 200, o: 0.6 },
        ]}
      />
      <div className="mx-auto grid max-w-[1320px] items-center gap-16 md:grid-cols-12 md:gap-10">
        <div className="relative md:col-span-5">
          <Wings className="pointer-events-none absolute -left-4 -top-10 w-[78%] opacity-[0.07] md:-left-10 md:-top-16 md:w-[90%]" />
          <Heading
            index="01"
            eyebrow="Since 2014"
            lines={["The all-day café"]}
            accent="on Stanley Square."
            lede="Proper breakfasts and brunch, pressed paninis and smash burgers, good coffee and better milkshakes, from first coffee to the last table. On Saturday evenings the lights go low and the café turns restaurant and bar."
          />
          <Reveal delay={0.2}>
            <ul className="mt-10 grid gap-px overflow-hidden rounded-[22px] border border-line bg-line">
              {POINTS.map((p) => (
                <li
                  key={p}
                  className="flex items-center gap-3.5 bg-night-900/90 px-5 py-4 text-[16px] text-cream"
                >
                  <span className="bulb !h-[7px] !w-[7px]" aria-hidden />
                  {p}
                </li>
              ))}
            </ul>
            <TLink
              href={routes.menu}
              className="btn btn-line mt-9 w-full sm:w-auto"
            >
              See the menu <Arrow />
            </TLink>
          </Reveal>
        </div>
        <div
          ref={ref}
          className="relative pb-24 md:col-span-6 md:col-start-7 md:pb-28"
        >
          <Unveil className="frame frame-gold aspect-[4/5] w-full md:ml-auto md:w-[84%]">
            <Drift amount={9}>
              <Image
                src="/photos/bar-long.jpg"
                alt="The counter at work down Jenny's long room, chandeliers overhead and blossom at the far end"
                fill
                sizes="(min-width: 768px) 45vw, 92vw"
                className="object-cover"
              />
            </Drift>
            <span className="absolute bottom-5 right-5 z-[4] rounded-full bg-night-950/70 px-3 py-1.5 text-[12px] font-medium tracking-wide text-cream/90">
              The counter, all day
            </span>
          </Unveil>
          <motion.div
            style={{ y }}
            className="absolute bottom-0 left-0 w-[50%] md:-left-6 md:w-[44%]"
          >
            <Reveal delay={0.25} y={60}>
              <div className="frame frame-gold aspect-[3/4] shadow-[0_50px_90px_-30px_rgb(0_0_0/0.95)] outline outline-[10px] outline-night-900">
                <Image
                  src="/photos/blossom.jpg"
                  alt="Pink blossom by the window over the teal banquettes"
                  fill
                  sizes="(min-width: 768px) 22vw, 50vw"
                  className="object-cover"
                />
              </div>
              <p className="mt-4 flex items-center gap-2.5 pl-1 text-[13px] text-mute">
                <span className="bulb !h-[6px] !w-[6px]" aria-hidden />
                Blossom by the window
              </p>
            </Reveal>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
