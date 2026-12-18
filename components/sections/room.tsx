"use client";

import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import {
  type CSSProperties,
  type Dispatch,
  type SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Drift } from "@/components/motion/drift";
import { Reveal } from "@/components/motion/reveal";
import { Heading } from "@/components/ui/heading";
import { Lights } from "@/components/ui/lights";
import { useClientValue, useReduced } from "@/lib/hooks";
import { EASE_OUT_SOFT } from "@/lib/motion";
import { lockScroll } from "@/lib/scroll";

type Photo = { src: string; alt: string; caption: string; wide?: boolean };

const photos: Photo[] = [
  {
    src: "/photos/bar-stools.jpg",
    alt: "Teal velvet stools along the glowing onyx bar",
    caption: "The onyx bar",
  },
  {
    src: "/photos/chandeliers.jpg",
    alt: "The mural wall with gold sputnik chandeliers and blossom trees",
    caption: "Gold light",
    wide: true,
  },
  {
    src: "/photos/mural.jpg",
    alt: "The painted sky over the teal banquettes, blossom by the window",
    caption: "The painted sky",
  },
  {
    src: "/photos/entrance.jpg",
    alt: "The doormat with Jenny's gold wings, flowers either side",
    caption: "The wings on the mat",
  },
  {
    src: "/photos/front.jpg",
    alt: "Striped bistro chairs out on Stanley Square",
    caption: "Out on the square",
  },
  {
    src: "/photos/bar-counter.jpg",
    alt: "The marble counter and the bar's gold stools",
    caption: "Marble and gold",
  },
  {
    src: "/photos/ceiling.jpg",
    alt: "Chandeliers running the length of the room",
    caption: "End to end",
  },
];

/** Mobile marquee rows (indices into `photos`). */
const rows = [
  [0, 1, 2, 3],
  [4, 5, 6, 0],
];

/** Desktop mosaic placement for the first five photos. */
const mosaic = [
  "md:col-start-1 md:row-span-2",
  "md:col-span-2 md:col-start-2 md:row-start-1",
  "md:col-start-4 md:row-span-2 md:row-start-1",
  "md:col-start-2 md:row-start-2",
  "md:col-start-3 md:row-start-2",
];

const skyStyle = {
  "--l1": "rgb(240 163 186 / 0.1)",
  "--p1": "10% 10%",
  "--l2": "rgb(31 110 108 / 0.22)",
  "--p2": "90% 90%",
} as CSSProperties;

function Lightbox({
  photos: list,
  index,
  onChange,
}: {
  photos: Photo[];
  index: number | null;
  onChange: Dispatch<SetStateAction<number | null>>;
}) {
  const close = useCallback(() => onChange(null), [onChange]);
  const step = useCallback(
    (dir: number) => {
      if (index !== null) onChange((index + dir + list.length) % list.length);
    },
    [index, onChange, list.length],
  );
  const pointerX = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = index !== null;
  const mounted = useClientValue(() => true, false);

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    closeRef.current?.focus();
    return () => lockScroll(false);
  }, [open]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, close, step]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {index !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Photographs of the room"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-[70] flex flex-col bg-night-950"
          onPointerDown={(e) => {
            pointerX.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (pointerX.current === null) return;
            const dx = e.clientX - pointerX.current;
            pointerX.current = null;
            if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
          }}
        >
          <div className="flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top)+14px)] md:px-8">
            <p className="text-[14px] tabular-nums text-mute">
              {String(index + 1).padStart(2, "0")} /{" "}
              {String(list.length).padStart(2, "0")}
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              className="btn btn-line !min-h-11 !px-5 !text-[14px]"
            >
              Close
            </button>
          </div>
          <div className="relative min-h-0 flex-1 px-3 py-4 md:px-24">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={list[index].src}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT_SOFT }}
                className="relative h-full w-full"
              >
                <Image
                  src={list[index].src}
                  alt={list[index].alt}
                  fill
                  sizes="100vw"
                  className="rounded-2xl object-contain"
                />
              </motion.div>
            </AnimatePresence>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous photo"
              className="absolute left-6 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-line-strong text-cream hover:border-gold md:flex"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next photo"
              className="absolute right-6 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-line-strong text-cream hover:border-gold md:flex"
            >
              →
            </button>
          </div>
          <div className="flex items-center justify-between gap-4 px-5 pb-[calc(env(safe-area-inset-bottom)+18px)] md:px-8">
            <p className="flex items-center gap-2.5 text-[16px]">
              <span className="bulb !h-[7px] !w-[7px]" aria-hidden />
              {list[index].caption}
            </p>
            <div className="flex gap-2 md:hidden">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous photo"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next photo"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong"
              >
                →
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function Room() {
  const [active, setActive] = useState<number | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({
    target: stripRef,
    offset: ["start end", "end start"],
  });
  const xForward = useTransform(scrollYProgress, [0, 1], ["2%", "-56%"]);
  const xBack = useTransform(scrollYProgress, [0, 1], ["-56%", "2%"]);

  return (
    <section
      id="room"
      className="sky overflow-clip py-20 md:px-8 md:py-40"
      style={skyStyle}
    >
      <Lights
        far={[
          { x: "8%", y: "6%", s: 150 },
          { x: "92%", y: "92%", s: 130, ring: true, o: 0.6 },
        ]}
        near={[{ x: "96%", y: "18%", s: 230, ring: true, o: 0.6 }]}
      />
      <div className="mx-auto max-w-[1320px]">
        <div className="px-5 md:flex md:items-end md:justify-between md:gap-10 md:px-0">
          <Heading
            index="04"
            eyebrow="The room"
            lines={["Teal velvet, gold light,"]}
            accent="pink blossom."
            lede="A long room off the square: banquettes the colour of the sea, chandeliers end to end, a baroque sky on the wall and an onyx bar that glows."
          />
          <Reveal delay={0.2} className="mt-6 hidden md:block">
            <p className="label">{photos.length} photographs · tap to open</p>
          </Reveal>
        </div>

        <div
          ref={stripRef}
          className={`mt-10 space-y-3 md:hidden ${reduced ? "overflow-x-auto overscroll-x-contain" : "overflow-hidden"}`}
        >
          {rows.map((row, r) => (
            <motion.div
              // biome-ignore lint/suspicious/noArrayIndexKey: two fixed rows
              key={r}
              style={reduced ? undefined : { x: r ? xBack : xForward }}
              className="flex w-max gap-3 pl-5 will-change-transform"
            >
              {row.map((i) => {
                const photo = photos[i];
                return (
                  <button
                    key={`${r}-${photo.src}`}
                    type="button"
                    onClick={() => setActive(i)}
                    className="frame frame-gold block aspect-[4/3] w-[60vw] [--radius:18px]"
                    aria-label={`Open photo: ${photo.caption}`}
                  >
                    <Drift amount={6} zoom={0.05}>
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        sizes="60vw"
                        className="object-cover"
                      />
                    </Drift>
                    <span className="absolute bottom-3 left-3 z-[4] flex items-center gap-2 rounded-full bg-night-950/70 px-2.5 py-1 text-[12.5px] text-cream/90">
                      <span className="bulb !h-[5px] !w-[5px]" aria-hidden />
                      {photo.caption}
                    </span>
                  </button>
                );
              })}
            </motion.div>
          ))}
          <p className="label px-5 pt-3">
            {photos.length} photographs · tap to open
          </p>
        </div>

        <div className="mt-16 hidden auto-rows-[clamp(220px,22vw,320px)] grid-cols-4 gap-4 md:grid">
          {photos.slice(0, mosaic.length).map((photo, i) => (
            <Reveal
              key={photo.src}
              delay={0.08 * i}
              y={40}
              className={mosaic[i]}
            >
              <button
                type="button"
                onClick={() => setActive(i)}
                className="frame frame-gold group block h-full w-full"
                aria-label={`Open photo: ${photo.caption}`}
              >
                <Drift amount={6} zoom={0.05}>
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes={photo.wide ? "50vw" : "25vw"}
                    className="object-cover transition-transform duration-[1400ms] ease-out-soft group-hover:scale-[1.05]"
                  />
                </Drift>
                <span
                  aria-hidden
                  className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgb(4_6_15/0.75))] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />
                <span className="absolute bottom-5 left-5 z-[3] flex translate-y-2 items-center gap-2.5 text-[15px] opacity-0 transition-[opacity,transform] duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  <span className="bulb !h-[6px] !w-[6px]" aria-hidden />
                  {photo.caption}
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
      <Lightbox photos={photos} index={active} onChange={setActive} />
    </section>
  );
}
