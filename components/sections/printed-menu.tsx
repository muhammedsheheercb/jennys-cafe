"use client";

import {
  AnimatePresence,
  type MotionValue,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  DriftingClouds,
  OfferHeadline,
  OfferNumeral,
} from "@/components/ui/happy-hour";
import { useClientValue } from "@/lib/hooks";
import { lockScroll } from "@/lib/scroll";

const PAGES = [
  { src: "/photos/menu-print/cover.jpg", title: "The cover" },
  { src: "/photos/menu-print/page-2.jpg", title: "Happy hour lunch deal" },
  { src: "/photos/menu-print/page-3.jpg", title: "Breakfast & lite bites" },
  { src: "/photos/menu-print/page-4.jpg", title: "Pita clubs & gyros" },
  { src: "/photos/menu-print/page-5.jpg", title: "Brunch, paninis & toasties" },
  { src: "/photos/menu-print/page-6.jpg", title: "Pancakes, potatoes & kids" },
  { src: "/photos/menu-print/page-7.jpg", title: "Sandwiches, salads & wraps" },
  { src: "/photos/menu-print/page-8.jpg", title: "Burgers, omelettes & sides" },
] as const;

type Page = (typeof PAGES)[number];

const COUNT = PAGES.length;
const pad = (n: number) => String(n).padStart(2, "0");
const altFor = (i: number) =>
  `Jenny's printed menu, page ${i + 1} of ${COUNT}: ${PAGES[i].title}`;
const clampPage = (n: number) => Math.max(0, Math.min(COUNT - 1, n));

function Card({
  i,
  page,
  at,
  front,
  onOpen,
}: {
  i: number;
  page: Page;
  at: MotionValue<number>;
  front: boolean;
  onOpen: () => void;
}) {
  const reduced = useReducedMotion();
  const offset = useTransform(at, (v) => i - v);
  const x = useTransform(offset, (o) => `${106 * o}%`);
  const scale = useTransform(offset, (o) =>
    reduced ? 1 : 1 - 0.08 * Math.min(Math.abs(o), 1.5),
  );
  const opacity = useTransform(offset, (o) =>
    Math.max(0, 1 - 0.5 * Math.abs(o)),
  );
  const shade = useTransform(offset, (o) => 0.5 * Math.min(Math.abs(o), 1));
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      tabIndex={front ? 0 : -1}
      aria-hidden={!front || undefined}
      aria-label={`Read page ${i + 1} full screen: ${page.title}`}
      style={{ x, scale, opacity, zIndex: front ? 2 : 1 }}
      className="absolute inset-0 block overflow-clip rounded-[14px] bg-night-800 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)] ring-1 ring-gold/30 will-change-transform md:rounded-[18px]"
    >
      <Image
        src={page.src}
        alt={altFor(i)}
        fill
        sizes="(min-width: 768px) 60vh, 80vw"
        className="pointer-events-none object-cover"
        draggable={false}
        loading={Math.abs(i - 1) <= 1 ? "eager" : "lazy"}
      />
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-night-950"
        style={{ opacity: shade }}
      />
    </motion.button>
  );
}

function PageButton({
  dir,
  disabled,
  onClick,
  label,
}: {
  dir: 1 | -1;
  disabled: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex h-12 w-12 items-center justify-center rounded-full border border-line-strong bg-night-900/60 text-cream transition-colors hover:border-gold/70 hover:text-gold-300 disabled:pointer-events-none disabled:opacity-30"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        style={dir < 0 ? { transform: "scaleX(-1)" } : undefined}
      >
        <path
          d="M6 3l5 5-5 5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

function Reader({
  start,
  onClose,
}: {
  start: number;
  onClose: (page: number) => void;
}) {
  const reduced = useReducedMotion();
  const [current, setCurrent] = useState(start);
  const track = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const currentRef = useRef(start);
  const close = useCallback(() => onClose(currentRef.current), [onClose]);
  const goTo = useCallback(
    (n: number, smooth = true) => {
      const el = track.current;
      if (!el) return;
      el.scrollTo({
        left: clampPage(n) * el.clientWidth,
        behavior: smooth && !reduced ? "smooth" : "auto",
      });
    },
    [reduced],
  );

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    lockScroll(true);
    goTo(start, false);
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") goTo(currentRef.current + 1);
      else if (e.key === "ArrowLeft") goTo(currentRef.current - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
      previous?.focus?.();
    };
  }, [start, goTo, close]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Jenny's printed menu"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.35 }}
      className="fixed inset-0 z-[70] flex flex-col bg-night-950 text-cream"
      data-lenis-prevent
    >
      <div className="flex items-center justify-between gap-3 px-5 pb-2 pt-[calc(env(safe-area-inset-top)+14px)] md:px-8">
        <p
          className="min-w-0 truncate text-[12px] font-semibold uppercase tracking-[0.18em] text-mute"
          aria-live="polite"
        >
          <span className="text-gold-300">{pad(current + 1)}</span> /{" "}
          {pad(COUNT)} · {PAGES[current]?.title}
        </p>
        <button
          ref={closeBtn}
          type="button"
          onClick={close}
          aria-label="Close the menu"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line-strong transition-colors hover:border-gold/70 hover:text-gold-300"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3.5 3.5l9 9M12.5 3.5l-9 9"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
      <div className="relative min-h-0 flex-1">
        <div
          ref={track}
          onScroll={() => {
            const el = track.current;
            if (!el) return;
            const n = Math.round(el.scrollLeft / el.clientWidth);
            currentRef.current = n;
            setCurrent(n);
          }}
          className="flex h-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {PAGES.map((page, i) => (
            <div
              key={page.src}
              className="flex h-full w-full shrink-0 snap-center items-center justify-center p-3 md:px-24 md:py-6"
            >
              <div className="relative aspect-[2/3] max-h-full w-full max-w-[min(100%,calc((100svh-9rem)*0.6667))] overflow-clip rounded-[12px] ring-1 ring-gold/25">
                <Image
                  src={page.src}
                  alt={altFor(i)}
                  fill
                  sizes="(min-width: 768px) 70vh, 100vw"
                  className="object-contain"
                  loading={Math.abs(i - start) <= 1 ? "eager" : "lazy"}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 right-0 hidden items-center justify-between px-6 md:flex">
          <span className="pointer-events-auto">
            <PageButton
              dir={-1}
              disabled={current === 0}
              onClick={() => goTo(current - 1)}
              label="Previous page"
            />
          </span>
          <span className="pointer-events-auto">
            <PageButton
              dir={1}
              disabled={current === COUNT - 1}
              onClick={() => goTo(current + 1)}
              label="Next page"
            />
          </span>
        </div>
      </div>
      <p className="px-4 pb-[calc(env(safe-area-inset-bottom)+14px)] pt-2 text-center text-[12px] font-semibold uppercase tracking-[0.18em] text-mute-2 md:hidden">
        Swipe for the next page
      </p>
    </motion.div>
  );
}

/** Eased stepping: progress through the first 3 pages as the section scrolls by. */
function scrollStep(t: number): number {
  const s = Math.max(0, Math.min(3, 3 * t));
  const n = Math.floor(s);
  if (n >= 3) return 3;
  const a = Math.max(0, (s - n - 0.35) / 0.65);
  return n + (a < 0.5 ? 4 * a * a * a : 1 - (-2 * a + 2) ** 3 / 2);
}

export function PrintedMenu() {
  const reduced = useReducedMotion();
  const [front, setFront] = useState(0);
  const [manual, setManual] = useState(0);
  const [open, setOpen] = useState(false);
  const [openAt, setOpenAt] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const mounted = useClientValue(() => true, false);

  const { scrollYProgress } = useScroll({
    target: stage,
    offset: ["start 0.85", "end 0.15"],
  });
  const scrolled = useTransform(scrollYProgress, (t) =>
    reduced ? 0 : scrollStep(t),
  );
  const spring = useSpring(0, { stiffness: 140, damping: 24 });
  useEffect(() => spring.set(manual), [manual, spring]);
  const at = useTransform([spring, scrolled], ([m, s]: number[]) =>
    clampPage(m + s),
  );
  useMotionValueEvent(at, "change", (v) => setFront(Math.round(v)));

  const settleOn = useCallback(
    (page: number) => setManual(clampPage(page) - Math.round(scrolled.get())),
    [scrolled],
  );
  const step = useCallback(
    (by: number) =>
      setManual((m) => {
        const base = Math.round(scrolled.get());
        return clampPage(clampPage(Math.round(m) + base) + by) - base;
      }),
    [scrolled],
  );
  const openReader = useCallback((page: number) => {
    setOpenAt(page);
    setOpen(true);
  }, []);

  useEffect(() => {
    const onOpen = (e: Event) =>
      openReader((e as CustomEvent<number>).detail ?? 0);
    window.addEventListener("jennys:open-print", onOpen);
    return () => window.removeEventListener("jennys:open-print", onOpen);
  }, [openReader]);

  return (
    <section
      id="printed-menu"
      className="sky relative overflow-clip pb-16 pt-20 md:pb-24 md:pt-28"
      style={
        {
          "--l1": "rgb(42 85 216 / 0.16)",
          "--p1": "50% 55%",
          "--s1": "60% 45%",
          "--l2": "rgb(240 166 64 / 0.1)",
          "--p2": "10% 10%",
          "--g1": "var(--night-900)",
          "--g2": "var(--night-900)",
        } as CSSProperties
      }
    >
      <DriftingClouds />
      <div
        id="happy-hour"
        className="relative mx-auto flex max-w-[1240px] scroll-mt-[var(--nav-h)] flex-col gap-10 lg:flex-row lg:items-center lg:gap-14 lg:px-10"
      >
        <div className="px-5 lg:w-[42%] lg:shrink-0 lg:px-0">
          <OfferHeadline />
          <div className="mt-9 lg:mt-8">
            <OfferNumeral />
          </div>
        </div>
        <div ref={stage} className="min-w-0 flex-1">
          <div
            className="relative h-[calc(min(78vw,420px)*1.5)] touch-pan-y [container-type:size] [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)] lg:h-[min(80svh,840px)]"
            onPointerDown={(e) => {
              drag.current = { x: e.clientX, y: e.clientY, moved: false };
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (
                d &&
                Math.abs(e.clientX - d.x) > 10 &&
                Math.abs(e.clientX - d.x) > Math.abs(e.clientY - d.y)
              )
                d.moved = true;
            }}
            onPointerUp={(e) => {
              const d = drag.current;
              if (d?.moved) {
                const dx = e.clientX - d.x;
                if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
              }
            }}
            onClickCapture={(e) => {
              if (drag.current?.moved) {
                e.stopPropagation();
                e.preventDefault();
              }
              drag.current = null;
            }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_48%_at_50%_52%,rgb(246_230_184/0.1),transparent_70%)]"
            />
            <div className="absolute left-1/2 top-1/2 aspect-[2/3] w-[min(100cqw,calc(100cqh*2/3))] -translate-x-1/2 -translate-y-1/2">
              {PAGES.map((page, i) => (
                <Card
                  key={page.src}
                  i={i}
                  page={page}
                  at={at}
                  front={i === front}
                  onOpen={() => openReader(i)}
                />
              ))}
            </div>
          </div>
          <div className="mx-auto flex w-full max-w-[26rem] items-center justify-between gap-3 px-3 pt-4 lg:pt-6">
            <PageButton
              dir={-1}
              disabled={front === 0}
              onClick={() => step(-1)}
              label="Previous page"
            />
            <p
              className="min-w-0 flex-1 text-center text-[12px] font-semibold uppercase tracking-[0.18em] text-mute"
              aria-live="polite"
            >
              <span className="text-gold-300">{pad(front + 1)}</span> /{" "}
              {pad(COUNT)}
              <span className="mt-1 block truncate font-display text-[16px] normal-case tracking-normal text-cream">
                {PAGES[front].title}
              </span>
            </p>
            <PageButton
              dir={1}
              disabled={front === COUNT - 1}
              onClick={() => step(1)}
              label="Next page"
            />
          </div>
        </div>
      </div>
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <Reader
                start={openAt}
                onClose={(page) => {
                  setOpen(false);
                  settleOn(page);
                }}
              />
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
