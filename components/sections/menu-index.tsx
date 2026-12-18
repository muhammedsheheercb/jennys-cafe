"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { type CSSProperties, useState } from "react";
import { TLink } from "@/components/layout/page-transition";
import { Drift } from "@/components/motion/drift";
import { Reveal, Unveil } from "@/components/motion/reveal";
import { Heading } from "@/components/ui/heading";
import { Arrow } from "@/components/ui/icons";
import { Lights } from "@/components/ui/lights";
import type { MenuGroup } from "@/lib/menu-groups";
import { EASE_OUT_SOFT } from "@/lib/motion";
import { routes } from "@/lib/restaurant";

export function MenuIndex({ groups }: { groups: MenuGroup[] }) {
  const [active, setActive] = useState(0);
  const group = groups[active];

  return (
    <section
      id="menus"
      className="sky overflow-clip px-5 py-20 md:px-8 md:py-40"
      style={
        {
          "--l1": "rgb(217 180 98 / 0.13)",
          "--p1": "100% 0%",
          "--l2": "rgb(240 166 64 / 0.1)",
          "--p2": "0% 100%",
          "--g1": "var(--night-950)",
          "--g2": "var(--night-900)",
        } as CSSProperties
      }
    >
      <Lights
        far={[
          { x: "96%", y: "4%", s: 160 },
          { x: "50%", y: "98%", s: 140, ring: true, o: 0.5 },
        ]}
        near={[
          { x: "-3%", y: "60%", s: 240, ring: true, o: 0.6 },
          { x: "98%", y: "70%", s: 200, o: 0.5 },
        ]}
      />
      <div className="mx-auto max-w-[1320px]">
        <div className="md:flex md:items-end md:justify-between md:gap-10">
          <Heading
            index="02"
            eyebrow="The menu"
            lines={["Breakfast to"]}
            accent="last orders."
            lede="Three menus, one room. Everything here comes live from our own system, so it's what we're serving today."
          />
          {group && (
            <Reveal delay={0.2} className="mt-10 md:mt-0">
              <div
                role="tablist"
                aria-label="Jenny's menus"
                className="grid grid-cols-3 gap-1 rounded-full border border-line bg-night-950/40 p-1 md:inline-grid md:auto-cols-max md:grid-flow-col md:grid-cols-none"
              >
                {groups.map((g, i) => {
                  const selected = i === active;
                  return (
                    <button
                      key={g.key}
                      role="tab"
                      type="button"
                      id={`tab-${g.key}`}
                      aria-selected={selected}
                      aria-controls="menus-panel"
                      onClick={() => setActive(i)}
                      className={`relative isolate flex min-h-12 flex-col items-center justify-center rounded-full px-2 text-[13.5px] font-semibold leading-tight transition-colors md:flex-row md:gap-2 md:px-6 md:text-[15px] ${selected ? "text-[#1a1306]" : "text-cream/80 hover:text-cream"}`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="menu-tab"
                          className="absolute inset-0 -z-10 rounded-full bg-[linear-gradient(180deg,#f3dc9c,var(--gold-400))]"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 34,
                          }}
                        />
                      )}
                      <span className="whitespace-nowrap">{g.label}</span>
                      <span
                        className={`text-[11.5px] font-medium tabular-nums md:text-[13px] ${selected ? "text-[#1a1306]/70" : "text-mute-2"}`}
                      >
                        {g.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Reveal>
          )}
        </div>
        {group ? (
          <div className="mt-8 grid gap-8 md:mt-16 md:grid-cols-12 md:gap-14">
            <div className="md:col-span-5">
              <Unveil className="frame frame-gold aspect-[16/11] md:sticky md:top-28 md:aspect-[4/5]">
                <Drift amount={7}>
                  {groups.map((g, i) => (
                    <Image
                      key={g.key}
                      src={g.photo}
                      alt={i === active ? g.alt : ""}
                      fill
                      sizes="(min-width: 768px) 40vw, 92vw"
                      className={`object-cover transition-[opacity,transform] duration-[1100ms] ease-out-soft ${i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"}`}
                    />
                  ))}
                </Drift>
                <div
                  aria-hidden
                  className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgb(4_6_15/0.85))]"
                />
                <motion.div
                  key={group.key}
                  data-reveal
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, ease: EASE_OUT_SOFT }}
                  className="absolute inset-x-0 bottom-0 p-5 md:p-8"
                >
                  <p className="display text-[1.9rem] md:text-[2.6rem]">
                    {group.label}
                  </p>
                  <p className="mt-1.5 max-w-sm text-[14.5px] leading-snug text-cream/80 md:text-[16px]">
                    {group.line}
                  </p>
                </motion.div>
              </Unveil>
            </div>
            <div
              id="menus-panel"
              role="tabpanel"
              aria-labelledby={`tab-${group.key}`}
              className="md:col-span-7"
            >
              {/* Keyed by group so each tab switch replays the staggered entrance, as in the reference. */}
              <ul key={group.key} className="border-t border-line">
                {group.sections.slice(0, 6).map((section, i) => (
                  <motion.li
                    key={section.id}
                    data-reveal
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.7,
                      ease: EASE_OUT_SOFT,
                      delay: 0.05 * i,
                    }}
                    className="border-b border-line"
                  >
                    <TLink
                      href={section.href}
                      className="group grid min-h-[72px] grid-cols-[1.75rem_1fr_auto] items-center gap-3 py-4 md:grid-cols-[2.5rem_1fr_auto] md:gap-4 md:py-5"
                    >
                      <span
                        aria-hidden
                        className="self-start pt-2 font-display text-[15px] italic text-gold-300/80 tabular-nums md:pt-3 md:text-[17px]"
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0">
                        <span className="display block text-[1.65rem] leading-tight transition-colors duration-300 group-hover:text-gold-300 md:text-[2.2rem]">
                          {section.name}
                        </span>
                        {section.dishes.length > 0 && (
                          <span className="mt-1 block truncate text-[14px] text-mute md:text-[15px]">
                            {section.dishes.join(" · ")}
                          </span>
                        )}
                      </span>
                      <span className="flex items-center gap-3 text-mute">
                        <span className="text-[13px] tabular-nums">
                          {section.count}
                        </span>
                        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-gold transition-[transform,background-color,border-color] duration-500 ease-out-soft group-hover:translate-x-1 group-hover:border-gold/60 group-hover:bg-gold/10">
                          <Arrow />
                        </span>
                      </span>
                    </TLink>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[15px] text-mute">
                  {group.sections.length > 6
                    ? `And ${group.sections.length - 6} more in ${group.label.toLowerCase()}.`
                    : `${group.count} dishes in ${group.label.toLowerCase()}.`}
                </p>
                <TLink href={routes.menu} className="btn btn-gold">
                  Open the full menu <Arrow />
                </TLink>
              </div>
            </div>
          </div>
        ) : (
          <div className="card mt-12 p-8">
            <p className="display text-2xl">
              The menu isn’t loading right now.
            </p>
            <TLink href={routes.menu} className="btn btn-line mt-6">
              Try the menu page <Arrow />
            </TLink>
          </div>
        )}
      </div>
    </section>
  );
}
