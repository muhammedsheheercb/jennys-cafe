"use client";

import { type HTMLMotionProps, motion } from "framer-motion";
import type { ReactNode } from "react";
import { useReduced } from "@/lib/hooks";
import { EASE_OUT_SOFT } from "@/lib/motion";

export function MaskLines({
  lines,
  className,
  delay = 0,
}: {
  lines: ReactNode[];
  className?: string;
  delay?: number;
}) {
  return (
    <motion.span
      className={`block ${className ?? ""}`}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.5 }}
    >
      {lines.map((line, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: static line list
          key={i}
          className="block overflow-clip pb-[0.08em]"
          style={{ overflowClipMargin: "0.2em" }}
        >
          <motion.span
            data-reveal
            className="block"
            variants={{
              hidden: { y: "105%" },
              show: {
                y: 0,
                transition: {
                  duration: 1.15,
                  ease: EASE_OUT_SOFT,
                  delay: delay + 0.09 * i,
                },
              },
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

type RevealProps = Omit<HTMLMotionProps<"div">, "initial" | "whileInView"> & {
  delay?: number;
  y?: number;
  amount?: number;
  children?: ReactNode;
};

export function Reveal({
  delay = 0,
  y = 28,
  amount = 0.25,
  children,
  ...rest
}: RevealProps) {
  return (
    <motion.div
      data-reveal
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 1.1, ease: EASE_OUT_SOFT, delay }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function Unveil({
  delay = 0,
  className,
  children,
}: {
  delay?: number;
  className?: string;
  children?: ReactNode;
}) {
  const reduced = useReduced();
  const transition = { duration: 1.35, ease: EASE_OUT_SOFT, delay };
  return (
    <motion.div
      data-reveal
      className={className}
      initial={
        reduced ? false : { clipPath: "inset(9% 11% 9% 11% round 28px)" }
      }
      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 0px)" }}
      viewport={{ once: true, amount: 0.2 }}
      transition={transition}
    >
      <motion.div
        data-reveal
        className="absolute inset-0"
        initial={reduced ? false : { scale: 1.16 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={transition}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
