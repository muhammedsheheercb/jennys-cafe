import type { CSSProperties } from "react";
import { Reveal } from "@/components/motion/reveal";
import { Heading } from "@/components/ui/heading";
import { Lights } from "@/components/ui/lights";
import type { Restaurant } from "@/lib/restaurant";
import { BookingForm } from "./book/booking-form";

const sky = {
  "--l1": "rgb(217 180 98 / 0.16)",
  "--p1": "70% 20%",
  "--s1": "60% 50%",
  "--l2": "rgb(42 85 216 / 0.18)",
  "--p2": "0% 100%",
  "--g1": "var(--night-850)",
  "--g2": "var(--night-900)",
} as CSSProperties;

export function Book({ restaurant }: { restaurant: Restaurant }) {
  const phone = restaurant?.phone?.trim();
  return (
    <section
      id="book"
      data-dock-hide
      className="sky scroll-mt-16 overflow-clip px-5 pb-12 pt-16 md:px-8 md:py-40"
      style={sky}
    >
      <Lights
        far={[
          { x: "6%", y: "8%", s: 150 },
          { x: "40%", y: "98%", s: 130, ring: true, o: 0.5 },
        ]}
        near={[{ x: "100%", y: "30%", s: 260, ring: true, o: 0.55 }]}
      />
      <div className="mx-auto grid max-w-[1320px] gap-12 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-4 md:pt-4">
          <Heading
            index="06"
            eyebrow="Book a table"
            lines={["Keep us"]}
            accent="a table."
            lede="Walk-ins are welcome all week. Saturday nights fill up and groups are easier with a heads-up, so tell us when and we'll keep you a spot."
          />
          {phone && (
            <Reveal delay={0.3}>
              <p className="mt-8 text-[16px] text-mute">
                Rather talk?{" "}
                <a
                  href={`tel:${phone.replace(/\s+/g, "")}`}
                  className="inline-flex min-h-11 items-center text-cream underline decoration-line-strong underline-offset-4 hover:text-gold-300"
                >
                  {phone}
                </a>
              </p>
            </Reveal>
          )}
        </div>
        <Reveal delay={0.1} amount={0.1} className="md:col-span-8">
          <BookingForm restaurant={restaurant} />
        </Reveal>
      </div>
    </section>
  );
}
