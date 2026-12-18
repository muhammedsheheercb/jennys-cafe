"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { type ReactNode, useRef } from "react";
import { useReduced } from "@/lib/hooks";

/** Scroll-linked parallax drift + zoom used behind framed photos. */
export function Drift({
  children,
  amount = 8,
  zoom = 0.07,
  className = "",
}: {
  children: ReactNode;
  amount?: number;
  zoom?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    [`-${amount}%`, `${amount}%`],
  );
  const scale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [1 + zoom, 1, 1 + zoom / 2],
  );
  return (
    <div ref={ref} className={`absolute inset-0 overflow-hidden ${className}`}>
      <motion.div
        style={reduced ? undefined : { y, scale }}
        className="absolute inset-x-0 -inset-y-[10%] will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
