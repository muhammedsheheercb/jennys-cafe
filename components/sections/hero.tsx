"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import {
  type CSSProperties,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { TLink } from "@/components/layout/page-transition";
import { Arrow } from "@/components/ui/icons";
import { OpenChip } from "@/components/ui/open-chip";
import { type Restaurant, routes } from "@/lib/restaurant";

const VIDEO_BASE = "/video/jennys-tour-v2";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

type NetworkInformation = { saveData?: boolean; effectiveType?: string };

function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** Only play the tour when motion is allowed and the connection isn't constrained. */
function canPlayVideo(): boolean {
  if (window.matchMedia(REDUCED_QUERY).matches) return false;
  const conn = (navigator as Navigator & { connection?: NetworkInformation })
    .connection;
  return !(conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? ""));
}

function pickSources(): { src: string; safe: string } {
  const small = window.matchMedia("(max-width: 767px)").matches;
  const base = small ? `${VIDEO_BASE}-sm` : VIDEO_BASE;
  const probe = document.createElement("video");
  const av1 =
    probe.canPlayType(
      `video/mp4; codecs="${small ? "av01.0.04M.10" : "av01.0.08M.10"}"`,
    ) === "probably";
  const hevc =
    !av1 &&
    probe.canPlayType(
      `video/mp4; codecs="${small ? "hvc1.2.4.L93.B0" : "hvc1.2.4.L120.B0"}"`,
    ) !== "";
  return {
    src: `${base}.${av1 ? "av1" : hevc ? "hevc" : "h264"}.mp4`,
    safe: `${base}.h264.mp4`,
  };
}

function HeroVideo() {
  const enabled = useSyncExternalStore(
    subscribeReduced,
    canPlayVideo,
    () => false,
  );
  if (!enabled) return null;
  return <TourVideo {...pickSources()} />;
}

const WAKE_EVENTS = ["touchend", "pointerup", "click", "keydown"] as const;

function TourVideo({ src, safe }: { src: string; safe: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [current, setCurrent] = useState(src);
  const [shown, setShown] = useState(false);
  const [fallbackImage, setFallbackImage] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: re-bind when the source changes
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    let visible = true;
    const play = () => {
      if (!visible || document.hidden || !video.isConnected) return;
      video.play().catch((err: unknown) => {
        if ((err as { name?: string } | null)?.name !== "NotAllowedError")
          return;
        const ua = navigator.userAgent;
        if (/AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg|Android/.test(ua))
          setFallbackImage(true);
        else
          for (const ev of WAKE_EVENTS)
            window.addEventListener(ev, play, { once: true, passive: true });
      });
    };
    const onVisibility = () => (document.hidden ? video.pause() : play());
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) play();
      else video.pause();
    });
    io.observe(video);
    video.addEventListener("canplay", play);
    document.addEventListener("visibilitychange", onVisibility);
    play();
    return () => {
      io.disconnect();
      video.removeEventListener("canplay", play);
      document.removeEventListener("visibilitychange", onVisibility);
      for (const ev of WAKE_EVENTS) window.removeEventListener(ev, play);
    };
  }, [current]);

  const cls = `pointer-events-none absolute inset-0 z-[1] h-full w-full object-cover transition-opacity duration-[1400ms] ease-out-soft ${shown ? "opacity-100" : "opacity-0"}`;

  if (fallbackImage)
    return (
      // biome-ignore lint/performance/noImgElement: Safari low-power mode plays muted MP4 only via <img>
      <img
        src={safe}
        alt=""
        aria-hidden
        onLoad={() => setShown(true)}
        className={cls}
      />
    );

  return (
    <video
      key={current}
      ref={ref}
      src={current}
      muted
      playsInline
      loop
      autoPlay
      preload="metadata"
      disablePictureInPicture
      disableRemotePlayback
      aria-hidden
      tabIndex={-1}
      onPlaying={() => {
        if (shown) return;
        const v = ref.current;
        if (v && "requestVideoFrameCallback" in v)
          v.requestVideoFrameCallback(() => setShown(true));
        else setShown(true);
      }}
      onError={() => {
        if (current !== safe) setCurrent(safe);
      }}
      className={cls}
    />
  );
}

export function Hero({ restaurant }: { restaurant: Restaurant }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "9%"]);

  return (
    <section
      ref={ref}
      id="top"
      className="relative isolate h-[100svh] min-h-[560px] overflow-clip bg-night-950 p-2 md:p-3.5"
    >
      <motion.div
        style={{ scale }}
        className="hero-frame frame frame-gold relative h-full w-full will-change-transform [--radius:22px] md:[--radius:28px]"
      >
        <motion.div
          style={{ y }}
          className="absolute inset-x-0 -top-[9%] bottom-0 will-change-transform"
        >
          <picture>
            <source
              media="(min-width: 768px)"
              srcSet="/video/jennys-tour-v2-poster.webp"
            />
            <img
              src="/video/jennys-tour-v2-poster-sm.webp"
              alt=""
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </picture>
          <HeroVideo />
        </motion.div>
        <div
          aria-hidden
          className="absolute inset-0 z-[2] bg-[linear-gradient(180deg,rgb(4_6_15/0.6)_0%,transparent_20%,transparent_42%,rgb(4_6_15/0.55)_68%,rgb(4_6_15/0.92)_100%)]"
        />
        <motion.div
          style={{ opacity }}
          className="absolute inset-x-0 bottom-0 z-[4] px-5 pb-[calc(env(safe-area-inset-bottom)+22px)] md:px-14 md:pb-14"
        >
          <p
            className="eyebrow in-rise"
            style={{ "--d": "0.45s" } as CSSProperties}
          >
            <span className="bulb" aria-hidden />
            An evening at Jenny’s
          </p>
          <h1 className="display mt-4 max-w-[13ch] text-[clamp(2.8rem,12vw,3.6rem)] md:mt-5 md:max-w-none md:text-[clamp(3.8rem,6.2vw,7rem)]">
            <span
              className="line-mask"
              style={{ "--d": "0.55s" } as CSSProperties}
            >
              <span>
                Come in off <em className="accent">the square.</em>
              </span>
            </span>
          </h1>
          <div
            className="in-rise mt-6 flex flex-col gap-5 md:mt-8 md:flex-row md:items-center md:gap-8"
            style={{ "--d": "0.85s" } as CSSProperties}
          >
            <div className="grid grid-cols-2 gap-3 md:order-2 md:flex md:gap-4">
              <TLink href={routes.book} className="btn btn-gold">
                Book a table
              </TLink>
              <TLink href={routes.menu} className="btn btn-line">
                See the menu <Arrow className="hidden sm:block" />
              </TLink>
            </div>
            <OpenChip restaurant={restaurant} className="md:order-1" />
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
