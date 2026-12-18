import type { ReactNode } from "react";
import { MaskLines, Reveal } from "@/components/motion/reveal";

type HeadingProps = {
  eyebrow: ReactNode;
  index?: string;
  lines: string[];
  accent?: string;
  lede?: ReactNode;
  center?: boolean;
  as?: "h1" | "h2" | "h3";
  className?: string;
  children?: ReactNode;
};

export function Heading({
  eyebrow,
  index,
  lines,
  accent,
  lede,
  center = false,
  as: Tag = "h2",
  className = "",
  children,
}: HeadingProps) {
  const all: ReactNode[] = [
    ...lines,
    ...(accent
      ? [
          <em key="a" className="accent">
            {accent}
          </em>,
        ]
      : []),
  ];
  return (
    <div className={`${center ? "mx-auto text-center" : ""} ${className}`}>
      <Reveal y={12}>
        <p className={`eyebrow ${center ? "justify-center" : ""}`}>
          {index ? (
            <>
              <span className="font-display text-[17px] font-normal italic normal-case tracking-normal text-gold-300 tabular-nums">
                {index}
              </span>
              <span
                aria-hidden
                className="h-px w-8 bg-gradient-to-r from-gold/80 to-gold/20"
              />
            </>
          ) : (
            <span className="bulb" aria-hidden />
          )}
          {eyebrow}
        </p>
      </Reveal>
      <Tag className="display mt-5 text-[clamp(2.6rem,10.4vw,3.4rem)] md:mt-7 md:text-[clamp(3.6rem,6vw,6rem)]">
        <span className="sr-only">
          {[...lines, accent].filter(Boolean).join(" ")}
        </span>
        <span aria-hidden className="block">
          <MaskLines lines={all} />
        </span>
      </Tag>
      {lede && (
        <Reveal delay={0.15}>
          <p className={`lede mt-5 md:mt-7 ${center ? "mx-auto" : ""}`}>
            {lede}
          </p>
        </Reveal>
      )}
      {children}
    </div>
  );
}
