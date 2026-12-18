"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { type CSSProperties, useEffect, useRef, useState } from "react";

export type Globe = {
  x: string;
  y: string;
  s: number;
  o?: number;
  ring?: boolean;
};

/** Floating out-of-focus globe lights that flicker on when scrolled into view. */
export function Lights({
  far = [],
  near = [],
}: {
  far?: Globe[];
  near?: Globe[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const yFar = useTransform(scrollYProgress, [0, 1], [50, -50]);
  const yNear = useTransform(scrollYProgress, [0, 1], [150, -150]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -25% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const globe = (g: Globe, i: number) => (
    <span
      key={i}
      className={`globe ${g.ring ? "globe-ring" : ""}`}
      style={
        {
          left: g.x,
          top: g.y,
          "--s": g.s,
          opacity: g.o ?? 1,
          "--dl": `${(0.12 + 0.22 * i).toFixed(2)}s`,
        } as CSSProperties
      }
    />
  );

  return (
    <div
      ref={ref}
      aria-hidden
      data-lights={on ? "on" : "off"}
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <motion.div
        style={{ y: yFar }}
        className="absolute inset-0 will-change-transform"
      >
        {far.map((g, i) => globe(g, i))}
      </motion.div>
      <motion.div
        style={{ y: yNear }}
        className="absolute inset-0 will-change-transform"
      >
        {near.map((g, i) => globe(g, far.length + i))}
      </motion.div>
    </div>
  );
}
