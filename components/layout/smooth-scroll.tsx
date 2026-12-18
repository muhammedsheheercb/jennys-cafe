"use client";

import { cancelFrame, frame } from "framer-motion";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef } from "react";
import { jumpToY, setLenis } from "@/lib/scroll";

/** Lenis smooth scrolling, driven by Framer Motion's frame loop. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.1,
      wheelMultiplier: 0.95,
      smoothWheel: true,
      allowNestedScroll: true,
    });
    const update = ({ timestamp }: { timestamp: number }) =>
      lenis.raf(timestamp);
    frame.update(update, true);
    setLenis(lenis);
    return () => {
      cancelFrame(update);
      setLenis(null);
      lenis.destroy();
    };
  }, []);

  const first = useRef(true);
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-run on route change
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    const isFirst = first.current;
    first.current = false;
    if (isFirst && !hash) return;
    let raf = 0;
    let tries = 0;
    const top = (el: HTMLElement) =>
      el.getBoundingClientRect().top +
      window.scrollY -
      (Number.parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
    const run = () => {
      if (!hash) return jumpToY(0);
      const el = document.getElementById(hash);
      if (el) {
        jumpToY(top(el));
        requestAnimationFrame(() => jumpToY(top(el)));
        return;
      }
      if (++tries < 120) raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(run);
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  return <>{children}</>;
}
